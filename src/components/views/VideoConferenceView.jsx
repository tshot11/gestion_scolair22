import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../../context/AppContext";
import {
  Video,
  Users,
  VideoOff,
  PhoneOff,
  Plus,
  Trash2,
} from "lucide-react";
import { db, doc, setDoc } from "../../firebase";
import {
  PageHeader,
  Card,
  CardHeader,
  Input,
  Button,
  Badge,
  EmptyState,
} from "../ui";

export function VideoConferenceView() {
  const { currentUser, showToast, data, setData } = useApp();
  const [inCall, setInCall] = useState(false);
  const [meetingTitle, setMeetingTitle] = useState("");
  const [activeMeeting, setActiveMeeting] = useState(null);

  const roleUpper = String(currentUser?.role || "").toUpperCase();
  const roleIdLower = String(currentUser?.role_id || "").toLowerCase();

  const isParent =
    roleIdLower === "parent" ||
    roleIdLower === "tuteur" ||
    roleUpper === "TUTEUR" ||
    roleUpper === "PARENT";
  const isStudent = roleUpper === "ELEVE" || roleIdLower === "eleve";
  const isAdmin =
    roleUpper === "ADMIN" ||
    roleUpper === "DIRECTEUR" ||
    roleUpper === "PREFET" ||
    roleIdLower === "admin" ||
    roleIdLower === "prefet";
  const canCreate = !isParent && !isStudent;

  const jitsiContainer = useRef(null);
  const jitsiApiRef = useRef(null);
  const isEndingRef = useRef(false);

  const activeMeetings = data?.activeMeetings || [];

  const activeMeetingRef = useRef(activeMeeting);
  const activeMeetingsRef = useRef(activeMeetings);
  const currentUserRef = useRef(currentUser);

  useEffect(() => {
    activeMeetingRef.current = activeMeeting;
  }, [activeMeeting]);

  useEffect(() => {
    activeMeetingsRef.current = activeMeetings;
  }, [activeMeetings]);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  const isMeetingHost = (meeting, user = currentUser) => {
    if (!meeting || !user) return false;
    if (meeting.hostId !== undefined && meeting.hostId !== null && user.id !== undefined && user.id !== null) {
      if (String(meeting.hostId) === String(user.id)) return true;
    }
    if (meeting.hostEmail && user.email) {
      if (String(meeting.hostEmail).trim().toLowerCase() === String(user.email).trim().toLowerCase()) {
        return true;
      }
    }
    return false;
  };

  const removeMeetingFromList = async (meetingId) => {
    const newList = (activeMeetingsRef.current || []).filter((m) => m.id !== meetingId);
    activeMeetingsRef.current = newList;
    setData((prev) => ({
      ...prev,
      activeMeetings: (prev?.activeMeetings || []).filter((m) => m.id !== meetingId),
    }));
    try {
      await setDoc(doc(db, "meetings", "active"), { list: newList });
    } catch (err) {
      console.error("Erreur suppression réunion Firestore:", err);
    }
  };

  const handleJoin = (meeting) => {
    isEndingRef.current = false;
    setActiveMeeting(meeting);
    setInCall(true);
    showToast(`Connexion à la salle ${meeting.title || meeting.id}...`, "info");
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!meetingTitle.trim()) {
      showToast("Veuillez entrer un titre pour la réunion.", "error");
      return;
    }
    isEndingRef.current = false;
    const newId = Math.random().toString(36).substring(2, 9);

    const newMeeting = {
      id: newId,
      title: meetingTitle.trim(),
      createdAt: new Date().toISOString(),
      hostId: currentUser?.id ?? null,
      hostEmail: currentUser?.email || "",
      hostName:
        `${currentUser?.first_name || ""} ${currentUser?.last_name || ""}`.trim() ||
        currentUser?.role_id ||
        "Professeur",
    };

    const newList = [newMeeting, ...(activeMeetingsRef.current || [])];
    activeMeetingsRef.current = newList;

    setData((prev) => ({
      ...prev,
      activeMeetings: newList,
    }));

    try {
      await setDoc(doc(db, "meetings", "active"), { list: newList });
    } catch (err) {
      console.error("Erreur création réunion Firestore:", err);
    }

    setMeetingTitle("");
    setActiveMeeting(newMeeting);
    setInCall(true);
    showToast("Création de la salle de réunion...", "success");
  };

  const handleEndCall = async () => {
    if (isEndingRef.current) return;
    isEndingRef.current = true;

    if (jitsiApiRef.current) {
      try {
        jitsiApiRef.current.dispose();
      } catch {}
      jitsiApiRef.current = null;
    }

    const endingMeeting = activeMeetingRef.current;
    const user = currentUserRef.current;

    if (endingMeeting && (isMeetingHost(endingMeeting, user) || isAdmin)) {
      await removeMeetingFromList(endingMeeting.id);
    }

    setActiveMeeting(null);
    setInCall(false);
    showToast("Réunion terminée.", "info");
  };

  const handleDeleteMeeting = async (meeting) => {
    if (!meeting) return;
    await removeMeetingFromList(meeting.id);
    showToast(`Réunion "${meeting.title}" supprimée de la liste.`, "success");
  };

  useEffect(() => {
    if (inCall && activeMeeting?.id && jitsiContainer.current) {
      if (!window.JitsiMeetExternalAPI) {
        const script = document.createElement("script");
        script.src = "https://framatalk.org/external_api.js";
        script.async = true;
        script.onload = () => initJitsi();
        document.body.appendChild(script);
      } else {
        initJitsi();
      }

      function initJitsi() {
        if (!jitsiContainer.current) return;
        if (jitsiApiRef.current) {
          try {
            jitsiApiRef.current.dispose();
          } catch {}
        }

        const user = currentUserRef.current;
        const domain = "framatalk.org";
        const options = {
          roomName: "GestionScolaireRDC_" + activeMeeting.id,
          width: "100%",
          height: "100%",
          parentNode: jitsiContainer.current,
          userInfo: {
            displayName: user?.first_name || user?.role_id || "Utilisateur",
          },
          configOverwrite: {
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            prejoinPageEnabled: false,
            disableDeepLinking: true,
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            SHOW_BRAND_WATERMARK: false,
            BRAND_WATERMARK_LINK: "",
            DEFAULT_LOGO_URL: "",
            DEFAULT_WELCOME_PAGE_LOGO_URL: "",
            HIDE_DEEP_LINKING_LOGO: true,
            TOOLBAR_BUTTONS: [
              "microphone",
              "camera",
              "desktop",
              "fullscreen",
              "fodeviceselection",
              "hangup",
              "profile",
              "chat",
              "settings",
              "videoquality",
              "filmstrip",
              "feedback",
              "shortcuts",
              "tileview",
              "videobackgroundblur",
              "download",
              "help",
              "mute-everyone",
              "security",
            ],
          },
        };

        jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);

        jitsiApiRef.current.addListener("videoConferenceLeft", () => {
          handleEndCall();
        });
        jitsiApiRef.current.addListener("readyToClose", () => {
          handleEndCall();
        });
      }
    }

    return () => {
      if (jitsiApiRef.current) {
        try {
          jitsiApiRef.current.dispose();
        } catch {}
        jitsiApiRef.current = null;
      }
    };
  }, [inCall, activeMeeting?.id]);

  if (inCall) {
    return (
      <div className="flex-1 w-full flex flex-col min-h-[80vh] gap-4">
        <Card className="px-5 py-3 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[6px] bg-[var(--brand-tint)] border border-[var(--brand-border)] text-[var(--brand-text)] flex items-center justify-center shrink-0">
              <Video className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)] truncate">
                {activeMeeting?.title || "Salle de réunion virtuelle"}
              </h2>
              <p className="text-[12px] text-[var(--text-muted)] font-mono tabular-nums">
                ID : {activeMeeting?.id}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Badge variant="success">En direct</Badge>
            <Button variant="destructive" size="sm" icon={PhoneOff} onClick={handleEndCall}>
              <span className="hidden sm:inline">Couper la réunion</span>
            </Button>
          </div>
        </Card>

        <div className="flex-1 bg-[#090F1E] rounded-[8px] border border-[var(--border-hairline)] relative overflow-hidden flex items-center justify-center min-h-[60vh]">
          <div ref={jitsiContainer} className="w-full h-full min-h-[60vh] absolute inset-0" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Visioconférence et réunions"
        subtitle="Rejoignez un cours en ligne ou une réunion parents-professeurs"
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        {canCreate && (
          <Card className="md:col-span-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-[6px] bg-[var(--status-success-bg)] border border-[var(--status-success-border)] text-[var(--status-success-text)] flex items-center justify-center">
                <Plus className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[18px] font-semibold text-[var(--text-primary)] leading-[1.2]">
                  Nouvelle réunion
                </h2>
                <p className="text-[13px] text-[var(--text-muted)] mt-1 leading-[1.5]">
                  Démarrez une séance instantanée pour vos élèves ou collègues. Dès que vous coupez la réunion, elle disparaît automatiquement de la liste.
                </p>
              </div>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                label="Titre de la réunion"
                required
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                placeholder="Ex : Cours de Mathématiques, Réunion parents..."
              />

              <Button type="submit" variant="primary" icon={Video} fullWidth>
                Démarrer la visioconférence
              </Button>
            </form>
          </Card>
        )}

        <Card className={`${canCreate ? "md:col-span-6" : "md:col-span-12"} flex flex-col space-y-4`}>
          <CardHeader
            title="Réunions en cours"
            subtitle="Sélectionnez une séance active pour la rejoindre"
            action={
              <div className="w-9 h-9 rounded-[6px] bg-[var(--brand-tint)] border border-[var(--brand-border)] text-[var(--brand-text)] flex items-center justify-center">
                <Users className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </div>
            }
          />

          <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[340px]">
            {activeMeetings.length > 0 ? (
              activeMeetings.map((meeting) => {
                const canDelete = isAdmin || isMeetingHost(meeting);
                return (
                  <div
                    key={meeting.id}
                    className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h3 className="text-[14px] font-semibold text-[var(--text-primary)] truncate">
                        {meeting.title}
                      </h3>
                      <p className="text-[12px] text-[var(--text-muted)] mt-0.5 truncate">
                        Animé par : {meeting.hostName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleJoin(meeting)}
                      >
                        Rejoindre
                      </Button>
                      {canDelete && (
                        <Button
                          variant="destructiveOutline"
                          size="sm"
                          icon={Trash2}
                          onClick={() => handleDeleteMeeting(meeting)}
                          title="Supprimer cette réunion"
                          aria-label={`Supprimer la réunion ${meeting.title}`}
                        >
                          Supprimer
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyState
                icon={VideoOff}
                title="Aucune réunion en cours"
                description="Aucune séance de visioconférence n'est actuellement ouverte."
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
