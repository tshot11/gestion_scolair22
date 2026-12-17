import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  ArrowRightLeft,
  Building,
  AlertTriangle,
  Users,
} from "lucide-react";
import { Button, SearchInput, Badge, Card, EmptyState } from "../ui";

export function AssignmentsTab({ onOpenAssignmentModal, onOpenClassDetail, onOpenRoomDetail }) {
  const { data } = useApp();

  const [filterMode, setFilterMode] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const classes = data?.classes || [];
  const salles = data?.salles || [];
  const eleves = data?.eleves || [];
  const enseignants = data?.enseignants || [];

  const activeClasses = classes.filter((c) => c.statut === "active");

  const assignmentsList = activeClasses.map((cls) => {
    const assignedRoom = salles.find((s) => s.id === cls.salle_id);
    const teacher = enseignants.find((t) => t.id === cls.prof_id);
    const studentCount = eleves.filter((e) => e.classe_id === cls.id && e.statut !== "inactif").length;
    const isConflict =
      assignedRoom &&
      (assignedRoom.capacite_max < studentCount ||
        assignedRoom.etat === "maintenance" ||
        assignedRoom.etat === "hors_service");
    const isSharedRoom = assignedRoom
      ? activeClasses.filter((c) => c.salle_id === assignedRoom.id).length > 1
      : false;

    return {
      class: cls,
      room: assignedRoom,
      teacher,
      studentCount,
      isConflict,
      isSharedRoom,
      hasRoom: !!assignedRoom,
    };
  });

  const unassignedRooms = salles.filter((s) => !activeClasses.some((c) => c.salle_id === s.id));

  const filteredAssignments = assignmentsList.filter((item) => {
    const matchSearch =
      item.class.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.class.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.room && item.room.nom.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.room && item.room.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.teacher && item.teacher.nom.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchSearch) return false;

    if (filterMode === "assigned") return item.hasRoom;
    if (filterMode === "unassigned_classes") return !item.hasRoom;
    if (filterMode === "conflicts") return item.isConflict || item.isSharedRoom;
    return true;
  });

  const filterOptions = [
    { id: "all", label: `Toutes (${assignmentsList.length})` },
    { id: "assigned", label: `Affectées (${assignmentsList.filter((a) => a.hasRoom).length})` },
    {
      id: "unassigned_classes",
      label: `Sans salle (${assignmentsList.filter((a) => !a.hasRoom).length})`,
    },
    {
      id: "conflicts",
      label: `Conflits (${assignmentsList.filter((a) => a.isConflict || a.isSharedRoom).length})`,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-[18px] font-semibold text-[var(--text-primary)] leading-[1.2]">
            Matrice des affectations classes et salles
          </h3>
          <p className="text-[13px] text-[var(--text-muted)] mt-1">
            Supervision des espaces physiques et contrôle de charge par local
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={ArrowRightLeft}
          onClick={() => onOpenAssignmentModal(null, null)}
        >
          Nouvelle affectation
        </Button>
      </div>

      <Card className="p-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 bg-[var(--bg-muted)] p-1 rounded-[6px]">
            {filterOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilterMode(opt.id)}
                className={`px-3 py-1.5 rounded-[4px] text-[12px] font-medium transition-colors cursor-pointer tabular-nums ${
                  filterMode === opt.id
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher classe, salle, titulaire..."
            containerClassName="w-full lg:w-72"
          />
        </div>
      </Card>

      {filteredAssignments.length === 0 ? (
        <EmptyState
          icon={Building}
          title="Aucune affectation correspondante"
          description="Aucune classe ne correspond aux critères de filtre ou de recherche sélectionnés."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {filteredAssignments.map(
            ({ class: cls, room, teacher, studentCount, isConflict, isSharedRoom }) => {
              const capPercent = room ? Math.round((studentCount / (room.capacite_max || 1)) * 100) : 0;

              return (
                <Card
                  key={cls.id}
                  className={`md:col-span-6 flex flex-col justify-between space-y-4 ${
                    isConflict
                      ? "border-[var(--status-error-border)]"
                      : isSharedRoom
                      ? "border-[var(--status-warning-border)]"
                      : ""
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="info">
                            <span className="tabular-nums">{cls.code}</span>
                          </Badge>
                          <span className="text-[12px] text-[var(--text-muted)]">{cls.cycle}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenClassDetail(cls.id)}
                          className="text-[15px] font-semibold text-[var(--text-primary)] hover:text-[var(--brand-text)] transition-colors text-left mt-1.5 truncate block cursor-pointer"
                        >
                          {cls.nom}
                        </button>
                      </div>

                      <Button
                        variant="secondary"
                        size="sm"
                        icon={ArrowRightLeft}
                        iconOnly
                        aria-label="Changer l'affectation"
                        onClick={() => onOpenAssignmentModal(cls, room)}
                      />
                    </div>

                    <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] grid grid-cols-2 gap-3 text-[13px]">
                      <div className="space-y-1">
                        <span className="text-[12px] font-medium text-[var(--text-muted)] flex items-center gap-1">
                          <Users className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                          Effectif actuel
                        </span>
                        <span className="font-semibold text-[var(--text-primary)] tabular-nums block">
                          {studentCount} élèves
                        </span>
                        <span className="text-[12px] text-[var(--text-muted)] truncate block">
                          Titulaire : {teacher ? teacher.nom : "Non assigné"}
                        </span>
                      </div>

                      <div className="space-y-1 border-l border-[var(--border-hairline)] pl-3">
                        <span className="text-[12px] font-medium text-[var(--text-muted)] flex items-center gap-1">
                          <Building className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                          Salle physique
                        </span>
                        {room ? (
                          <div>
                            <button
                              type="button"
                              onClick={() => onOpenRoomDetail(room.id)}
                              className="font-semibold text-[var(--text-primary)] hover:text-[var(--brand-text)] transition-colors truncate block text-left cursor-pointer"
                            >
                              {room.nom} ({room.code})
                            </button>
                            <span className="text-[12px] text-[var(--text-muted)] tabular-nums block">
                              {room.capacite_max} places — {room.batiment}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[var(--status-warning-text)] text-[12px] font-medium block">
                            Aucune salle affectée
                          </span>
                        )}
                      </div>
                    </div>

                    {room && (
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[12px] text-[var(--text-muted)]">
                          <span>Taux d&apos;occupation</span>
                          <span
                            className={`font-medium tabular-nums ${
                              capPercent > 100
                                ? "text-[var(--status-error-text)]"
                                : capPercent > 85
                                ? "text-[var(--status-warning-text)]"
                                : "text-[var(--status-success-text)]"
                            }`}
                          >
                            {capPercent}% ({studentCount}/{room.capacite_max} places)
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[var(--border-hairline)] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              capPercent > 100
                                ? "bg-[var(--status-error-text)]"
                                : capPercent > 85
                                ? "bg-[var(--status-warning-text)]"
                                : "bg-[var(--status-success-text)]"
                            }`}
                            style={{ width: `${Math.min(100, capPercent)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {isConflict ? (
                    <div className="p-2.5 rounded-[6px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-[var(--status-error-text)] text-[12px] flex items-center gap-2">
                      <AlertTriangle className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>Sureffectif ou salle en maintenance. Réaffectation recommandée.</span>
                    </div>
                  ) : isSharedRoom ? (
                    <div className="p-2.5 rounded-[6px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] text-[var(--status-warning-text)] text-[12px] flex items-center gap-2">
                      <AlertTriangle className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>Salle partagée avec une autre classe active.</span>
                    </div>
                  ) : null}
                </Card>
              );
            }
          )}
        </div>
      )}

      {unassignedRooms.length > 0 && (
        <Card className="space-y-3">
          <h4 className="text-[14px] font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Building className="w-[18px] h-[18px] text-[var(--status-success-text)]" strokeWidth={1.75} aria-hidden="true" />
            Salles disponibles sans classe affectée ({unassignedRooms.length})
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
            {unassignedRooms.map((s) => (
              <div
                key={s.id}
                className="md:col-span-6 lg:col-span-4 p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="text-[13px] font-medium text-[var(--text-primary)] block truncate">
                    {s.nom} ({s.code})
                  </span>
                  <span className="text-[12px] text-[var(--text-muted)] tabular-nums block">
                    {s.batiment} — {s.capacite_max} places ({s.surface || "--"} m²)
                  </span>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onOpenAssignmentModal(null, s)}
                >
                  Attribuer
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
