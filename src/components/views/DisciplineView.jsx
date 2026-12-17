import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { Plus, CheckCircle2 } from "lucide-react";
import {
  PageHeader,
  Table,
  Button,
  Badge,
  Modal,
  Input,
  Select,
  Textarea,
  RequiredFieldsNotice,
} from "../ui";
import { formatDateFR } from "../../utils/format";

const SANCTION_LABELS = {
  avertissement: "Avertissement",
  blâme: "Blâme officiel",
  retenue: "Retenue",
  exclusion_temporaire: "Exclusion temporaire",
  exclusion_definitive: "Exclusion définitive",
};

export function DisciplineView() {
  const { data, addIncident, closeIncident, currentUser } = useApp();

  const isParent =
    currentUser?.role_id === "parent" ||
    currentUser?.role_id === "TUTEUR" ||
    currentUser?.role === "TUTEUR" ||
    currentUser?.role === "PARENT";

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    eleve_id: (data?.eleves || [])[0]?.id || 1,
    type: "avertissement",
    description: "",
    sanction: "",
    rapporte_par: "Préfet des Études",
  });

  const incidentsToDisplay = useMemo(() => {
    let list = data?.incidents || [];
    if (isParent) {
      const parentChildrenIds = (data?.eleves || [])
        .filter((e) => e.email_tuteur === currentUser.email || e.id === currentUser.eleve_id)
        .map((e) => e.id);
      list = list.filter((inc) => parentChildrenIds.includes(inc.eleve_id));
    }

    return list.filter((inc) => {
      const eleve = (data?.eleves || []).find((e) => e.id === inc.eleve_id);
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        `${eleve?.nom || ""} ${eleve?.prenom || ""} ${inc.description || ""} ${
          inc.sanction || ""
        }`
          .toLowerCase()
          .includes(q);
      const isClosed = Boolean(inc.date_cloture);
      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "closed" && isClosed) ||
        (statusFilter === "open" && !isClosed);
      return matchSearch && matchStatus;
    });
  }, [data?.incidents, data?.eleves, isParent, currentUser, search, statusFilter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.description.trim()) return;
    addIncident(form);
    setIsModalOpen(false);
    setForm({
      eleve_id: (data?.eleves || [])[0]?.id || 1,
      type: "avertissement",
      description: "",
      sanction: "",
      rapporte_par: "Préfet des Études",
    });
  };

  const columns = [
    {
      key: "eleve_id",
      label: "Élève",
      render: (inc) => {
        const eleve = (data?.eleves || []).find((e) => e.id === inc.eleve_id);
        const classe = eleve
          ? (data?.classes || []).find((c) => c.id === eleve.classe_id)
          : null;
        return (
          <div>
            <div className="font-medium text-[var(--text-primary)]">
              {eleve ? `${eleve.nom} ${eleve.prenom}` : "Élève"}
            </div>
            <div className="text-[12px] text-[var(--text-muted)]">{classe?.nom || "—"}</div>
          </div>
        );
      },
    },
    {
      key: "date",
      label: "Date",
      sortable: true,
      render: (inc) => (
        <span className="tabular-nums text-[var(--text-secondary)]">
          {formatDateFR(inc.date)}
        </span>
      ),
    },
    {
      key: "type",
      label: "Nature",
      render: (inc) => (
        <Badge
          variant={
            inc.type === "exclusion_definitive" || inc.type === "exclusion_temporaire"
              ? "error"
              : "warning"
          }
        >
          {SANCTION_LABELS[inc.type] || inc.type}
        </Badge>
      ),
    },
    {
      key: "description",
      label: "Faits et sanction",
      render: (inc) => (
        <div className="max-w-sm">
          <div className="text-[13px] text-[var(--text-primary)] truncate">{inc.description}</div>
          {inc.sanction && (
            <div className="text-[12px] text-[var(--text-muted)] truncate">
              Mesure : {inc.sanction}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "rapporte_par",
      label: "Rapporté par",
      render: (inc) => (
        <span className="text-[var(--text-secondary)]">{inc.rapporte_par || "—"}</span>
      ),
    },
    {
      key: "statut",
      label: "Statut",
      render: (inc) =>
        inc.date_cloture ? (
          <Badge variant="success">Régularisé ({formatDateFR(inc.date_cloture)})</Badge>
        ) : (
          <Badge variant="error">Actif</Badge>
        ),
    },
  ];

  const activeChips = [];
  if (statusFilter !== "all") {
    activeChips.push({
      key: "status",
      label: statusFilter === "open" ? "Statut : Actif" : "Statut : Régularisé",
      onRemove: () => setStatusFilter("all"),
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isParent ? "Dossier disciplinaire" : "Discipline et registre des sanctions"}
        subtitle={
          isParent
            ? "Historique de conduite de votre enfant."
            : "Suivi des conduites scolaires, avertissements et décisions du conseil."
        }
        action={
          !isParent && (
            <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
              Consigner un incident
            </Button>
          )
        }
      />

      <Table
        data={incidentsToDisplay}
        columns={columns}
        searchValue={search}
        onSearchChange={(e) => setSearch(e.target.value)}
        searchPlaceholder="Rechercher un élève, un motif ou une sanction..."
        filters={[
          {
            key: "status",
            label: "Statut",
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: "all", label: "Tous les statuts" },
              { value: "open", label: "Dossiers actifs" },
              { value: "closed", label: "Dossiers régularisés" },
            ],
          },
        ]}
        activeFilterChips={activeChips}
        onResetFilters={() => {
          setSearch("");
          setStatusFilter("all");
        }}
        emptyTitle="Aucun dossier disciplinaire"
        emptyDescription="Aucun incident disciplinaire enregistré pour ces critères."
        rowActions={
          !isParent
            ? (inc) =>
                !inc.date_cloture
                  ? [
                      {
                        key: "close",
                        label: "Clôturer le dossier",
                        icon: CheckCircle2,
                        onClick: () => closeIncident(inc.id),
                      },
                    ]
                  : []
            : undefined
        }
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Consigner un incident disciplinaire"
        subtitle="Enregistrez les faits et la mesure prise."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" form="incident-create-form" variant="primary">
              Enregistrer l&apos;incident
            </Button>
          </>
        }
      >
        <form id="incident-create-form" onSubmit={handleSubmit} className="space-y-4">
          <RequiredFieldsNotice />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Élève concerné"
              required
              value={form.eleve_id}
              onChange={(e) => setForm({ ...form, eleve_id: Number(e.target.value) })}
              options={(data?.eleves || []).map((e) => ({
                value: String(e.id),
                label: `${e.nom} ${e.prenom} (${e.matricule})`,
              }))}
            />

            <Select
              label="Type de sanction"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              options={[
                { value: "avertissement", label: "Avertissement verbal / écrit" },
                { value: "blâme", label: "Blâme officiel" },
                { value: "retenue", label: "Retenue / Consigne" },
                { value: "exclusion_temporaire", label: "Exclusion temporaire (1-3 jours)" },
                { value: "exclusion_definitive", label: "Exclusion définitive" },
              ]}
            />
          </div>

          <Textarea
            label="Description des faits"
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Circonstances, lieu, comportement..."
          />

          <Input
            label="Sanction / Mesure réparatrice"
            required
            value={form.sanction}
            onChange={(e) => setForm({ ...form, sanction: e.target.value })}
            placeholder="Ex : Travail d'intérêt général et convocation des parents"
          />
        </form>
      </Modal>
    </div>
  );
}
