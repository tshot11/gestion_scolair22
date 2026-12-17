import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { Plus, ExternalLink } from "lucide-react";
import {
  PageHeader,
  Table,
  Button,
  Badge,
  Modal,
  Input,
  Select,
  RequiredFieldsNotice,
} from "../ui";

export function CoursesView() {
  const { data, setData, currentUser, showToast } = useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filterOption, setFilterOption] = useState("all");
  const [newCourse, setNewCourse] = useState({
    nom: "",
    classe_id: "",
    enseignant_id: "",
    coefficient: 1,
    volume_horaire: 1,
    syllabus_url: "",
  });

  const canAdd =
    currentUser?.role === "ADMIN" ||
    currentUser?.role === "PREFET" ||
    currentUser?.role === "SECRETAIRE" ||
    currentUser?.role_id === "admin";

  const displayedCours = useMemo(() => {
    let list = data?.cours || [];
    if (currentUser?.role === "ENSEIGNANT") {
      const teacherRecord = (data?.enseignants || []).find(
        (t) => t.email === currentUser.email
      );
      if (teacherRecord) {
        list = list.filter((c) => c.enseignant_id === teacherRecord.id);
      } else {
        list = [];
      }
    }

    return list.filter((course) => {
      const q = search.trim().toLowerCase();
      const teacher = (data?.enseignants || []).find((t) => t.id === course.enseignant_id);
      const matchSearch =
        !q ||
        `${course.nom || ""} ${course.code || ""} ${course.description || ""} ${
          teacher ? `${teacher.nom} ${teacher.prenom}` : ""
        }`
          .toLowerCase()
          .includes(q);
      const matchOption =
        filterOption === "all" || String(course.option_id) === String(filterOption);
      return matchSearch && matchOption;
    });
  }, [data?.cours, data?.enseignants, currentUser, search, filterOption]);

  const handleAddCourse = (e) => {
    e.preventDefault();
    if (!newCourse.nom.trim()) return;
    setData((prev) => ({
      ...prev,
      cours: [
        ...(prev.cours || []),
        {
          id: Math.max(...(prev.cours || []).map((c) => c.id), 0) + 1,
          ...newCourse,
          classe_id: newCourse.classe_id ? Number(newCourse.classe_id) : null,
          enseignant_id: newCourse.enseignant_id ? Number(newCourse.enseignant_id) : null,
        },
      ],
    }));
    showToast("Cours ajouté avec succès", "success");
    setIsAddModalOpen(false);
    setNewCourse({
      nom: "",
      classe_id: "",
      enseignant_id: "",
      coefficient: 1,
      volume_horaire: 1,
      syllabus_url: "",
    });
  };

  const columns = [
    {
      key: "code",
      label: "Code",
      sortable: true,
      render: (c) => (
        <span className="font-mono text-[13px] font-medium text-[var(--text-secondary)] tabular-nums">
          {c.code || `CRS-${c.id}`}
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
      key: "enseignant_id",
      label: "Enseignant",
      render: (c) => {
        const teacher = (data?.enseignants || []).find((t) => t.id === c.enseignant_id);
        return (
          <span className="text-[var(--text-secondary)]">
            {teacher ? `${teacher.nom} ${teacher.prenom}` : "Non assigné"}
          </span>
        );
      },
    },
    {
      key: "option_id",
      label: "Option / Classe",
      render: (c) => {
        const option = (data?.options || []).find((o) => o.id === c.option_id);
        const cls = (data?.classes || []).find((cl) => cl.id === c.classe_id);
        return (
          <span className="text-[13px] text-[var(--text-muted)]">
            {option ? option.nom : cls ? cls.nom : "Tronc commun"}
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
  if (filterOption !== "all") {
    const opt = (data?.options || []).find((o) => String(o.id) === String(filterOption));
    activeChips.push({
      key: "option",
      label: `Option : ${opt?.nom || filterOption}`,
      onRemove: () => setFilterOption("all"),
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Programme des cours et matières"
        subtitle="Syllabus officiels, pondérations et coefficients de délibération."
        action={
          canAdd && (
            <Button variant="primary" icon={Plus} onClick={() => setIsAddModalOpen(true)}>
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
        searchPlaceholder="Rechercher un cours, code ou enseignant..."
        filters={[
          {
            key: "option",
            label: "Option",
            value: filterOption,
            onChange: setFilterOption,
            options: [
              { value: "all", label: "Toutes les options" },
              ...(data?.options || []).map((o) => ({ value: String(o.id), label: o.nom })),
            ],
          },
        ]}
        activeFilterChips={activeChips}
        onResetFilters={() => {
          setSearch("");
          setFilterOption("all");
        }}
        emptyTitle="Aucun cours disponible"
        emptyDescription={
          search || filterOption !== "all"
            ? "Aucun cours ne correspond aux critères sélectionnés."
            : "Aucun cours n'est encore configuré dans le programme."
        }
        emptyAction={
          canAdd &&
          !search && (
            <Button variant="primary" icon={Plus} onClick={() => setIsAddModalOpen(true)}>
              Ajouter un cours
            </Button>
          )
        }
        rowActions={(course) =>
          course.syllabus_url
            ? [
                {
                  key: "syllabus",
                  label: "Ouvrir le syllabus",
                  icon: ExternalLink,
                  onClick: () => window.open(course.syllabus_url, "_blank", "noopener"),
                },
              ]
            : []
        }
      />

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Ajouter un cours"
        subtitle="Définissez la pondération et l'enseignant responsable."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" form="course-create-form" variant="primary">
              Créer le cours
            </Button>
          </>
        }
      >
        <form id="course-create-form" onSubmit={handleAddCourse} className="space-y-4">
          <RequiredFieldsNotice />

          <Input
            label="Nom du cours"
            required
            value={newCourse.nom}
            onChange={(e) => setNewCourse({ ...newCourse, nom: e.target.value })}
            placeholder="Ex : Mathématiques, Histoire..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Pondération / Coefficient"
              type="number"
              min="1"
              required
              value={newCourse.coefficient}
              onChange={(e) =>
                setNewCourse({ ...newCourse, coefficient: Number(e.target.value) })
              }
            />
            <Input
              label="Heures (volume horaire)"
              type="number"
              min="1"
              required
              value={newCourse.volume_horaire}
              onChange={(e) =>
                setNewCourse({ ...newCourse, volume_horaire: Number(e.target.value) })
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Classe"
              value={newCourse.classe_id}
              onChange={(e) => setNewCourse({ ...newCourse, classe_id: e.target.value })}
              options={[
                { value: "", label: "Tronc commun (toutes classes)" },
                ...(data?.classes || []).map((c) => ({ value: String(c.id), label: c.nom })),
              ]}
            />
            <Select
              label="Enseignant"
              value={newCourse.enseignant_id}
              onChange={(e) => setNewCourse({ ...newCourse, enseignant_id: e.target.value })}
              options={[
                { value: "", label: "Non attribué" },
                ...(data?.enseignants || []).map((t) => ({
                  value: String(t.id),
                  label: `${t.nom} ${t.prenom}`,
                })),
              ]}
            />
          </div>

          <Input
            label="Lien syllabus (optionnel)"
            type="url"
            value={newCourse.syllabus_url}
            onChange={(e) => setNewCourse({ ...newCourse, syllabus_url: e.target.value })}
            placeholder="https://..."
          />
        </form>
      </Modal>
    </div>
  );
}
