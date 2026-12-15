import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { CheckCircle2, XCircle, Clock, Users, FileText } from "lucide-react";
import { PageHeader, Card, CardHeader, Select, Badge, EmptyState, Table } from "../ui";
import { formatDateFR, getInitials } from "../../utils/format";

export function AttendanceView() {
  const { data, currentUser, selectedEleveId, togglePointage, setCurrentView } = useApp();

  const classes = data?.classes || [];
  const eleves = data?.eleves || [];
  const pointages = data?.pointages || [];

  const isParentOrStudent =
    currentUser?.role_id === "parent" ||
    currentUser?.role_id === "TUTEUR" ||
    currentUser?.role === "TUTEUR" ||
    currentUser?.role === "PARENT" ||
    currentUser?.role_id === "eleve" ||
    currentUser?.role === "ELEVE" ||
    currentUser?.role === "Élève";

  const targetEleveId = selectedEleveId || currentUser?.eleve_id;

  const parentChildren = useMemo(
    () =>
      eleves.filter(
        (e) =>
          e.email_tuteur === currentUser?.email ||
          e.id === currentUser?.eleve_id ||
          e.id === targetEleveId
      ),
    [eleves, currentUser?.email, currentUser?.eleve_id, targetEleveId]
  );

  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || 1);
  const [currentChildId, setCurrentChildId] = useState(() =>
    parentChildren.length > 0
      ? parentChildren.find((c) => c.id === targetEleveId)?.id || parentChildren[0].id
      : null
  );

  if (isParentOrStudent) {
    const child = eleves.find((e) => e.id === currentChildId);
    const childPointages = pointages
      .filter((p) => p.eleve_id === currentChildId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    const columns = [
      {
        key: "date",
        label: "Date",
        sortable: true,
        render: (p) => (
          <span className="font-medium text-[#111827] tabular-nums">
            {formatDateFR(p.date)}
          </span>
        ),
      },
      {
        key: "statut",
        label: "Statut",
        render: (p) => (
          <Badge
            variant={
              p.statut === "present"
                ? "success"
                : p.statut === "retard"
                ? "warning"
                : "error"
            }
          >
            {p.statut === "present"
              ? "Présent"
              : p.statut === "retard"
              ? "Retard"
              : "Absent"}
          </Badge>
        ),
      },
      {
        key: "heure_arrivee",
        label: "Heure d'arrivée",
        numeric: true,
        render: (p) => (
          <span className="tabular-nums text-[#374151]">{p.heure_arrivee || "—"}</span>
        ),
      },
      {
        key: "motif",
        label: "Motif",
        render: (p) => <span className="text-[#6B7280]">{p.motif || "—"}</span>,
      },
    ];

    return (
      <div className="space-y-6">
        <PageHeader
          title="Historique des présences"
          subtitle="Consultez le relevé de présences, retards et absences."
          onBack={() =>
            setCurrentView(currentUser?.role_id === "eleve" ? "eleve_portal" : "parents")
          }
          action={
            parentChildren.length > 1 && (
              <Select
                aria-label="Sélectionner un enfant"
                value={currentChildId || ""}
                onChange={(e) => setCurrentChildId(Number(e.target.value))}
                options={parentChildren.map((c) => ({
                  value: String(c.id),
                  label: `${c.nom} ${c.prenom}`,
                }))}
                containerClassName="w-56"
              />
            )
          }
        />

        {!child ? (
          <EmptyState
            icon={FileText}
            title="Aucun élève associé"
            description="Aucun profil élève n'est rattaché à votre compte pour le moment."
          />
        ) : (
          <Card noPadding>
            <div className="px-5 py-4 border-b border-[#E5E7EB]">
              <CardHeader
                title={`Relevé de ${child.nom} ${child.prenom}`}
                subtitle={`${childPointages.length} enregistrement${childPointages.length > 1 ? "s" : ""}`}
                className="mb-0"
              />
            </div>
            <div className="p-4">
              <Table
                data={childPointages}
                columns={columns}
                emptyTitle="Aucune donnée de présence"
                emptyDescription="Aucune donnée de présence enregistrée pour le moment."
              />
            </div>
          </Card>
        )}
      </div>
    );
  }

  // Admin / Teacher Roll Call View
  const classStudents = eleves.filter((e) => e.classe_id === selectedClassId);
  const today = new Date().toISOString().split("T")[0];

  const isStudentPresent = (id) =>
    pointages.some(
      (p) =>
        p.eleve_id === id &&
        (p.date === today || p.date === "2026-08-20") &&
        p.statut === "present"
    );

  const isStudentAbsent = (id) =>
    pointages.some(
      (p) =>
        p.eleve_id === id &&
        (p.date === today || p.date === "2026-08-20") &&
        p.statut === "absent"
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appel et présences"
        subtitle={`Enregistrement quotidien des présences — ${formatDateFR(today)}`}
        action={
          <Select
            aria-label="Sélectionner une classe"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(Number(e.target.value))}
            options={classes.map((c) => ({ value: String(c.id), label: c.nom }))}
            containerClassName="w-full sm:w-64"
          />
        }
      />

      {classStudents.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Aucun élève dans cette classe"
          description="Sélectionnez une autre classe ou inscrivez des élèves dans cette promotion."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classStudents.map((eleve) => {
            const present = isStudentPresent(eleve.id);
            const absent = isStudentAbsent(eleve.id);

            return (
              <Card key={eleve.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#374151] text-[13px] font-semibold flex items-center justify-center shrink-0">
                    {getInitials(eleve.prenom, eleve.nom)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[#111827] truncate">
                      {eleve.nom} {eleve.prenom}
                    </div>
                    <div className="text-[12px] text-[#6B7280] font-mono tabular-nums truncate">
                      {eleve.matricule}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePointage && togglePointage(eleve.id, "present")}
                    aria-label={`Marquer ${eleve.nom} présent`}
                    aria-pressed={present}
                    className={`h-8 px-2.5 rounded-[6px] border text-[12px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                      present
                        ? "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]"
                        : "bg-white text-[#6B7280] border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#111827]"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Présent</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePointage && togglePointage(eleve.id, "absent")}
                    aria-label={`Marquer ${eleve.nom} absent`}
                    aria-pressed={absent}
                    className={`h-8 px-2.5 rounded-[6px] border text-[12px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                      absent
                        ? "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]"
                        : "bg-white text-[#6B7280] border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#111827]"
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Absent</span>
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
