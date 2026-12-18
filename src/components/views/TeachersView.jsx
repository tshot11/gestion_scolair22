import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import {
  Plus,
  Trash2,
  Pencil,
  BookOpen,
  Camera,
  GraduationCap,
  Phone,
  Mail,
  School,
  Calendar,
  Award,
  Check,
  Search,
} from "lucide-react";
import {
  PageHeader,
  Table,
  Card,
  CardHeader,
  Button,
  Badge,
  Modal,
  ConfirmDeleteModal,
  Input,
  PasswordField,
  RequiredFieldsNotice,
  SensitiveValue,
  EmptyState,
} from "../ui";
import { getInitials } from "../../utils/format";
import {
  findTeacherForUser,
  resolveClassSectionInfo,
} from "../../utils/teacherMatch";

const EMPTY_TEACHER_FORM = {
  nom: "",
  prenom: "",
  telephone: "",
  email: "",
  password: "",
  photo: "",
  cours_ids: [],
};

export function TeachersView() {
  const {
    data,
    currentUser,
    setCurrentView,
    isSaving,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    assignCoursesToTeacher,
    showToast,
  } = useApp();

  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [teacherToDelete, setTeacherToDelete] = useState(null);
  const [assignModalTeacher, setAssignModalTeacher] = useState(null);
  const [selectedCourseIds, setSelectedCourseIds] = useState([]);
  const [courseSearch, setCourseSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState(EMPTY_TEACHER_FORM);

  const enseignants = data?.enseignants || [];
  const utilisateurs = data?.utilisateurs || [];
  const classes = data?.classes || [];
  const niveaux = data?.niveaux || [];
  const cycles = data?.cycles || [];
  const options = data?.options || [];
  const cours = data?.cours || [];
  const horaires = data?.horaires || [];

  const roleUpper = String(currentUser?.role || "").toUpperCase();
  const isTeacherUser = roleUpper === "ENSEIGNANT";
  const canManage =
    roleUpper === "ADMIN" ||
    roleUpper === "DIRECTEUR" ||
    roleUpper === "PREFET" ||
    currentUser?.role_id === "admin";

  // Keep only teachers synced with active ENSEIGNANT users when user accounts exist, plus legacy teachers linked cleanly
  const unifiedTeachers = useMemo(() => {
    const teacherUsersMap = new Map();
    utilisateurs.forEach((u) => {
      if (String(u.role || "").toUpperCase() === "ENSEIGNANT") {
        const key = String(u.email || "").trim().toLowerCase() || String(u.id);
        teacherUsersMap.set(key, u);
      }
    });

    return enseignants.map((t) => {
      const tEmail = String(t.email || "").trim().toLowerCase();
      const linkedUser =
        utilisateurs.find(
          (u) =>
            (t.user_id !== undefined && t.user_id !== null && String(u.id) === String(t.user_id)) ||
            (tEmail && String(u.email || "").trim().toLowerCase() === tEmail)
        ) || null;
      return {
        ...t,
        hasUserAccount: Boolean(linkedUser),
        is_active: linkedUser ? linkedUser.is_active !== false : t.is_active !== false,
      };
    });
  }, [enseignants, utilisateurs]);

  const currentTeacherRecord = useMemo(
    () => (isTeacherUser ? findTeacherForUser(unifiedTeachers, currentUser) : null),
    [isTeacherUser, unifiedTeachers, currentUser]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return unifiedTeachers;
    return unifiedTeachers.filter((e) =>
      `${e.nom || ""} ${e.prenom || ""} ${e.email || ""} ${e.telephone || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [unifiedTeachers, search]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setForm((prev) => ({ ...prev, photo: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleOpenCreate = () => {
    setEditingTeacher(null);
    setForm(EMPTY_TEACHER_FORM);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prof) => {
    setEditingTeacher(prof);
    const ownedCourseIds = cours
      .filter((c) => Number(c.enseignant_id) === Number(prof.id))
      .map((c) => Number(c.id));
    setForm({
      nom: prof.nom || "",
      prenom: prof.prenom || "",
      telephone: prof.telephone || "",
      email: prof.email || "",
      password: "",
      photo: prof.photo || "",
      cours_ids: ownedCourseIds,
    });
    setIsModalOpen(true);
  };

  const handleOpenAssignCourses = (prof) => {
    const ownedCourseIds = cours
      .filter((c) => Number(c.enseignant_id) === Number(prof.id))
      .map((c) => Number(c.id));
    setSelectedCourseIds(ownedCourseIds);
    setCourseSearch("");
    setAssignModalTeacher(prof);
  };

  const handleToggleCourseSelection = (courseId) => {
    const idNum = Number(courseId);
    setSelectedCourseIds((prev) =>
      prev.includes(idNum) ? prev.filter((x) => x !== idNum) : [...prev, idNum]
    );
  };

  const handleSaveCourseAssignments = async (e) => {
    e.preventDefault();
    if (!assignModalTeacher) return;
    const ok = await assignCoursesToTeacher(assignModalTeacher.id, selectedCourseIds);
    if (ok) {
      setAssignModalTeacher(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!teacherToDelete) return;
    await deleteTeacher(teacherToDelete.id);
    setTeacherToDelete(null);
  };

  const handleSaveTeacher = async (e) => {
    e.preventDefault();
    if (!form.nom?.trim() || !form.prenom?.trim()) {
      showToast("Veuillez saisir le nom et le prénom de l'enseignant.", "error");
      return;
    }
    if (!form.email?.trim()) {
      showToast("L'adresse email est obligatoire pour l'accès utilisateur.", "error");
      return;
    }
    if (!editingTeacher && (!form.password || form.password.trim().length < 6)) {
      showToast("Veuillez attribuer un mot de passe d'au moins 6 caractères.", "error");
      return;
    }
    if (editingTeacher && form.password && form.password.trim().length < 6) {
      showToast("Le nouveau mot de passe doit contenir au moins 6 caractères.", "error");
      return;
    }

    setSubmitting(true);
    try {
      if (editingTeacher) {
        const updated = await updateTeacher(editingTeacher.id, {
          nom: form.nom.trim(),
          prenom: form.prenom.trim(),
          telephone: form.telephone.trim(),
          email: form.email.trim(),
          photo: form.photo,
          ...(form.password.trim() ? { password: form.password.trim() } : {}),
        });
        if (updated) {
          await assignCoursesToTeacher(editingTeacher.id, form.cours_ids);
          setIsModalOpen(false);
          setEditingTeacher(null);
          setForm(EMPTY_TEACHER_FORM);
        }
      } else {
        const saved = await addTeacher(form);
        if (saved) {
          setIsModalOpen(false);
          setForm(EMPTY_TEACHER_FORM);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Dedicated teacher self-service view when logged in as ENSEIGNANT
  if (isTeacherUser) {
    const myCourses = currentTeacherRecord
      ? cours.filter((c) => Number(c.enseignant_id) === Number(currentTeacherRecord.id))
      : [];

    const myClassIds = new Set();
    if (currentTeacherRecord) {
      classes.forEach((cl) => {
        if (Number(cl.prof_id) === Number(currentTeacherRecord.id)) {
          myClassIds.add(Number(cl.id));
        }
      });
      myCourses.forEach((co) => {
        if (co.classe_id) myClassIds.add(Number(co.classe_id));
      });
      horaires.forEach((h) => {
        if (Number(h.enseignant_id) === Number(currentTeacherRecord.id) && h.classe_id) {
          myClassIds.add(Number(h.classe_id));
        }
      });
    }
    const myClasses = classes.filter((cl) => myClassIds.has(Number(cl.id)));

    return (
      <div className="space-y-6">
        <PageHeader
          title="Espace enseignant"
          subtitle="Votre profil, vos cours attribués et les classes où vous prestez."
        />

        <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {currentTeacherRecord?.photo ? (
              <img
                src={currentTeacherRecord.photo}
                alt={currentUser?.first_name}
                className="w-14 h-14 rounded-full object-cover border border-[var(--border-hairline)] shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[var(--brand-tint)] border border-[var(--brand-border)] text-[var(--brand-text)] text-[16px] font-semibold flex items-center justify-center shrink-0">
                {getInitials(
                  currentTeacherRecord?.prenom || currentUser?.first_name,
                  currentTeacherRecord?.nom || currentUser?.last_name
                )}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[18px] font-semibold text-[var(--text-primary)] truncate">
                  {currentTeacherRecord
                    ? `${currentTeacherRecord.nom} ${currentTeacherRecord.prenom || ""}`.trim()
                    : `${currentUser?.first_name || ""} ${currentUser?.last_name || ""}`.trim()}
                </h2>
                <Badge variant="success">Enseignant actif</Badge>
              </div>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5 truncate">
                {currentTeacherRecord?.email || currentUser?.email}
                {currentTeacherRecord?.telephone ? ` · ${currentTeacherRecord.telephone}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              icon={Calendar}
              onClick={() => setCurrentView("horaires")}
            >
              Mon emploi du temps
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Award}
              onClick={() => setCurrentView("resultats")}
            >
              Saisir les cotes
            </Button>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <CardHeader
              title="Mes cours attribués"
              subtitle={`${myCourses.length} matière${myCourses.length > 1 ? "s" : ""} à dispenser`}
              action={
                <Badge variant="info">{myCourses.length} cours</Badge>
              }
            />
            {myCourses.length > 0 ? (
              <div className="space-y-2.5">
                {myCourses.map((c) => {
                  const classInfo = resolveClassSectionInfo(
                    c.classe_id,
                    classes,
                    niveaux,
                    cycles,
                    options
                  );
                  return (
                    <div
                      key={c.id}
                      className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-[var(--text-primary)] truncate">
                          {c.nom}
                        </div>
                        <div className="text-[12px] text-[var(--text-muted)] mt-0.5 truncate">
                          Classe : {classInfo.cls ? classInfo.cls.nom : "Tronc commun"} ·{" "}
                          {c.section || classInfo.sectionLabel || "Section générale"}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="info">Coeff. {c.coefficient || 1}</Badge>
                        {c.volume_horaire && (
                          <Badge variant="neutral">{c.volume_horaire}h/sem</Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={BookOpen}
                title="Aucun cours attribué"
                description="La direction n'a pas encore assigné de matières à votre compte."
              />
            )}
          </Card>

          <Card className="space-y-4">
            <CardHeader
              title="Classes où je preste"
              subtitle={`${myClasses.length} classe${myClasses.length > 1 ? "s" : ""} affectée${myClasses.length > 1 ? "s" : ""}`}
              action={<Badge variant="success">{myClasses.length} classe{myClasses.length > 1 ? "s" : ""}</Badge>}
            />
            {myClasses.length > 0 ? (
              <div className="space-y-2.5">
                {myClasses.map((cl) => {
                  const info = resolveClassSectionInfo(
                    cl.id,
                    classes,
                    niveaux,
                    cycles,
                    options
                  );
                  const isTitulaire =
                    currentTeacherRecord &&
                    Number(cl.prof_id) === Number(currentTeacherRecord.id);
                  const classCourses = myCourses.filter(
                    (co) => Number(co.classe_id) === Number(cl.id)
                  );
                  return (
                    <div
                      key={cl.id}
                      className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[14px] text-[var(--text-primary)]">
                          {cl.nom}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="neutral">{info.sectionLabel}</Badge>
                          {isTitulaire && <Badge variant="success">Titulaire</Badge>}
                        </div>
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)]">
                        {classCourses.length > 0
                          ? `Cours : ${classCourses.map((co) => co.nom).join(", ")}`
                          : "Intervention programmée dans l'emploi du temps"}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={School}
                title="Aucune classe assignée"
                description="Vos classes apparaîtront dès qu'un cours ou créneau horaire vous sera attribué."
              />
            )}
          </Card>
        </div>
      </div>
    );
  }

  const columns = [
    {
      key: "nom",
      label: "Enseignant",
      sortable: true,
      sortValue: (t) => `${t.nom || ""} ${t.prenom || ""}`,
      render: (prof) => (
        <div className="flex items-center gap-3 min-w-0">
          {prof.photo ? (
            <img
              src={prof.photo}
              alt={`${prof.nom} ${prof.prenom}`}
              className="w-8 h-8 rounded-full object-cover border border-[var(--border-hairline)] shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-[12px] font-semibold flex items-center justify-center shrink-0">
              {getInitials(prof.prenom, prof.nom)}
            </div>
          )}
          <div className="min-w-0">
            <div className="font-medium text-[var(--text-primary)] truncate">
              {prof.nom} {prof.prenom}
            </div>
            <div className="text-[12px] text-[var(--text-muted)]">
              <SensitiveValue
                value={prof.email}
                type="email"
                storageKey={`prof_mail_${prof.id}`}
                label={`l'e-mail de ${prof.nom}`}
              />
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "telephone",
      label: "Téléphone",
      numeric: true,
      render: (prof) => (
        <span className="text-[var(--text-secondary)] tabular-nums">
          {prof.telephone || "—"}
        </span>
      ),
    },
    {
      key: "affectation",
      label: "Cours & classes attribués",
      render: (prof) => {
        const assignedCourses = cours.filter(
          (c) => Number(c.enseignant_id) === Number(prof.id)
        );
        const titulaireDe = classes.filter(
          (c) => Number(c.prof_id) === Number(prof.id)
        );
        return (
          <div className="space-y-1">
            {assignedCourses.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {assignedCourses.slice(0, 3).map((c) => {
                  const cl = classes.find((x) => Number(x.id) === Number(c.classe_id));
                  return (
                    <Badge key={c.id} variant="info">
                      {c.nom}
                      {cl ? ` (${cl.nom})` : ""}
                    </Badge>
                  );
                })}
                {assignedCourses.length > 3 && (
                  <Badge variant="neutral">+{assignedCourses.length - 3}</Badge>
                )}
              </div>
            ) : (
              <span className="text-[12px] text-[var(--text-muted)]">
                Aucun cours assigné
              </span>
            )}
            {titulaireDe.length > 0 && (
              <div className="text-[11px] text-[var(--text-muted)]">
                Titulaire : {titulaireDe.map((c) => c.nom).join(", ")}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "is_active",
      label: "Compte utilisateur",
      render: (prof) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge variant={prof.is_active !== false ? "success" : "neutral"}>
            {prof.is_active !== false ? "Actif" : "Inactif"}
          </Badge>
          {prof.hasUserAccount && <Badge variant="info">Synchronisé</Badge>}
        </div>
      ),
    },
  ];

  const modalFilteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    return cours.filter((c) => {
      if (!q) return true;
      const cl = classes.find((x) => Number(x.id) === Number(c.classe_id));
      const info = resolveClassSectionInfo(c.classe_id, classes, niveaux, cycles, options);
      return `${c.nom || ""} ${c.code || ""} ${cl?.nom || ""} ${info.sectionLabel || ""} ${
        c.section || ""
      }`
        .toLowerCase()
        .includes(q);
    });
  }, [cours, classes, niveaux, cycles, options, courseSearch]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Corps professoral"
        subtitle={`${unifiedTeachers.length} enseignant${
          unifiedTeachers.length > 1 ? "s" : ""
        } synchronisé${unifiedTeachers.length > 1 ? "s" : ""} avec la liste des utilisateurs.`}
        action={
          canManage && (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" onClick={() => setCurrentView("utilisateurs")}>
                Gérer dans Utilisateurs
              </Button>
              <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
                Nouvel enseignant
              </Button>
            </div>
          )
        }
      />

      <Table
        data={filtered}
        columns={columns}
        searchValue={search}
        onSearchChange={(e) => setSearch(e.target.value)}
        searchPlaceholder="Rechercher par nom, prénom ou email..."
        emptyTitle="Aucun enseignant trouvé"
        emptyDescription={
          search
            ? "Aucun enseignant ne correspond à votre recherche."
            : "Créez un compte Enseignant ici ou dans la section Utilisateurs."
        }
        emptyAction={
          canManage &&
          !search && (
            <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
              Nouvel enseignant
            </Button>
          )
        }
        rowActions={(prof) =>
          canManage
            ? [
                {
                  key: "assign",
                  label: "Assigner des cours",
                  icon: BookOpen,
                  onClick: () => handleOpenAssignCourses(prof),
                },
                {
                  key: "edit",
                  label: "Modifier",
                  icon: Pencil,
                  onClick: () => handleOpenEdit(prof),
                },
                {
                  key: "delete",
                  label: "Supprimer",
                  icon: Trash2,
                  destructive: true,
                  onClick: () => setTeacherToDelete(prof),
                },
              ]
            : []
        }
        mobileCardRender={(prof) => {
          const assignedCourses = cours.filter(
            (c) => Number(c.enseignant_id) === Number(prof.id)
          );
          return (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[8px] p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {prof.photo ? (
                    <img
                      src={prof.photo}
                      alt={`${prof.nom} ${prof.prenom}`}
                      className="w-10 h-10 rounded-full object-cover border border-[var(--border-hairline)] shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-[13px] font-semibold flex items-center justify-center shrink-0">
                      {getInitials(prof.prenom, prof.nom)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[var(--text-primary)] truncate">
                      {prof.nom} {prof.prenom}
                    </div>
                    <Badge
                      variant={prof.is_active !== false ? "success" : "neutral"}
                      className="mt-1"
                    >
                      {prof.is_active !== false ? "Actif" : "Inactif"}
                    </Badge>
                  </div>
                </div>
                {canManage && (
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={BookOpen}
                      iconOnly
                      aria-label={`Assigner des cours à ${prof.nom}`}
                      onClick={() => handleOpenAssignCourses(prof)}
                    />
                    <Button
                      variant="destructiveOutline"
                      size="sm"
                      icon={Trash2}
                      iconOnly
                      aria-label={`Supprimer ${prof.nom} ${prof.prenom}`}
                      onClick={() => setTeacherToDelete(prof)}
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-[var(--border-hairline)] space-y-1.5 text-[13px] text-[var(--text-muted)]">
                <div className="flex items-center gap-2">
                  <Mail className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <SensitiveValue
                    value={prof.email}
                    type="email"
                    storageKey={`prof_m_mail_${prof.id}`}
                    label={`l'e-mail de ${prof.nom}`}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="tabular-nums">{prof.telephone || "—"}</span>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {assignedCourses.length > 0 ? (
                    assignedCourses.map((c) => (
                      <Badge key={c.id} variant="info">
                        {c.nom}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-[12px]">Aucun cours assigné</span>
                  )}
                </div>
              </div>
            </div>
          );
        }}
      />

      {/* Create / Edit Teacher + Sync User Account + Password */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTeacher ? "Modifier l'enseignant" : "Ajouter un enseignant"}
        subtitle="Le compte utilisateur avec mot de passe est automatiquement créé et synchronisé dans la liste des utilisateurs."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button
              type="submit"
              form="teacher-form"
              variant="primary"
              loading={submitting || isSaving}
              disabled={submitting || isSaving}
            >
              {submitting || isSaving
                ? "Enregistrement..."
                : editingTeacher
                ? "Enregistrer les modifications"
                : "Créer l'enseignant"}
            </Button>
          </>
        }
      >
        <form id="teacher-form" onSubmit={handleSaveTeacher} className="space-y-4">
          <RequiredFieldsNotice />

          <div>
            <span className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
              Photo de profil
            </span>
            <div className="flex items-center gap-3">
              {form.photo ? (
                <img
                  src={form.photo}
                  alt="Aperçu"
                  className="w-12 h-12 rounded-full object-cover border border-[var(--border-hairline)]"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-muted)]">
                  <Camera className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
                </div>
              )}
              <label className="inline-flex items-center gap-2 h-9 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[13px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors">
                <GraduationCap className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                <span>Choisir une photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nom"
              required
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
              placeholder="Ex : Mukendi"
            />
            <Input
              label="Prénom"
              required
              value={form.prenom}
              onChange={(e) => setForm({ ...form, prenom: e.target.value })}
              placeholder="Ex : Jean-Pierre"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Adresse email (identifiant de connexion)"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="enseignant@ecole.cd"
            />
            <Input
              label="Téléphone"
              type="tel"
              required
              value={form.telephone}
              onChange={(e) => setForm({ ...form, telephone: e.target.value })}
              placeholder="+243..."
            />
          </div>

          <PasswordField
            label={
              editingTeacher
                ? "Nouveau mot de passe (laisser vide si inchangé)"
                : "Mot de passe de connexion"
            }
            required={!editingTeacher}
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder={
              editingTeacher ? "Laisser vide pour conserver l'actuel" : "Minimum 6 caractères"
            }
            showStrength
            showRules={!editingTeacher || form.password.length > 0}
          />

          {cours.length > 0 && (
            <div className="space-y-2">
              <span className="block text-[12px] font-medium text-[var(--text-secondary)]">
                Cours attribués (optionnel)
              </span>
              <div className="max-h-40 overflow-y-auto rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] divide-y divide-[var(--border-hairline)]">
                {cours.map((c) => {
                  const cl = classes.find((x) => Number(x.id) === Number(c.classe_id));
                  const checked = form.cours_ids.includes(Number(c.id));
                  return (
                    <label
                      key={c.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-[13px] cursor-pointer hover:bg-[var(--bg-hover)]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const cid = Number(c.id);
                            setForm((prev) => ({
                              ...prev,
                              cours_ids: prev.cours_ids.includes(cid)
                                ? prev.cours_ids.filter((x) => x !== cid)
                                : [...prev.cours_ids, cid],
                            }));
                          }}
                          className="rounded border-[var(--border-hairline)]"
                        />
                        <span className="font-medium text-[var(--text-primary)] truncate">
                          {c.nom}
                        </span>
                      </div>
                      <span className="text-[12px] text-[var(--text-muted)] shrink-0">
                        {cl ? cl.nom : c.section || "Tronc commun"}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </form>
      </Modal>

      {/* Assign Courses Modal */}
      <Modal
        isOpen={Boolean(assignModalTeacher)}
        onClose={() => setAssignModalTeacher(null)}
        title="Assigner des cours"
        subtitle={
          assignModalTeacher
            ? `Sélectionnez les cours que ${assignModalTeacher.nom} ${
                assignModalTeacher.prenom || ""
              } doit dispenser.`
            : ""
        }
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignModalTeacher(null)}>
              Annuler
            </Button>
            <Button
              type="submit"
              form="assign-courses-form"
              variant="primary"
              icon={Check}
              loading={isSaving}
              disabled={isSaving}
            >
              Enregistrer ({selectedCourseIds.length} cours)
            </Button>
          </>
        }
      >
        <form id="assign-courses-form" onSubmit={handleSaveCourseAssignments} className="space-y-4">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder="Filtrer par matière, classe ou section..."
              className="w-full h-9 pl-9 pr-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
            />
          </div>

          {modalFilteredCourses.length > 0 ? (
            <div className="max-h-72 overflow-y-auto rounded-[6px] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
              {modalFilteredCourses.map((c) => {
                const classInfo = resolveClassSectionInfo(
                  c.classe_id,
                  classes,
                  niveaux,
                  cycles,
                  options
                );
                const otherTeacher =
                  c.enseignant_id &&
                  assignModalTeacher &&
                  Number(c.enseignant_id) !== Number(assignModalTeacher.id)
                    ? enseignants.find((t) => Number(t.id) === Number(c.enseignant_id))
                    : null;
                const isChecked = selectedCourseIds.includes(Number(c.id));

                return (
                  <label
                    key={c.id}
                    className={`flex items-center justify-between gap-3 p-3 cursor-pointer transition-colors ${
                      isChecked ? "bg-[var(--brand-tint)]" : "hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleCourseSelection(c.id)}
                        className="mt-1 rounded border-[var(--border-hairline)]"
                      />
                      <div className="min-w-0">
                        <div className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                          {c.nom}
                        </div>
                        <div className="text-[12px] text-[var(--text-muted)] flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span>{classInfo.cls ? classInfo.cls.nom : "Tronc commun"}</span>
                          <span>·</span>
                          <span>{c.section || classInfo.sectionLabel || "Générale"}</span>
                          {otherTeacher && (
                            <span className="text-[var(--status-warning-text)]">
                              · Actuellement : {otherTeacher.nom}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Badge variant="info" className="shrink-0">
                      Coeff. {c.coefficient || 1}
                    </Badge>
                  </label>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="Aucun cours configuré"
              description="Créez d'abord des cours dans la section « Cours » pour pouvoir les attribuer aux enseignants."
            />
          )}
        </form>
      </Modal>

      <ConfirmDeleteModal
        isOpen={Boolean(teacherToDelete)}
        onClose={() => setTeacherToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isSaving}
        title="Supprimer l'enseignant"
        objectName={
          teacherToDelete ? `${teacherToDelete.nom} ${teacherToDelete.prenom}` : ""
        }
        description="L'enseignant et son compte utilisateur associé seront supprimés."
      />
    </div>
  );
}
