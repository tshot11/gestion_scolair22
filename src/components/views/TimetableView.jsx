import React, { useState, useMemo, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import {
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  Clock,
  BookOpen,
  AlertTriangle,
} from "lucide-react";
import {
  PageHeader,
  Card,
  CardHeader,
  Select,
  Input,
  Button,
  Badge,
  Modal,
  ConfirmDeleteModal,
  RequiredFieldsNotice,
} from "../ui";
import {
  findTeacherForUser,
  resolveClassSectionInfo,
} from "../../utils/teacherMatch";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

const EMPTY_SLOT = {
  classe_id: "",
  cours_id: "",
  enseignant_id: "",
  salle_id: "",
  jour: "Lundi",
  heure_debut: "07:30",
  heure_fin: "08:20",
};

export function TimetableView() {
  const {
    data,
    currentUser,
    isSaving,
    addHoraire,
    updateHoraire,
    deleteHoraire,
    showToast,
  } = useApp();

  const classes = data?.classes || [];
  const niveaux = data?.niveaux || [];
  const cycles = data?.cycles || [];
  const options = data?.options || [];
  const enseignants = data?.enseignants || [];
  const coursList = data?.cours || [];
  const salles = data?.salles || [];
  const horaires = data?.horaires || [];

  const roleUpper = String(currentUser?.role || "").toUpperCase();
  const isTeacher = roleUpper === "ENSEIGNANT";
  const canManage =
    roleUpper === "ADMIN" ||
    roleUpper === "DIRECTEUR" ||
    roleUpper === "PREFET" ||
    currentUser?.role_id === "admin";

  const teacherRecord = useMemo(
    () => (isTeacher ? findTeacherForUser(enseignants, currentUser) : null),
    [isTeacher, enseignants, currentUser]
  );

  const displayedClasses = useMemo(() => {
    if (!isTeacher) return classes;
    if (!teacherRecord) return [];
    return classes.filter(
      (c) =>
        Number(c.prof_id) === Number(teacherRecord.id) ||
        coursList.some(
          (cours) =>
            Number(cours.enseignant_id) === Number(teacherRecord.id) &&
            (Number(cours.classe_id) === Number(c.id) || !cours.classe_id)
        ) ||
        horaires.some(
          (h) =>
            Number(h.enseignant_id) === Number(teacherRecord.id) &&
            Number(h.classe_id) === Number(c.id)
        )
    );
  }, [classes, isTeacher, teacherRecord, coursList, horaires]);

  const [viewMode, setViewMode] = useState(isTeacher ? "teacher" : "class");
  const [selectedClassId, setSelectedClassId] = useState("all");
  const [selectedTeacherId, setSelectedTeacherId] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlotId, setEditingSlotId] = useState(null);
  const [slotToDelete, setSlotToDelete] = useState(null);
  const [form, setForm] = useState(EMPTY_SLOT);

  useEffect(() => {
    if (isTeacher && teacherRecord) {
      setViewMode("teacher");
      setSelectedTeacherId(String(teacherRecord.id));
    }
  }, [isTeacher, teacherRecord]);

  const filteredHoraires = useMemo(() => {
    let list = [...horaires];

    if (isTeacher) {
      if (!teacherRecord) return [];
      list = list.filter(
        (h) =>
          Number(h.enseignant_id) === Number(teacherRecord.id) ||
          coursList.some(
            (c) =>
              Number(c.id) === Number(h.cours_id) &&
              Number(c.enseignant_id) === Number(teacherRecord.id)
          )
      );
      if (selectedClassId !== "all") {
        list = list.filter((h) => String(h.classe_id) === String(selectedClassId));
      }
    } else if (viewMode === "teacher") {
      if (selectedTeacherId !== "all") {
        list = list.filter(
          (h) => String(h.enseignant_id) === String(selectedTeacherId)
        );
      }
    } else {
      if (selectedClassId !== "all") {
        list = list.filter((h) => String(h.classe_id) === String(selectedClassId));
      }
    }

    return list.sort((a, b) =>
      String(a.heure_debut || "").localeCompare(String(b.heure_debut || ""))
    );
  }, [
    horaires,
    isTeacher,
    teacherRecord,
    coursList,
    viewMode,
    selectedClassId,
    selectedTeacherId,
  ]);

  const conflictWarning = useMemo(() => {
    if (!isModalOpen || !form.jour || !form.heure_debut || !form.heure_fin) {
      return "";
    }
    const overlap = horaires.find((h) => {
      if (editingSlotId && Number(h.id) === Number(editingSlotId)) return false;
      if (String(h.jour || "").toLowerCase() !== String(form.jour).toLowerCase()) {
        return false;
      }
      const sameTeacher =
        form.enseignant_id &&
        String(h.enseignant_id) === String(form.enseignant_id);
      const sameClass =
        form.classe_id && String(h.classe_id) === String(form.classe_id);
      if (!sameTeacher && !sameClass) return false;
      return form.heure_debut < h.heure_fin && form.heure_fin > h.heure_debut;
    });
    if (!overlap) return "";
    const cls = classes.find((c) => Number(c.id) === Number(overlap.classe_id));
    const t = enseignants.find((e) => Number(e.id) === Number(overlap.enseignant_id));
    if (
      form.enseignant_id &&
      String(overlap.enseignant_id) === String(form.enseignant_id)
    ) {
      return `Attention : ${t ? `${t.nom} ${t.prenom || ""}` : "Cet enseignant"} est déjà programmé en ${
        cls?.nom || "une autre classe"
      } de ${overlap.heure_debut} à ${overlap.heure_fin}.`;
    }
    return `Attention : la classe ${cls?.nom || ""} a déjà un cours programmé de ${
      overlap.heure_debut
    } à ${overlap.heure_fin}.`;
  }, [isModalOpen, form, horaires, editingSlotId, classes, enseignants]);

  const handleOpenCreate = (defaultDay = "Lundi") => {
    const defaultClass =
      selectedClassId !== "all"
        ? classes.find((c) => String(c.id) === String(selectedClassId))
        : classes[0];
    const defaultTeacherId =
      viewMode === "teacher" && selectedTeacherId !== "all"
        ? selectedTeacherId
        : "";
    setEditingSlotId(null);
    setForm({
      ...EMPTY_SLOT,
      jour: defaultDay,
      classe_id: defaultClass ? String(defaultClass.id) : "",
      salle_id: defaultClass?.salle_id ? String(defaultClass.salle_id) : "",
      enseignant_id: defaultTeacherId,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingSlotId(item.id);
    setForm({
      classe_id: item.classe_id ? String(item.classe_id) : "",
      cours_id: item.cours_id ? String(item.cours_id) : "",
      enseignant_id: item.enseignant_id ? String(item.enseignant_id) : "",
      salle_id: item.salle_id ? String(item.salle_id) : "",
      jour: item.jour || "Lundi",
      heure_debut: item.heure_debut || "07:30",
      heure_fin: item.heure_fin || "08:20",
    });
    setIsModalOpen(true);
  };

  const handleClassChangeInForm = (classeIdStr) => {
    const cls = classes.find((c) => String(c.id) === String(classeIdStr));
    setForm((prev) => ({
      ...prev,
      classe_id: classeIdStr,
      salle_id: cls?.salle_id ? String(cls.salle_id) : prev.salle_id,
    }));
  };

  const handleCourseChangeInForm = (coursIdStr) => {
    const course = coursList.find((c) => String(c.id) === String(coursIdStr));
    setForm((prev) => ({
      ...prev,
      cours_id: coursIdStr,
      enseignant_id: course?.enseignant_id
        ? String(course.enseignant_id)
        : prev.enseignant_id,
      classe_id:
        !prev.classe_id && course?.classe_id
          ? String(course.classe_id)
          : prev.classe_id,
    }));
  };

  const handleSaveSlot = async (e) => {
    e.preventDefault();
    if (!form.classe_id || !form.cours_id || !form.enseignant_id) {
      showToast(
        "Veuillez sélectionner la classe, le cours et l'enseignant.",
        "error"
      );
      return;
    }
    if (form.heure_debut >= form.heure_fin) {
      showToast("L'heure de fin doit être postérieure à l'heure de début.", "error");
      return;
    }

    const payload = {
      classe_id: Number(form.classe_id),
      cours_id: Number(form.cours_id),
      enseignant_id: Number(form.enseignant_id),
      salle_id: form.salle_id ? Number(form.salle_id) : null,
      jour: form.jour,
      heure_debut: form.heure_debut,
      heure_fin: form.heure_fin,
    };

    const res = editingSlotId
      ? await updateHoraire(editingSlotId, payload)
      : await addHoraire(payload);

    if (res) {
      setIsModalOpen(false);
      setEditingSlotId(null);
      setForm(EMPTY_SLOT);
    }
  };

  const handleConfirmDelete = async () => {
    if (!slotToDelete) return;
    await deleteHoraire(slotToDelete.id);
    setSlotToDelete(null);
  };

  const classOptionsForModal = useMemo(() => {
    return [...classes]
      .sort((a, b) => Number(a.cycle_id || 99) - Number(b.cycle_id || 99))
      .map((c) => {
        const info = resolveClassSectionInfo(c.id, classes, niveaux, cycles, options);
        return {
          value: String(c.id),
          label: `${c.nom} — ${info.sectionLabel}`,
        };
      });
  }, [classes, niveaux, cycles, options]);

  const coursesForModal = useMemo(() => {
    const sorted = [...coursList].sort((a, b) => {
      const aMatch = form.classe_id && String(a.classe_id) === String(form.classe_id) ? 0 : 1;
      const bMatch = form.classe_id && String(b.classe_id) === String(form.classe_id) ? 0 : 1;
      return aMatch - bMatch;
    });
    return sorted.map((c) => {
      const cl = classes.find((x) => Number(x.id) === Number(c.classe_id));
      return {
        value: String(c.id),
        label: cl ? `${c.nom} (${cl.nom})` : `${c.nom} (Tronc commun)`,
      };
    });
  }, [coursList, classes, form.classe_id]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={isTeacher ? "Mon emploi du temps" : "Emploi du temps hebdomadaire"}
        subtitle={
          isTeacher
            ? "Vos heures de prestation, matières et classes programmées sur la semaine."
            : "Programmez les enseignants dans chaque classe (Maternelle, Primaire, Éducation de base, Humanités)."
        }
        action={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {!isTeacher && (
              <>
                <Select
                  aria-label="Mode d'affichage"
                  value={viewMode}
                  onChange={(e) => setViewMode(e.target.value)}
                  options={[
                    { value: "class", label: "Filtrer par classe" },
                    { value: "teacher", label: "Filtrer par enseignant" },
                  ]}
                  containerClassName="w-full sm:w-44"
                />

                {viewMode === "teacher" ? (
                  <Select
                    aria-label="Sélectionner un enseignant"
                    value={selectedTeacherId}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    options={[
                      { value: "all", label: "Tous les enseignants" },
                      ...enseignants.map((t) => ({
                        value: String(t.id),
                        label: `${t.nom} ${t.prenom || ""}`.trim(),
                      })),
                    ]}
                    containerClassName="w-full sm:w-56"
                  />
                ) : (
                  <Select
                    aria-label="Sélectionner une classe"
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    options={[
                      { value: "all", label: "Toutes les classes" },
                      ...classes.map((c) => ({
                        value: String(c.id),
                        label: c.nom,
                      })),
                    ]}
                    containerClassName="w-full sm:w-56"
                  />
                )}
              </>
            )}

            {isTeacher && displayedClasses.length > 0 && (
              <Select
                aria-label="Filtrer par classe"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                options={[
                  { value: "all", label: "Toutes mes classes" },
                  ...displayedClasses.map((c) => ({
                    value: String(c.id),
                    label: c.nom,
                  })),
                ]}
                containerClassName="w-full sm:w-56"
              />
            )}

            {canManage && (
              <Button
                variant="primary"
                icon={Plus}
                onClick={() => handleOpenCreate("Lundi")}
              >
                Programmer un cours
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        {DAYS.map((day) => {
          const dayItems = filteredHoraires.filter(
            (h) => (h.jour || "").toLowerCase() === day.toLowerCase()
          );

          return (
            <div key={day} className="md:col-span-6 lg:col-span-4">
              <Card className="h-full flex flex-col">
                <CardHeader
                  title={day}
                  action={
                    <div className="flex items-center gap-1.5">
                      <Badge variant={dayItems.length > 0 ? "info" : "neutral"}>
                        {dayItems.length} cours
                      </Badge>
                      {canManage && (
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Plus}
                          iconOnly
                          aria-label={`Programmer un cours le ${day}`}
                          onClick={() => handleOpenCreate(day)}
                        />
                      )}
                    </div>
                  }
                  className="pb-3 border-b border-[var(--border-hairline)]"
                />

                {dayItems.length === 0 ? (
                  <div className="py-8 text-center text-[13px] text-[var(--text-muted)]">
                    Aucun cours programmé
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    {dayItems.map((item) => {
                      const course = coursList.find(
                        (c) => Number(c.id) === Number(item.cours_id)
                      );
                      const teacher = enseignants.find(
                        (t) => Number(t.id) === Number(item.enseignant_id)
                      );
                      const room = salles.find(
                        (s) => Number(s.id) === Number(item.salle_id)
                      );
                      const cls = classes.find(
                        (c) => Number(c.id) === Number(item.classe_id)
                      );
                      const classInfo = resolveClassSectionInfo(
                        item.classe_id,
                        classes,
                        niveaux,
                        cycles,
                        options
                      );

                      return (
                        <div
                          key={item.id}
                          className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] font-mono font-medium text-[var(--brand-text)] tabular-nums inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              {item.heure_debut} – {item.heure_fin}
                            </span>
                            <div className="flex items-center gap-1">
                              {room && (
                                <Badge variant="neutral">{room.code || room.nom}</Badge>
                              )}
                              {canManage && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(item)}
                                    title="Modifier ce créneau"
                                    aria-label="Modifier ce créneau"
                                    className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setSlotToDelete(item)}
                                    title="Supprimer ce créneau"
                                    aria-label="Supprimer ce créneau"
                                    className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="text-[14px] font-medium text-[var(--text-primary)] flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4 text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {course ? course.nom : "Matière"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 flex-wrap text-[12px] text-[var(--text-muted)]">
                            <span className="inline-flex items-center gap-1.5">
                              <GraduationCap
                                className="w-4 h-4 shrink-0"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              <span>
                                {teacher
                                  ? `${teacher.nom} ${teacher.prenom || ""}`.trim()
                                  : "Enseignant"}
                              </span>
                            </span>

                            {cls && (
                              <Badge variant="info">
                                {cls.nom}
                                {classInfo.cycle?.code ? ` · ${classInfo.cycle.code}` : ""}
                              </Badge>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Schedule Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSlotId ? "Modifier le créneau horaire" : "Programmer un cours"}
        subtitle="Attribuez un enseignant, une classe et une matière sur un créneau horaire."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button
              type="submit"
              form="horaire-form"
              variant="primary"
              loading={isSaving}
              disabled={isSaving}
            >
              {editingSlotId ? "Mettre à jour" : "Enregistrer le créneau"}
            </Button>
          </>
        }
      >
        <form id="horaire-form" onSubmit={handleSaveSlot} className="space-y-4">
          <RequiredFieldsNotice />

          {conflictWarning && (
            <div className="p-3 rounded-[6px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] text-[13px] text-[var(--status-warning-text)] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{conflictWarning}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Jour"
              required
              value={form.jour}
              onChange={(e) => setForm({ ...form, jour: e.target.value })}
              options={DAYS.map((d) => ({ value: d, label: d }))}
            />
            <Input
              label="Heure de début"
              type="time"
              required
              value={form.heure_debut}
              onChange={(e) => setForm({ ...form, heure_debut: e.target.value })}
            />
            <Input
              label="Heure de fin"
              type="time"
              required
              value={form.heure_fin}
              onChange={(e) => setForm({ ...form, heure_fin: e.target.value })}
            />
          </div>

          <Select
            label="Classe"
            required
            value={form.classe_id}
            onChange={(e) => handleClassChangeInForm(e.target.value)}
            options={[
              { value: "", label: "Sélectionner une classe..." },
              ...classOptionsForModal,
            ]}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Cours / Matière"
              required
              value={form.cours_id}
              onChange={(e) => handleCourseChangeInForm(e.target.value)}
              options={[
                { value: "", label: "Sélectionner un cours..." },
                ...coursesForModal,
              ]}
            />
            <Select
              label="Enseignant intervenant"
              required
              value={form.enseignant_id}
              onChange={(e) => setForm({ ...form, enseignant_id: e.target.value })}
              options={[
                { value: "", label: "Sélectionner un enseignant..." },
                ...enseignants.map((t) => ({
                  value: String(t.id),
                  label: `${t.nom} ${t.prenom || ""}`.trim(),
                })),
              ]}
            />
          </div>

          <Select
            label="Salle physique (optionnel)"
            value={form.salle_id}
            onChange={(e) => setForm({ ...form, salle_id: e.target.value })}
            options={[
              { value: "", label: "Salle par défaut de la classe" },
              ...salles.map((s) => ({
                value: String(s.id),
                label: `${s.nom}${s.code ? ` (${s.code})` : ""}`,
              })),
            ]}
          />
        </form>
      </Modal>

      <ConfirmDeleteModal
        isOpen={Boolean(slotToDelete)}
        onClose={() => setSlotToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isSaving}
        title="Supprimer le créneau"
        objectName={
          slotToDelete
            ? `${slotToDelete.jour} (${slotToDelete.heure_debut} – ${slotToDelete.heure_fin})`
            : ""
        }
        description="Ce créneau sera retiré de l'emploi du temps hebdomadaire."
      />
    </div>
  );
}
