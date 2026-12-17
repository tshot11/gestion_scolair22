import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import {
  Sparkles,
  Award,
  Video,
  ShieldCheck,
  Clock,
  Send,
  CheckCircle2,
  GraduationCap,
  User,
  Phone,
  Bell,
  HelpCircle,
  Camera,
  Mic,
  MicOff,
  VideoOff,
  Users,
  Hand,
} from "lucide-react";
import {
  Card,
  CardHeader,
  Badge,
  Button,
  Tabs,
  Modal,
  Input,
  Select,
  Textarea,
  EmptyState,
  SensitiveValue,
} from "../ui";
import { formatDateFR, getInitials } from "../../utils/format";

export function StudentPortalView() {
  const {
    data,
    currentUser,
    setCurrentView,
    showToast,
    setSelectedEleveId,
    addStudentAlert,
    addCorrectionRequest,
    markNotificationAsRead,
  } = useApp();

  const [activeTab, setActiveTab] = useState("dashboard");

  const studentId = currentUser?.eleve_id || 1;
  const eleve =
    (data?.eleves || []).find((e) => e.id === Number(studentId)) || (data?.eleves || [])[0];
  const classe = (data?.classes || []).find((c) => c.id === eleve?.classe_id);
  const opt = (data?.options || []).find((o) => o.id === (eleve?.option_id || classe?.option_id));
  const salle = (data?.salles || []).find((s) => s.id === classe?.salle_id);

  const incidents = (data?.incidents || []).filter((i) => i.eleve_id === eleve?.id);
  const pointages = (data?.pointages || []).filter((p) => p.eleve_id === eleve?.id);

  const resultats = useMemo(() => {
    return (data?.resultats || [])
      .filter((r) => r.eleve_id === eleve?.id)
      .map((r) => {
        const c = (data?.cours || []).find((co) => co.id === r.cours_id);
        const ens = (data?.enseignants || []).find(
          (e) => e.id === (c?.enseignant_id || r.enseignant_id)
        );
        return {
          ...r,
          cours_nom: c ? c.nom : "Matière",
          cours_code: c ? c.code : "GEN-01",
          coefficient: c ? c.coefficient : r.coefficient || 1,
          enseignant_nom: ens ? `${ens.nom} ${ens.prenom}` : "Enseignant titulaire",
          appreciation:
            Number(r.note) >= 16
              ? "Excellent travail"
              : Number(r.note) >= 14
              ? "Très bon travail"
              : Number(r.note) >= 10
              ? "Satisfaisant"
              : "Doit redoubler d'effort",
        };
      });
  }, [data?.resultats, data?.cours, data?.enseignants, eleve?.id]);

  const { moyenne, pourcentage, mention, totalPoints } = useMemo(() => {
    let pts = 0;
    let coeff = 0;
    if (resultats.length > 0) {
      resultats.forEach((r) => {
        pts += Number(r.note) * Number(r.coefficient);
        coeff += Number(r.coefficient);
      });
    }
    const moy = coeff > 0 ? (pts / coeff).toFixed(1) : "0";
    const pct = coeff > 0 ? ((pts / (coeff * 20)) * 100).toFixed(1) : "0";
    let men = "-";
    if (coeff > 0) {
      if (Number(pct) >= 80) men = "Élite (Très bien)";
      else if (Number(pct) >= 70) men = "Distinction (Bien)";
      else if (Number(pct) >= 60) men = "Satisfaction (Assez bien)";
      else if (Number(pct) >= 50) men = "Passable";
      else men = "Insuffisant";
    }

    return {
      moyenne: moy,
      pourcentage: pct,
      mention: men,
      totalPoints: pts.toFixed(1),
    };
  }, [resultats]);

  const attendanceStats = useMemo(() => {
    const total = pointages.length;
    const presents = pointages.filter((p) => p.statut === "present").length;
    const absences = pointages.filter((p) => p.statut === "absent").length;
    const retards = pointages.filter((p) => p.statut === "retard").length;
    const rate = total > 0 ? Math.round((presents / total) * 100) : 0;

    return { total, presents, absences, retards, rate };
  }, [pointages]);

  const studentAlerts = useMemo(() => {
    return (data?.studentAlerts || []).filter((a) => String(a.eleve_id) === String(eleve?.id));
  }, [data?.studentAlerts, eleve?.id]);

  const studentNotifications = useMemo(() => {
    return data?.notifications || [];
  }, [data?.notifications]);

  const onlineClasses = useMemo(() => {
    const meetings = data?.activeMeetings || [];
    return meetings.map((m) => ({
      id: m.id,
      titre: m.title || m.id,
      matiere: "En ligne",
      professeur: m.hostName || "Professeur",
      classe_nom: classe?.nom || "",
      statut: "live",
    }));
  }, [data?.activeMeetings, classe?.nom]);

  const [alertForm, setAlertForm] = useState({
    category: "Discipline",
    recipient: "Préfecture des études",
    priority: "Normale",
    subject: "",
    description: "",
    attachment: "",
  });

  const [isCorrectionModalOpen, setIsCorrectionModalOpen] = useState(false);
  const [correctionForm, setCorrectionForm] = useState({
    field: "Nom ou Prénom",
    currentValue: `${eleve?.nom || ""} ${eleve?.prenom || ""}`,
    requestedValue: "",
    reason: "",
  });

  const [joiningClass, setJoiningClass] = useState(null);
  const [mediaPermissions, setMediaPermissions] = useState({ camera: true, mic: true });

  const handleSubmitAlert = async (e) => {
    e.preventDefault();
    if (!alertForm.subject.trim() || !alertForm.description.trim()) {
      showToast("Veuillez remplir l'objet et la description du signalement.", "error");
      return;
    }

    if (addStudentAlert) {
      await addStudentAlert({
        eleve_id: eleve?.id,
        eleve_nom: `${eleve?.nom || ""} ${eleve?.prenom || ""}`.trim(),
        ...alertForm,
      });
    }

    setAlertForm({
      category: "Discipline",
      recipient: "Préfecture des études",
      priority: "Normale",
      subject: "",
      description: "",
      attachment: "",
    });

    setActiveTab("my_alerts");
    showToast("Signalement transmis avec succès.", "success");
  };

  const handleCorrectionSubmit = async (e) => {
    e.preventDefault();
    if (!correctionForm.requestedValue.trim() || !correctionForm.reason.trim()) {
      showToast("Veuillez spécifier la valeur souhaitée et le motif.", "error");
      return;
    }

    if (addCorrectionRequest) {
      await addCorrectionRequest({
        eleve_id: eleve?.id,
        eleve_nom: `${eleve?.nom || ""} ${eleve?.prenom || ""}`.trim(),
        ...correctionForm,
      });
    }

    setIsCorrectionModalOpen(false);
    setCorrectionForm({
      field: "Nom ou Prénom",
      currentValue: `${eleve?.nom || ""} ${eleve?.prenom || ""}`,
      requestedValue: "",
      reason: "",
    });
    showToast("Demande de correction envoyée à l'administration.", "success");
  };

  const fullName = `${eleve?.nom || ""} ${eleve?.postnom || ""} ${eleve?.prenom || ""}`.trim();
  const unreadNotifCount = studentNotifications.filter((n) => !n.lu).length;
  const liveCount = onlineClasses.filter((c) => c.statut === "live").length;

  const portalTabs = [
    { id: "dashboard", label: "Vue d'ensemble", icon: Sparkles },
    { id: "profile", label: "Mon profil", icon: User },
    { id: "notes", label: "Mes cotes", icon: Award },
    { id: "attendance", label: "Assiduité", icon: Clock },
    { id: "discipline", label: "Discipline", icon: ShieldCheck },
    {
      id: "online_classes",
      label: "Cours en ligne",
      icon: Video,
      count: liveCount > 0 ? liveCount : null,
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: Bell,
      count: unreadNotifCount > 0 ? unreadNotifCount : null,
    },
    { id: "send_alert", label: "Signaler", icon: Send },
  ];

  return (
    <div className="space-y-6">
      {/* Header Profil Élève */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[var(--brand-tint)] border border-[var(--brand-border)] flex items-center justify-center overflow-hidden shrink-0">
              {eleve?.photo ? (
                <img src={eleve.photo} alt={fullName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-[20px] font-semibold text-[var(--brand-text-strong)]">
                  {getInitials(eleve?.nom, eleve?.prenom)}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div>
                <h1 className="text-[24px] font-semibold text-[var(--text-primary)] leading-[1.2]">
                  {fullName || "Élève"}
                </h1>
                <p className="text-[14px] text-[var(--text-muted)] mt-1">
                  {classe?.nom || "Classe non assignée"}
                  {opt ? ` — Option ${opt.nom}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <Badge variant="info">
                  <span className="inline-flex items-center gap-1">
                    <span>Matricule :</span>
                    <SensitiveValue
                      value={eleve?.matricule}
                      type="matricule"
                      storageKey={`sp_hdr_mat_${eleve?.id}`}
                      label="votre matricule"
                    />
                  </span>
                </Badge>
                <Badge variant="neutral">
                  <span className="tabular-nums">
                    Année : {data?.ecoleConfig?.annee_courante || "2025-2026"}
                  </span>
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              icon={Video}
              onClick={() => setActiveTab("online_classes")}
            >
              Cours en direct
            </Button>
            {resultats.length > 0 && (
              <Button
                variant="primary"
                size="sm"
                icon={Award}
                onClick={() => {
                  if (eleve?.id) setSelectedEleveId(eleve.id);
                  setCurrentView("bulletin");
                }}
              >
                Bulletin officiel
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Tabs Navigation */}
      <Tabs tabs={portalTabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: DASHBOARD OVERVIEW */}
      {activeTab === "dashboard" && (
        <Card className="py-12 px-6">
          <div className="flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-6">
            <div className="w-24 h-24 rounded-full border-2 border-[var(--border-hairline)] overflow-hidden bg-[var(--bg-muted)] flex items-center justify-center">
              {eleve?.photo ? (
                <img src={eleve.photo} alt={fullName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-[28px] h-[28px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
              )}
            </div>

            <div className="space-y-1.5">
              <h2 className="text-[20px] font-semibold text-[var(--text-primary)] leading-[1.2]">
                {fullName || "Portail élève"}
              </h2>
              <p className="text-[14px] text-[var(--text-muted)]">
                Utilisez les onglets ci-dessus pour consulter votre dossier, vos cotes, votre
                assiduité ou rejoindre un cours en ligne.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full pt-2">
              <Button
                variant="primary"
                icon={Video}
                onClick={() => setActiveTab("online_classes")}
                className="justify-center"
              >
                Cours en direct
              </Button>
              <Button
                variant="secondary"
                icon={Award}
                onClick={() => setActiveTab("notes")}
                className="justify-center"
              >
                Mes cotes
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* TAB 2: PROFILE */}
      {activeTab === "profile" && (
        <Card className="space-y-6">
          <CardHeader
            title="Dossier personnel"
            subtitle="Fiche administrative officielle en lecture seule"
            action={
              <Button
                variant="secondary"
                size="sm"
                icon={HelpCircle}
                onClick={() => setIsCorrectionModalOpen(true)}
              >
                Demander une correction
              </Button>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-4 bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-[8px] p-4 space-y-3">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)]">
                <User className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                <span>État civil</span>
              </div>
              <div className="space-y-2.5 text-[13px]">
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">Nom complet</span>
                  <strong className="text-[var(--text-primary)] font-medium">{fullName || "—"}</strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">Sexe</span>
                  <strong className="text-[var(--text-primary)] font-medium">
                    {eleve?.sexe === "M" ? "Masculin" : "Féminin"}
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">
                    Date et lieu de naissance
                  </span>
                  <strong className="text-[var(--text-primary)] font-medium tabular-nums">
                    {eleve?.date_naissance ? formatDateFR(eleve.date_naissance) : "—"} à{" "}
                    {eleve?.lieu_naissance || "—"}
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">Nationalité</span>
                  <strong className="text-[var(--text-primary)] font-medium">
                    {eleve?.nationalite || "Congolaise (RDC)"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="md:col-span-4 bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-[8px] p-4 space-y-3">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)]">
                <GraduationCap className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                <span>Scolarité</span>
              </div>
              <div className="space-y-2.5 text-[13px]">
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">Matricule officiel</span>
                  <strong className="text-[var(--text-primary)] font-mono font-medium">
                    <SensitiveValue
                      value={eleve?.matricule}
                      type="matricule"
                      storageKey={`sp_prof_mat_${eleve?.id}`}
                      label="votre matricule"
                    />
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">Classe</span>
                  <strong className="text-[var(--text-primary)] font-medium">
                    {classe?.nom || "—"}
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">Option / Section</span>
                  <strong className="text-[var(--text-primary)] font-medium">
                    {opt?.nom || "—"} ({classe?.section || "—"})
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">Salle</span>
                  <strong className="text-[var(--text-primary)] font-medium">
                    {salle?.nom || "—"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="md:col-span-4 bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-[8px] p-4 space-y-3">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)]">
                <Phone className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                <span>Contacts et tuteur</span>
              </div>
              <div className="space-y-2.5 text-[13px]">
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">Responsable</span>
                  <strong className="text-[var(--text-primary)] font-medium">
                    {eleve?.nom_tuteur || eleve?.nom_parent || "—"} ({eleve?.lien_tuteur || "—"})
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">Téléphone</span>
                  <strong className="text-[var(--text-primary)] font-medium tabular-nums">
                    {eleve?.telephone_tuteur || eleve?.telephone || "—"}
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">E-mail personnel</span>
                  <strong className="text-[var(--text-primary)] font-medium">
                    <SensitiveValue
                      value={eleve?.email_eleve || eleve?.email}
                      type="email"
                      storageKey={`sp_prof_mail_${eleve?.id}`}
                      label="votre e-mail"
                    />
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[12px]">Adresse</span>
                  <strong className="text-[var(--text-primary)] font-medium">
                    {eleve?.adresse || "—"}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* TAB 3: NOTES */}
      {activeTab === "notes" && (
        <Card className="space-y-6">
          <CardHeader
            title="Relevé de cotes"
            subtitle="Notes obtenues par discipline pour la période en cours"
            action={
              resultats.length > 0 ? (
                <Button
                  variant="primary"
                  size="sm"
                  icon={Award}
                  onClick={() => {
                    if (eleve?.id) setSelectedEleveId(eleve.id);
                    setCurrentView("bulletin");
                  }}
                >
                  Bulletin officiel
                </Button>
              ) : null
            }
          />

          {resultats.length === 0 ? (
            <EmptyState
              icon={Award}
              title="Pas de résultats"
              description="Aucune cote n'a encore été publiée pour votre dossier."
            />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                <div>
                  <span className="text-[var(--text-muted)] text-[12px] font-medium block mb-1">
                    Moyenne générale
                  </span>
                  <strong className="text-[var(--text-primary)] text-[20px] font-semibold tabular-nums">
                    {moyenne}/20
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] text-[12px] font-medium block mb-1">
                    Pourcentage
                  </span>
                  <strong className="text-[var(--brand-text)] text-[20px] font-semibold tabular-nums">
                    {pourcentage}%
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] text-[12px] font-medium block mb-1">
                    Points pondérés
                  </span>
                  <strong className="text-[var(--text-primary)] text-[20px] font-semibold tabular-nums">
                    {totalPoints}
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] text-[12px] font-medium block mb-1">
                    Mention
                  </span>
                  <strong className="text-[var(--status-success-text)] text-[15px] font-semibold">
                    {mention}
                  </strong>
                </div>
              </div>

              <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-none">
                <table className="w-full text-left text-[14px] border-collapse">
                  <thead className="bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                    <tr>
                      <th className="py-2.5 px-4 text-[12px] font-medium text-[var(--text-muted)]">
                        Matière
                      </th>
                      <th className="py-2.5 px-4 text-[12px] font-medium text-[var(--text-muted)] text-center">
                        Coeff.
                      </th>
                      <th className="py-2.5 px-4 text-[12px] font-medium text-[var(--text-muted)] text-right">
                        Note
                      </th>
                      <th className="py-2.5 px-4 text-[12px] font-medium text-[var(--text-muted)]">
                        Appréciation
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)] bg-[var(--bg-surface)]">
                    {resultats.map((res, idx) => (
                      <tr key={idx} className="hover:bg-[var(--bg-hover)] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-medium text-[var(--text-primary)]">
                            {res.cours_nom}
                          </div>
                          <div className="text-[12px] text-[var(--text-muted)]">
                            {res.enseignant_nom}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center tabular-nums text-[var(--text-secondary)]">
                          {res.coefficient}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums">
                          <Badge
                            variant={
                              Number(res.note) >= 14
                                ? "success"
                                : Number(res.note) >= 10
                                ? "info"
                                : "error"
                            }
                          >
                            {res.note} / 20
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-[var(--text-secondary)]">
                          {res.appreciation || "Satisfaisant"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>
      )}

      {/* TAB 4: ATTENDANCE */}
      {activeTab === "attendance" && (
        <Card className="space-y-6">
          <CardHeader
            title="Suivi des présences"
            subtitle="Historique des présences, absences et retards enregistrés"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
              <span className="text-[var(--text-muted)] text-[12px] font-medium block mb-1">
                Séances totales
              </span>
              <span className="text-[20px] font-semibold text-[var(--text-primary)] tabular-nums">
                {attendanceStats.total}
              </span>
            </div>
            <div className="p-3.5 rounded-[8px] bg-[var(--status-success-bg)] border border-[var(--status-success-border)]">
              <span className="text-[var(--status-success-text)] text-[12px] font-medium block mb-1">
                Présences
              </span>
              <span className="text-[20px] font-semibold text-[var(--status-success-text)] tabular-nums">
                {attendanceStats.presents}
              </span>
            </div>
            <div className="p-3.5 rounded-[8px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)]">
              <span className="text-[var(--status-error-text)] text-[12px] font-medium block mb-1">
                Absences
              </span>
              <span className="text-[20px] font-semibold text-[var(--status-error-text)] tabular-nums">
                {attendanceStats.absences}
              </span>
            </div>
            <div className="p-3.5 rounded-[8px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)]">
              <span className="text-[var(--status-warning-text)] text-[12px] font-medium block mb-1">
                Retards
              </span>
              <span className="text-[20px] font-semibold text-[var(--status-warning-text)] tabular-nums">
                {attendanceStats.retards}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-none">
            <table className="w-full text-left text-[14px] border-collapse">
              <thead className="bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                <tr>
                  <th className="py-2.5 px-4 text-[12px] font-medium text-[var(--text-muted)]">
                    Date
                  </th>
                  <th className="py-2.5 px-4 text-[12px] font-medium text-[var(--text-muted)] text-center">
                    Statut
                  </th>
                  <th className="py-2.5 px-4 text-[12px] font-medium text-[var(--text-muted)]">
                    Motif
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] bg-[var(--bg-surface)]">
                {pointages.length > 0 ? (
                  pointages.map((pt, idx) => (
                    <tr key={idx} className="hover:bg-[var(--bg-hover)] transition-colors">
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)] tabular-nums">
                        {formatDateFR(pt.date)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge
                          variant={
                            pt.statut === "present"
                              ? "success"
                              : pt.statut === "retard"
                              ? "warning"
                              : "error"
                          }
                        >
                          {pt.statut === "present"
                            ? "Présent"
                            : pt.statut === "retard"
                            ? "Retard"
                            : "Absent"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-[var(--text-muted)]">{pt.motif || "—"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-[var(--text-muted)]">
                      Aucun pointage récent à afficher.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 5: DISCIPLINE */}
      {activeTab === "discipline" && (
        <Card className="space-y-6">
          <CardHeader
            title="Dossier disciplinaire"
            subtitle="Avertissements et décisions du conseil de discipline"
          />

          {incidents.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="Dossier vierge"
              description="Aucune sanction ni avertissement disciplinaire enregistré à votre nom."
            />
          ) : (
            <div className="space-y-3">
              {incidents.map((inc) => (
                <div
                  key={inc.id}
                  className="p-4 bg-[var(--status-error-bg)] border border-[var(--status-error-border)] rounded-[8px] flex flex-col md:flex-row justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                        {inc.motif}
                      </span>
                      <Badge variant="error">{inc.gravite || "Moyenne"}</Badge>
                    </div>
                    <p className="text-[13px] text-[var(--text-secondary)]">
                      {inc.description || "Non-respect des consignes en classe."}
                    </p>
                    <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
                      Date : {inc.date_incident ? formatDateFR(inc.date_incident) : "—"}
                    </div>
                  </div>
                  <div className="shrink-0 bg-[var(--bg-surface)] p-3 rounded-[6px] border border-[var(--border-hairline)] self-start w-full md:w-auto">
                    <span className="text-[12px] font-medium text-[var(--text-muted)] block mb-0.5">
                      Sanction
                    </span>
                    <span className="text-[13px] text-[var(--text-primary)] font-medium">
                      {inc.sanction || "Retenue"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* TAB 6: ONLINE CLASSES */}
      {activeTab === "online_classes" && (
        <Card className="space-y-6">
          <CardHeader
            title="Cours en direct"
            subtitle="Salles virtuelles démarrées par vos professeurs"
          />

          {onlineClasses.length === 0 ? (
            <EmptyState
              icon={VideoOff}
              title="Aucun cours en direct"
              description="Aucun cours en ligne n'est actuellement actif. Vous recevrez une notification dès qu'un enseignant ouvrira une séance."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {onlineClasses.map((course) => {
                const isLive = course.statut === "live";
                return (
                  <div
                    key={course.id}
                    className={`p-4 rounded-[8px] border flex flex-col justify-between gap-4 ${
                      isLive
                        ? "bg-[var(--bg-surface)] border-[var(--brand-border)]"
                        : "bg-[var(--bg-subtle)] border-[var(--border-hairline)]"
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-[var(--text-muted)]">
                          {course.matiere}
                        </span>
                        {isLive ? (
                          <Badge variant="error">En direct</Badge>
                        ) : (
                          <Badge variant="neutral">{course.date}</Badge>
                        )}
                      </div>

                      <div>
                        <h4 className="text-[15px] font-semibold text-[var(--text-primary)]">
                          {course.titre}
                        </h4>
                      </div>

                      <div className="text-[13px] text-[var(--text-muted)] flex items-center gap-2">
                        <User className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                        <span>{course.professeur}</span>
                      </div>
                    </div>

                    <Button
                      variant={isLive ? "primary" : "secondary"}
                      icon={Video}
                      onClick={() => setJoiningClass(course)}
                      className="w-full justify-center"
                    >
                      {isLive ? "Rejoindre la salle" : "Accéder à la salle"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* TAB 7: NOTIFICATIONS */}
      {activeTab === "notifications" && (
        <Card className="space-y-6 max-w-4xl">
          <CardHeader
            title="Centre de notifications"
            subtitle="Annonces scolaires, cours en direct et alertes"
          />

          {studentNotifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="Aucune notification"
              description="Vous êtes à jour. Toutes vos notifications scolaires s'afficheront ici."
            />
          ) : (
            <div className="space-y-3">
              {studentNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-4 rounded-[8px] border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    notif.lu
                      ? "bg-[var(--bg-subtle)] border-[var(--border-hairline)]"
                      : "bg-[var(--bg-surface)] border-[var(--brand-border)]"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                        {notif.titre}
                      </span>
                      {!notif.lu && <Badge variant="info">Nouveau</Badge>}
                    </div>
                    <p className="text-[13px] text-[var(--text-secondary)] leading-[1.5]">
                      {notif.message}
                    </p>
                    <span className="text-[12px] text-[var(--text-muted)] tabular-nums block pt-0.5">
                      {notif.date}
                    </span>
                  </div>

                  {!notif.lu && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => markNotificationAsRead(notif.id)}
                      className="shrink-0"
                    >
                      Marquer lu
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* TAB 8: SEND ALERT */}
      {activeTab === "send_alert" && (
        <Card className="max-w-3xl space-y-6">
          <CardHeader
            title="Signaler un problème"
            subtitle="Transmettez confidentiellement une préoccupation à la préfecture"
            action={
              <Button
                variant="secondary"
                size="sm"
                icon={ShieldCheck}
                onClick={() => setActiveTab("my_alerts")}
              >
                Mes signalements
              </Button>
            }
          />

          <form onSubmit={handleSubmitAlert} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Catégorie"
                value={alertForm.category}
                onChange={(e) => setAlertForm({ ...alertForm, category: e.target.value })}
              >
                <option value="Discipline">Discipline et comportement</option>
                <option value="Sécurité">Sécurité et urgence</option>
                <option value="Harcèlement">Harcèlement scolaire</option>
                <option value="Problème matériel">Problème matériel / équipement</option>
                <option value="Autre">Autre préoccupation</option>
              </Select>

              <Select
                label="Destinataire"
                value={alertForm.recipient}
                onChange={(e) => setAlertForm({ ...alertForm, recipient: e.target.value })}
              >
                <option value="Préfecture des études">Préfecture des études</option>
                <option value="Direction de l'établissement">Direction générale</option>
                <option value="Titulaire de classe">Titulaire de classe</option>
              </Select>
            </div>

            <div>
              <span className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                Niveau de priorité
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {["Faible", "Normale", "Élevée", "Urgente"].map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setAlertForm({ ...alertForm, priority: p })}
                    className={`h-9 rounded-[6px] text-[13px] font-medium border transition-colors cursor-pointer ${
                      alertForm.priority === p
                        ? "bg-[var(--brand-tint)] text-[var(--brand-text-strong)] border-[var(--brand-border)]"
                        : "bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <Input
              label="Objet"
              required
              value={alertForm.subject}
              onChange={(e) => setAlertForm({ ...alertForm, subject: e.target.value })}
              placeholder="Ex : Problème d'éclairage..."
            />

            <Textarea
              label="Description"
              required
              rows={4}
              value={alertForm.description}
              onChange={(e) => setAlertForm({ ...alertForm, description: e.target.value })}
              placeholder="Décrivez précisément la situation..."
            />

            <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[12px] text-[var(--text-muted)] flex items-start gap-2.5">
              <ShieldCheck className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
              <span>
                Ce signalement est associé à votre compte ({eleve?.nom} {eleve?.prenom}) et traité
                avec discrétion par la direction.
              </span>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="primary" icon={Send}>
                Envoyer le signalement
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* TAB 8.5: MY ALERTS */}
      {activeTab === "my_alerts" && (
        <Card className="max-w-3xl space-y-6">
          <CardHeader
            title="Mes signalements"
            subtitle="Suivi de vos requêtes transmises"
            action={
              <Button
                variant="primary"
                size="sm"
                icon={Send}
                onClick={() => setActiveTab("send_alert")}
              >
                Nouveau signalement
              </Button>
            }
          />

          {studentAlerts.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="Aucun signalement"
              description="Vous n'avez transmis aucun signalement pour le moment."
            />
          ) : (
            <div className="space-y-3">
              {studentAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                        {alert.subject}
                      </span>
                      <Badge variant="neutral">{alert.category}</Badge>
                    </div>
                    <Badge variant="info">{alert.status}</Badge>
                  </div>

                  <p className="text-[13px] text-[var(--text-secondary)]">{alert.description}</p>

                  {alert.adminNotes && (
                    <div className="p-3 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[13px] text-[var(--text-primary)]">
                      <strong className="font-semibold block mb-0.5">Réponse :</strong>
                      {alert.adminNotes}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-4 pt-2 border-t border-[var(--border-hairline)] text-[12px] text-[var(--text-muted)] tabular-nums">
                    <span>Destinataire : {alert.recipient}</span>
                    <span>
                      Date : {new Date(alert.createdAt || Date.now()).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Correction Modal */}
      <Modal
        isOpen={isCorrectionModalOpen}
        onClose={() => setIsCorrectionModalOpen(false)}
        title="Demande de correction"
        subtitle="Signalez une erreur administrative sur votre fiche élève"
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsCorrectionModalOpen(false)}
            >
              Annuler
            </Button>
            <Button type="submit" form="student-correction-form" variant="primary">
              Soumettre
            </Button>
          </>
        }
      >
        <form id="student-correction-form" onSubmit={handleCorrectionSubmit} className="space-y-4">
          <Select
            label="Champ à corriger"
            value={correctionForm.field}
            onChange={(e) => setCorrectionForm({ ...correctionForm, field: e.target.value })}
          >
            <option value="Nom ou Prénom">Nom, postnom ou prénom</option>
            <option value="Date de naissance">Date ou lieu de naissance</option>
            <option value="Adresse">Adresse de résidence</option>
            <option value="Téléphone Tuteur">Numéro de téléphone du tuteur</option>
          </Select>

          <Input
            label="Valeur souhaitée"
            required
            value={correctionForm.requestedValue}
            onChange={(e) =>
              setCorrectionForm({ ...correctionForm, requestedValue: e.target.value })
            }
            placeholder="Saisissez la valeur correcte..."
          />

          <Textarea
            label="Motif"
            required
            rows={3}
            value={correctionForm.reason}
            onChange={(e) => setCorrectionForm({ ...correctionForm, reason: e.target.value })}
            placeholder="Expliquez l'erreur..."
          />
        </form>
      </Modal>

      {/* Live Video Classroom Modal */}
      <Modal
        isOpen={Boolean(joiningClass)}
        onClose={() => setJoiningClass(null)}
        title={joiningClass?.titre || "Cours en direct"}
        subtitle={
          joiningClass ? `${joiningClass.professeur} — ${joiningClass.matiere}` : undefined
        }
        size="xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <Badge variant="error">En direct</Badge>
            <Button variant="secondary" onClick={() => setJoiningClass(null)}>
              Quitter la salle
            </Button>
          </div>
        }
      >
        {joiningClass && (
          <div className="aspect-video bg-[#0B1120] rounded-[8px] border border-[var(--border-hairline)] relative flex flex-col justify-between p-5 overflow-hidden gap-4">
            <div className="flex justify-between items-center z-10">
              <div className="bg-white/10 px-3 py-1.5 rounded-[6px] text-[12px] font-medium text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--status-success)]" />
                Professeur connecté
              </div>
              <div className="bg-white/10 px-3 py-1.5 rounded-[6px] text-[12px] font-medium text-white flex items-center gap-1.5 tabular-nums">
                <Users className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                En ligne
              </div>
            </div>

            <div className="text-center z-10 space-y-2">
              <div className="w-14 h-14 rounded-full bg-white/10 text-white flex items-center justify-center mx-auto border border-white/20">
                <GraduationCap className="w-[28px] h-[28px]" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h4 className="text-[14px] font-semibold text-white">
                Flux vidéo chiffré de bout en bout
              </h4>
            </div>

            <div className="flex justify-center items-center gap-3 z-10">
              <button
                type="button"
                aria-label={mediaPermissions.mic ? "Couper le micro" : "Activer le micro"}
                onClick={() =>
                  setMediaPermissions({ ...mediaPermissions, mic: !mediaPermissions.mic })
                }
                className={`p-3 rounded-[6px] transition-colors cursor-pointer ${
                  mediaPermissions.mic
                    ? "bg-white/15 text-white hover:bg-white/25"
                    : "bg-[var(--status-error)] text-white"
                }`}
              >
                {mediaPermissions.mic ? (
                  <Mic className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <MicOff className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                aria-label={mediaPermissions.camera ? "Couper la caméra" : "Activer la caméra"}
                onClick={() =>
                  setMediaPermissions({ ...mediaPermissions, camera: !mediaPermissions.camera })
                }
                className={`p-3 rounded-[6px] transition-colors cursor-pointer ${
                  mediaPermissions.camera
                    ? "bg-white/15 text-white hover:bg-white/25"
                    : "bg-[var(--status-error)] text-white"
                }`}
              >
                {mediaPermissions.camera ? (
                  <Camera className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <VideoOff className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
              <Button
                variant="primary"
                size="sm"
                icon={Hand}
                onClick={() => showToast("Main levée", "success")}
              >
                Lever la main
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
