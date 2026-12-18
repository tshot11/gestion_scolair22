import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { Plus, ExternalLink, Pencil, Trash2, Sparkles, BookOpen } from "lucide-react";
import {
  PageHeader,
  Table,
  Button,
  Badge,
  Modal,
  ConfirmDeleteModal,
  Input,
  Select,
  RequiredFieldsNotice,
} from "../ui";
import { findTeacherForUser, resolveClassSectionInfo } from "../../utils/teacherMatch";

const EMPTY_COURSE = {
  nom: "",
  code: "",
  classe_id: "",
  cycle_id: "",
  enseignant_id: "",
  coefficient: 1,
  volume_horaire: 2,
  description: "",
  syllabus_url: "",
};

export function CoursesView() {
  const {
    data,
    currentUser,
    isSaving,
    addCourse,
    updateCourse,
    deleteCourse,
    showToast,
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [search, setSearch] = useState("");
  const [filterCycle, setFilterCycle] = useState("all");
  const [filterClasse, setFilterClasse] = useState("all");
  const [form, setForm] = useState(EMPTY_COURSE);

  const classes = data?.classes || [];
  const niveaux = data?.niveaux || [];
  const cycles = data?.cycles || [];
  const options = data?.options || [];
  const enseignants = data?.enseignants || [];

  const roleUpper = String(currentUser?.role || "").toUpperCase();
  const canManage =
    roleUpper === "ADMIN" ||
    roleUpper === "DIRECTEUR" ||
    roleUpper === "PREFET" ||
    roleUpper === "SECRETAIRE" ||
    currentUser?.role_id === "admin";

  const isTeacher = roleUpper === "ENSEIGNANT";

  const sortedClasses = useMemo(() => {
    return [...classes].sort((a, b) => {
      const ca = Number(a.cycle_id || 99);
      const cb = Number(b.cycle_id || 99);
      if (ca !== cb) return ca - cb;
      return String(a.nom || "").localeCompare(String(b.nom || ""));
    });
  }, [classes]);

  const selectedClassSection = useMemo(
    () => resolveClassSectionInfo(form.classe_id, classes, niveaux, cycles, options),
    [form.classe_id, classes, niveaux, cycles, options]
  );

  const displayedCours = useMemo(() => {
    let list = data?.cours || [];

    if (isTeacher) {
      const teacherRecord = findTeacherForUser(enseignants, currentUser);
      if (teacherRecord) {
        list = list.filter((c) => Number(c.enseignant_id) === Number(teacherRecord.id));
      } else {
        list = [];
      }
    }

    return list.filter((course) => {
      const q = search.trim().toLowerCase();
      const teacher = enseignants.find((t) => Number(t.id) === Number(course.enseignant_id));
      const classInfo = resolveClassSectionInfo(
        course.classe_id,
        classes,
        niveaux,
        cycles,
        options
      );
      const courseCycleId = course.cycle_id || classInfo.cycle_id;
      const sectionText = course.section || classInfo.sectionLabel || "";

      const matchSearch =
        !q ||
        `${course.nom || ""} ${course.code || ""} ${course.description || ""} ${
          classInfo.cls?.nom || ""
        } ${sectionText} ${teacher ? `${teacher.nom} ${teacher.prenom}` : ""}`
          .toLowerCase()
          .includes(q);

      const matchCycle =
        filterCycle === "all" || String(courseCycleId || "") === String(filterCycle);

      const matchClasse =
        filterClasse === "all" || String(course.classe_id || "") === String(filterClasse);

      return matchSearch && matchCycle && matchClasse;
    });
  }, [
    data?.cours,
    enseignants,
    classes,
    niveaux,
    cycles,
    options,
    currentUser,
    isTeacher,
    search,
    filterCycle,
    filterClasse,
  ]);

  const handleOpenCreate = () => {
    setEditingCourseId(null);
    setForm(EMPTY_COURSE);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (course) => {
    const classInfo = resolveClassSectionInfo(
      course.classe_id,
      classes,
      niveaux,
      cycles,
      options
    );
    setEditingCourseId(course.id);
    setForm({
      nom: course.nom || "",
      code: course.code || "",
      classe_id: course.classe_id ? String(course.classe_id) : "",
      cycle_id: course.cycle_id
        ? String(course.cycle_id)
        : classInfo.cycle_id
        ? String(classInfo.cycle_id)
        : "",
      enseignant_id: course.enseignant_id ? String(course.enseignant_id) : "",
      coefficient: course.coefficient || 1,
      volume_horaire: course.volume_horaire || 2,
      description: course.description || "",
      syllabus_url: course.syllabus_url || "",
    });
    setIsModalOpen(true);
  };

  const handleSelectClassInForm = (classeIdStr) => {
    if (!classeIdStr) {
      setForm((prev) => ({ ...prev, classe_id: "" }));
      return;
    }
    const info = resolveClassSectionInfo(classeIdStr, classes, niveaux, cycles, options);
    setForm((prev) => ({
      ...prev,
      classe_id: classeIdStr,
      cycle_id: info.cycle_id ? String(info.cycle_id) : prev.cycle_id,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nom.trim()) {
      showToast("Veuillez saisir le nom du cours.", "error");
      return;
    }

    const classInfo = resolveClassSectionInfo(
      form.classe_id,
      classes,
      niveaux,
      cycles,
      options
    );
    const chosenCycle =
      cycles.find((cy) => String(cy.id) === String(form.cycle_id)) || classInfo.cycle;

    const payload = {
      nom: form.nom.trim(),
      code: form.code.trim() || undefined,
      classe_id: form.classe_id ? Number(form.classe_id) : null,
      cycle_id: classInfo.cycle_id
        ? Number(classInfo.cycle_id)
        : form.cycle_id
        ? Number(form.cycle_id)
        : null,
      niveau_id: classInfo.niveau_id || null,
      option_id: classInfo.option_id || null,
      section:
        classInfo.sectionLabel ||
        chosenCycle?.nom ||
        "Tronc commun",
      enseignant_id: form.enseignant_id ? Number(form.enseignant_id) : null,
      coefficient: Number(form.coefficient) || 1,
      volume_horaire: Number(form.volume_horaire) || 1,
      description: form.description.trim(),
      syllabus_url: form.syllabus_url.trim(),
    };

    const result = editingCourseId
      ? await updateCourse(editingCourseId, payload)
      : await addCourse(payload);

    if (result) {
      setIsModalOpen(false);
      setEditingCourseId(null);
      setForm(EMPTY_COURSE);
    }
  };

  const handleConfirmDelete = async () => {
    if (!courseToDelete) return;
    await deleteCourse(courseToDelete.id);
    setCourseToDelete(null);
  };

  const columns = [
    {
      key: "code",
      label: "Code",
      sortable: true,
      render: (c) => (
        <span className="font-mono text-[13px] font-medium text-[var(--text-secondary)] tabular-nums">
          {c.code || `CRS-${String(c.id).padStart(3, "0")}`}
        </span>
      ),
    },
    {
      key: "nom",
      label: "Matière",
      sortable: true,
      render: (c) => (
        <div className="min-w-0 max-w-md">
          <div className="font-medium text-[var(--text-primary)] truncate">{c.nom}</div>
          {c.description && (
            <div className="text-[12px] text-[var(--text-muted)] truncate">{c.description}</div>
          )}
        </div>
      ),
    },
    {
      key: "classe_id",
      label: "Classe",
      render: (c) => {
        const cls = classes.find((cl) => Number(cl.id) === Number(c.classe_id));
        return (
          <span className="text-[13px] font-medium text-[var(--text-primary)]">
            {cls ? cls.nom : "Tronc commun"}
          </span>
        );
      },
    },
    {
      key: "section",
      label: "Section / Catégorie",
      render: (c) => {
        const classInfo = resolveClassSectionInfo(
          c.classe_id,
          classes,
          niveaux,
          cycles,
          options
        );
        const cycle = cycles.find(
          (cy) => Number(cy.id) === Number(c.cycle_id || classInfo.cycle_id)
        );
        const label = c.section || cycle?.nom || classInfo.sectionLabel || "Générale";
        return <Badge variant="neutral">{label}</Badge>;
      },
    },
    {
      key: "enseignant_id",
      label: "Enseignant",
      render: (c) => {
        const teacher = enseignants.find((t) => Number(t.id) === Number(c.enseignant_id));
        return (
          <span className="text-[var(--text-secondary)]">
            {teacher ? `${teacher.nom} ${teacher.prenom || ""}`.trim() : "Non assigné"}
          </span>
        );
      },
    },
    {
      key: "coefficient",
      label: "Coeff.",
      align: "right",
      sortable: true,
      render: (c) => <Badge variant="info">{c.coefficient || 1}</Badge>,
    },
    {
      key: "volume_horaire",
      label: "Vol. horaire",
      align: "right",
      sortable: true,
      render: (c) => (
        <span className="tabular-nums text-[var(--text-secondary)]">
          {c.volume_horaire ? `${c.volume_horaire} h/sem` : "—"}
        </span>
      ),
    },
  ];

  const activeChips = [];
  if (filterCycle !== "all") {
    const cy = cycles.find((x) => String(x.id) === String(filterCycle));
    activeChips.push({
      key: "cycle",
      label: `Section : ${cy?.nom || filterCycle}`,
      onRemove: () => setFilterCycle("all"),
    });
  }
  if (filterClasse !== "all") {
    const cl = classes.find((x) => String(x.id) === String(filterClasse));
    activeChips.push({
      key: "classe",
      label: `Classe : ${cl?.nom || filterClasse}`,
      onRemove: () => setFilterClasse("all"),
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isTeacher ? "Mes cours attribués" : "Programme des cours et matières"}
        subtitle={
          isTeacher
            ? "Matières, classes et sections qui vous sont assignées."
            : "Assignez chaque cours à une classe et à sa section pédagogique automatiquement."
        }
        action={
          canManage && (
            <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
              Ajouter un cours
            </Button>
          )
        }
      />

      <Table
        data={displayedCours}
        columns={columns}
        searchValue={search}
        onSearchChange={(e) => setSearch(e.target.value)}
        searchPlaceholder="Rechercher un cours, classe, section ou enseignant..."
        filters={[
          {
            key: "cycle",
            label: "Section / Catégorie",
            value: filterCycle,
            onChange: setFilterCycle,
            options: [
              { value: "all", label: "Toutes les sections" },
              ...cycles.map((cy) => ({ value: String(cy.id), label: cy.nom })),
            ],
          },
          {
            key: "classe",
            label: "Classe",
            value: filterClasse,
            onChange: setFilterClasse,
            options: [
              { value: "all", label: "Toutes les classes" },
              ...sortedClasses.map((cl) => ({ value: String(cl.id), label: cl.nom })),
            ],
          },
        ]}
        activeFilterChips={activeChips}
        onResetFilters={() => {
          setSearch("");
          setFilterCycle("all");
          setFilterClasse("all");
        }}
        emptyTitle="Aucun cours disponible"
        emptyDescription={
          search || filterCycle !== "all" || filterClasse !== "all"
            ? "Aucun cours ne correspond aux critères sélectionnés."
            : isTeacher
            ? "Aucun cours ne vous est encore attribué par la direction."
            : "Aucun cours n'est encore configuré dans le programme."
        }
        emptyAction={
          canManage &&
          !search && (
            <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
              Ajouter un cours
            </Button>
          )
        }
        rowActions={(course) => {
          const actions = [];
          if (course.syllabus_url) {
            actions.push({
              key: "syllabus",
              label: "Ouvrir le syllabus",
              icon: ExternalLink,
              onClick: () => window.open(course.syllabus_url, "_blank", "noopener"),
            });
          }
          if (canManage) {
            actions.push(
              {
                key: "edit",
                label: "Modifier ce cours",
                icon: Pencil,
                onClick: () => handleOpenEdit(course),
              },
              {
                key: "delete",
                label: "Supprimer ce cours",
                icon: Trash2,
                destructive: true,
                onClick: () => setCourseToDelete(course),
              }
            );
          }
          return actions;
        }}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCourseId ? "Modifier le cours" : "Ajouter un cours"}
        subtitle="Sélectionnez la classe ; la section pédagogique est attribuée automatiquement."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button
              type="submit"
              form="course-form"
              variant="primary"
              loading={isSaving}
              disabled={isSaving}
            >
              {editingCourseId ? "Enregistrer les modifications" : "Créer le cours"}
            </Button>
          </>
        }
      >
        <form id="course-form" onSubmit={handleSubmit} className="space-y-4">
          <RequiredFieldsNotice />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Nom du cours"
              required
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
              placeholder="Ex : Mathématiques, Français..."
              containerClassName="sm:col-span-2"
            />
            <Input
              label="Code (optionnel)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="Ex : MATH-7"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Classe disponible"
              value={form.classe_id}
              onChange={(e) => handleSelectClassInForm(e.target.value)}
              options={[
                { value: "", label: "Tronc commun (choisir section manuellement)" },
                ...sortedClasses.map((c) => {
                  const info = resolveClassSectionInfo(
                    c.id,
                    classes,
                    niveaux,
                    cycles,
                    options
                  );
                  return {
                    value: String(c.id),
                    label: `${c.nom} (${info.sectionLabel})`,
                  };
                }),
              ]}
            />

            <Select
              label="Catégorie / Section"
              value={
                selectedClassSection.cycle_id
                  ? String(selectedClassSection.cycle_id)
                  : form.cycle_id
              }
              disabled={Boolean(form.classe_id && selectedClassSection.cycle_id)}
              onChange={(e) => setForm({ ...form, cycle_id: e.target.value })}
              options={[
                { value: "", label: "Sélectionner une section..." },
                ...cycles.map((cy) => ({ value: String(cy.id), label: cy.nom })),
              ]}
            />
          </div>

          {form.classe_id ? (
            <div className="p-3 rounded-[6px] bg-[var(--brand-tint)] border border-[var(--brand-border)] flex items-center gap-2.5 text-[13px] text-[var(--text-primary)]">
              <Sparkles className="w-[18px] h-[18px] text-[var(--brand-text)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <div>
                Section attribuée automatiquement :{" "}
                <strong className="font-semibold text-[var(--brand-text)]">
                  {selectedClassSection.sectionLabel}
                </strong>
                {selectedClassSection.niveau?.nom && (
                  <span className="text-[var(--text-muted)]">
                    {" "}
                    · {selectedClassSection.niveau.nom}
                  </span>
                )}
              </div>
            </div>
          ) : classes.length === 0 ? (
            <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
              <BookOpen className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>
                Aucune classe créée pour le moment. Créez vos classes dans « Classes et salles » pour les lier directement ici.
              </span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Pondération / Coeff."
              type="number"
              min="1"
              required
              value={form.coefficient}
              onChange={(e) =>
                setForm({ ...form, coefficient: Number(e.target.value) })
              }
            />
            <Input
              label="Heures / semaine"
              type="number"
              min="1"
              required
              value={form.volume_horaire}
              onChange={(e) =>
                setForm({ ...form, volume_horaire: Number(e.target.value) })
              }
            />
            <Select
              label="Enseignant responsable"
              value={form.enseignant_id}
              onChange={(e) => setForm({ ...form, enseignant_id: e.target.value })}
              options={[
                { value: "", label: "Non attribué" },
                ...enseignants.map((t) => ({
                  value: String(t.id),
                  label: `${t.nom} ${t.prenom || ""}`.trim(),
                })),
              ]}
            />
          </div>

          <Input
            label="Description (optionnel)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Ex : Programme officiel EPSP 7ème année de base"
          />

          <Input
            label="Lien syllabus (optionnel)"
            type="url"
            value={form.syllabus_url}
            onChange={(e) => setForm({ ...form, syllabus_url: e.target.value })}
            placeholder="https://..."
          />
        </form>
      </Modal>

      <ConfirmDeleteModal
        isOpen={Boolean(courseToDelete)}
        onClose={() => setCourseToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isSaving}
        title="Supprimer le cours"
        objectName={courseToDelete?.nom || ""}
        description="Ce cours sera retiré du programme scolaire."
      />
    </div>
  );
}
