import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import {
  BookOpen,
  Building,
  Plus,
  Layers,
  GraduationCap,
  MapPin,
  Users,
  Sliders,
  BarChart3,
  Edit,
  Trash2,
  LayoutGrid,
  List,
  Wrench,
} from "lucide-react";

import { ClassAlertsBanner } from "../classes/ClassAlertsBanner";
import { ClassModal } from "../classes/ClassModal";
import { ClassDetailModal } from "../classes/ClassDetailModal";
import { RoomModal } from "../classes/RoomModal";
import { RoomDetailModal } from "../classes/RoomDetailModal";
import { AssignmentManagerModal } from "../classes/AssignmentManagerModal";
import { PedagogicalSettingsTab } from "../classes/PedagogicalSettingsTab";
import { CapacityStatsTab } from "../classes/CapacityStatsTab";
import {
  PageHeader,
  Tabs,
  Card,
  Badge,
  Button,
  SearchInput,
  Select,
  Table,
  EmptyState,
  ConfirmDeleteModal,
} from "../ui";
import { findTeacherForUser } from "../../utils/teacherMatch";

export function ClassesView() {
  const {
    data,
    currentUser,
    getClassStats,
    getRoomStats,
    getPedagogieAlerts,
    deleteClass,
    deleteRoom,
  } = useApp();

  const [mainTab, setMainTab] = useState("classes");
  const [viewMode, setViewMode] = useState("grid");

  const [classSearch, setClassSearch] = useState("");
  const [selectedCycleFilter, setSelectedCycleFilter] = useState("all");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("all");

  const [roomSearch, setRoomSearch] = useState("");
  const [selectedBuildingFilter, setSelectedBuildingFilter] = useState("all");
  const [selectedEtatFilter, setSelectedEtatFilter] = useState("all");

  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);

  const [isClassDetailOpen, setIsClassDetailOpen] = useState(false);
  const [detailClassId, setDetailClassId] = useState(null);

  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  const [isRoomDetailOpen, setIsRoomDetailOpen] = useState(false);
  const [detailRoomId, setDetailRoomId] = useState(null);

  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assignTargetClass, setAssignTargetClass] = useState(null);
  const [assignTargetRoom, setAssignTargetRoom] = useState(null);
  const [assignType, setAssignType] = useState("room");

  const [classToDelete, setClassToDelete] = useState(null);
  const [forceRoomDelete, setForceRoomDelete] = useState(null);

  const classes = data?.classes || [];
  const salles = data?.salles || [];
  const cycles = data?.cycles || [];
  const alerts = getPedagogieAlerts ? getPedagogieAlerts() : [];

  const filteredClasses = useMemo(() => {
    let base = classes;
    if (currentUser?.role === "ENSEIGNANT") {
      const teacherRecord = findTeacherForUser(data?.enseignants || [], currentUser);
      if (teacherRecord) {
        base = classes.filter(
          (c) =>
            Number(c.prof_id) === Number(teacherRecord.id) ||
            (data?.cours || []).some(
              (cours) =>
                Number(cours.enseignant_id) === Number(teacherRecord.id) &&
                (Number(cours.classe_id) === Number(c.id) || !cours.classe_id)
            ) ||
            (data?.horaires || []).some(
              (h) =>
                Number(h.enseignant_id) === Number(teacherRecord.id) &&
                Number(h.classe_id) === Number(c.id)
            )
        );
      } else {
        base = [];
      }
    }

    return base.filter((cls) => {
      const matchSearch =
        (cls.nom || "").toLowerCase().includes(classSearch.toLowerCase()) ||
        (cls.code || "").toLowerCase().includes(classSearch.toLowerCase()) ||
        (cls.cycle || "").toLowerCase().includes(classSearch.toLowerCase());

      const matchCycle =
        selectedCycleFilter === "all" ||
        Number(cls.cycle_id) === Number(selectedCycleFilter) ||
        cls.cycle === selectedCycleFilter;

      const matchStatus =
        selectedStatusFilter === "all" ||
        (selectedStatusFilter === "active" && cls.statut === "active") ||
        (selectedStatusFilter === "archivee" && cls.statut === "archivee");

      return matchSearch && matchCycle && matchStatus;
    });
  }, [classes, currentUser, data?.enseignants, data?.cours, classSearch, selectedCycleFilter, selectedStatusFilter]);

  const filteredRooms = useMemo(() => {
    return salles.filter((room) => {
      const matchSearch =
        (room.nom || "").toLowerCase().includes(roomSearch.toLowerCase()) ||
        (room.code || "").toLowerCase().includes(roomSearch.toLowerCase()) ||
        (room.batiment || "").toLowerCase().includes(roomSearch.toLowerCase());

      const matchBuilding =
        selectedBuildingFilter === "all" || room.batiment === selectedBuildingFilter;

      const matchEtat =
        selectedEtatFilter === "all" || room.etat === selectedEtatFilter;

      return matchSearch && matchBuilding && matchEtat;
    });
  }, [salles, roomSearch, selectedBuildingFilter, selectedEtatFilter]);

  const buildingsList = Array.from(new Set(salles.map((s) => s.batiment).filter(Boolean)));

  const handleOpenNewClass = () => {
    setEditingClass(null);
    setIsClassModalOpen(true);
  };

  const handleOpenEditClass = (cls) => {
    setEditingClass(cls);
    setIsClassModalOpen(true);
  };

  const handleOpenClassDetail = (classId) => {
    setDetailClassId(classId);
    setIsClassDetailOpen(true);
  };

  const handleOpenNewRoom = () => {
    setEditingRoom(null);
    setIsRoomModalOpen(true);
  };

  const handleOpenEditRoom = (room) => {
    setEditingRoom(room);
    setIsRoomModalOpen(true);
  };

  const handleOpenRoomDetail = (roomId) => {
    setDetailRoomId(roomId);
    setIsRoomDetailOpen(true);
  };

  const handleOpenAssignRoom = (cls) => {
    setAssignTargetClass(cls);
    setAssignTargetRoom(null);
    setAssignType("room");
    setIsAssignModalOpen(true);
  };

  const handleOpenAssignTitulaire = (cls) => {
    setAssignTargetClass(cls);
    setAssignTargetRoom(null);
    setAssignType("titulaire");
    setIsAssignModalOpen(true);
  };

  const handleOpenAssignClassToRoom = (room) => {
    setAssignTargetClass(null);
    setAssignTargetRoom(room);
    setAssignType("room");
    setIsAssignModalOpen(true);
  };

  const handleDeleteRoomAttempt = (room) => {
    const res = deleteRoom(room.id);
    if (res && !res.success) {
      setForceRoomDelete({ room, error: res.error });
    }
  };

  const mainTabs = [
    { id: "classes", label: "Classes pédagogiques", icon: BookOpen, count: classes.length },
    { id: "salles", label: "Salles physiques", icon: Building, count: salles.length },
    { id: "statistiques", label: "Capacités", icon: BarChart3 },
    { id: "parametres", label: "Configuration pédagogique", icon: Sliders },
  ];

  const classColumns = [
    {
      key: "code",
      label: "Code",
      sortable: true,
      render: (cls) => (
        <span className="font-mono text-[13px] font-medium text-[var(--brand-text)] tabular-nums">
          {cls.code || `CLS-${cls.id}`}
        </span>
      ),
    },
    {
      key: "nom",
      label: "Classe et cycle",
      sortable: true,
      render: (cls) => (
        <div>
          <span className="font-medium text-[var(--text-primary)] block">{cls.nom}</span>
          <span className="text-[12px] text-[var(--text-muted)]">
            {cls.cycle} {cls.division ? `— Div. ${cls.division}` : ""}
          </span>
        </div>
      ),
    },
    {
      key: "titulaire",
      label: "Titulaire",
      render: (cls) => {
        const titulaire = (data?.enseignants || []).find((t) => t.id === cls.prof_id);
        return titulaire ? (
          <span className="text-[var(--text-primary)]">
            {titulaire.nom} {titulaire.prenom}
          </span>
        ) : (
          <span className="text-[var(--text-faint)]">Non assigné</span>
        );
      },
    },
    {
      key: "salle",
      label: "Salle",
      render: (cls) => {
        const salle = (data?.salles || []).find((s) => s.id === cls.salle_id);
        return salle ? (
          <span className="text-[var(--text-secondary)]">
            {salle.nom} ({salle.code})
          </span>
        ) : (
          <span className="text-[var(--text-faint)]">Aucune salle</span>
        );
      },
    },
    {
      key: "effectif",
      label: "Effectif / Capacité",
      align: "right",
      render: (cls) => {
        const stats = getClassStats(cls.id);
        const students = (data?.eleves || []).filter((e) => e.classe_id === cls.id);
        return (
          <div className="inline-flex items-center gap-2 tabular-nums">
            <span className="font-medium text-[var(--text-primary)]">
              {students.length} / {stats?.capacite_max}
            </span>
            <Badge
              variant={
                stats?.alert_status === "surcharge"
                  ? "error"
                  : stats?.alert_status === "alerte"
                  ? "warning"
                  : "success"
              }
            >
              {stats?.taux_occupation}%
            </Badge>
          </div>
        );
      },
    },
    {
      key: "statut",
      label: "Statut",
      render: (cls) => (
        <Badge variant={cls.statut === "active" ? "success" : "neutral"}>
          {cls.statut === "active" ? "Active" : cls.statut || "Active"}
        </Badge>
      ),
    },
  ];

  const roomColumns = [
    {
      key: "code",
      label: "Code",
      sortable: true,
      render: (room) => (
        <span className="font-mono text-[13px] font-medium text-[var(--brand-text)] tabular-nums">
          {room.code}
        </span>
      ),
    },
    {
      key: "nom",
      label: "Salle et type",
      sortable: true,
      render: (room) => (
        <div>
          <span className="font-medium text-[var(--text-primary)] block">{room.nom}</span>
          <span className="text-[12px] text-[var(--text-muted)]">{room.type}</span>
        </div>
      ),
    },
    {
      key: "batiment",
      label: "Bâtiment / Étage",
      render: (room) => (
        <span className="text-[var(--text-secondary)]">
          {room.batiment} — {room.etage}
        </span>
      ),
    },
    {
      key: "surface",
      label: "Surface",
      align: "right",
      sortable: true,
      render: (room) => <span className="tabular-nums font-medium">{room.surface} m²</span>,
    },
    {
      key: "capacite_max",
      label: "Capacité",
      align: "right",
      sortable: true,
      render: (room) => (
        <span className="tabular-nums font-medium text-[var(--status-success-text)]">
          {room.capacite_max} places
        </span>
      ),
    },
    {
      key: "classes",
      label: "Classes affectées",
      render: (room) => {
        const assignedClasses = (data?.classes || []).filter(
          (c) => c.salle_id === room.id && c.statut === "active"
        );
        return assignedClasses.length > 0 ? (
          <span className="text-[var(--text-primary)] font-medium">
            {assignedClasses.map((c) => c.nom).join(", ")}
          </span>
        ) : (
          <span className="text-[var(--text-faint)]">Libre</span>
        );
      },
    },
    {
      key: "etat",
      label: "État",
      render: (room) => (
        <Badge
          variant={
            room.etat === "bon_etat"
              ? "success"
              : room.etat === "maintenance" || room.etat === "hors_service"
              ? "error"
              : "warning"
          }
        >
          {room.etat === "bon_etat"
            ? "Opérationnelle"
            : room.etat === "maintenance"
            ? "Maintenance"
            : room.etat === "hors_service"
            ? "Hors service"
            : "À surveiller"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Classes et salles pédagogiques"
        subtitle={`Structure des promotions, affectation des locaux et régulation des effectifs — Année ${
          data?.ecoleConfig?.annee_courante || "2025-2026"
        }`}
        action={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={Layers}
              onClick={() => {
                setAssignTargetClass(null);
                setAssignTargetRoom(null);
                setAssignType("both");
                setIsAssignModalOpen(true);
              }}
            >
              Affectation rapide
            </Button>
            <Button variant="secondary" size="sm" icon={Building} onClick={handleOpenNewRoom}>
              Nouvelle salle
            </Button>
            {currentUser?.role === "ADMIN" && (
              <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenNewClass}>
                Créer une classe
              </Button>
            )}
          </>
        }
      />

      <ClassAlertsBanner
        alerts={alerts}
        onSelectClass={handleOpenClassDetail}
        onSelectRoom={handleOpenRoomDetail}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs tabs={mainTabs} activeTab={mainTab} onChange={setMainTab} className="flex-1" />

        {(mainTab === "classes" || mainTab === "salles") && (
          <div className="flex items-center gap-1 bg-[var(--bg-muted)] border border-[var(--border-hairline)] p-1 rounded-[6px] self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Affichage en grille"
              className={`p-1.5 rounded-[4px] transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <LayoutGrid className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="Affichage en liste"
              className={`p-1.5 rounded-[4px] transition-colors cursor-pointer ${
                viewMode === "list"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <List className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: CLASSES */}
      {mainTab === "classes" && (
        <div className="space-y-4">
          {viewMode === "list" ? (
            <Table
              data={filteredClasses}
              columns={classColumns}
              searchValue={classSearch}
              onSearchChange={(e) => setClassSearch(e.target.value)}
              searchPlaceholder="Rechercher par nom de classe, code ou cycle..."
              onRowClick={(cls) => handleOpenClassDetail(cls.id)}
              filters={[
                {
                  key: "cycle",
                  label: "Cycle",
                  value: selectedCycleFilter,
                  onChange: setSelectedCycleFilter,
                  options: [
                    { value: "all", label: "Tous les cycles" },
                    ...cycles.map((c) => ({ value: String(c.id), label: c.nom })),
                  ],
                },
                {
                  key: "statut",
                  label: "Statut",
                  value: selectedStatusFilter,
                  onChange: setSelectedStatusFilter,
                  options: [
                    { value: "all", label: "Tous les statuts" },
                    { value: "active", label: "Actives uniquement" },
                    { value: "archivee", label: "Archivées" },
                  ],
                },
              ]}
              rowActions={(cls) => [
                {
                  key: "detail",
                  label: "Voir les détails",
                  icon: Users,
                  onClick: () => handleOpenClassDetail(cls.id),
                },
                {
                  key: "edit",
                  label: "Modifier",
                  icon: Edit,
                  onClick: () => handleOpenEditClass(cls),
                },
                {
                  key: "delete",
                  label: "Supprimer",
                  icon: Trash2,
                  destructive: true,
                  onClick: () => setClassToDelete(cls),
                },
              ]}
              emptyTitle="Aucune classe trouvée"
              emptyDescription="Aucune classe pédagogique ne correspond à vos critères de recherche."
            />
          ) : (
            <>
              <Card className="p-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <SearchInput
                    value={classSearch}
                    onChange={(e) => setClassSearch(e.target.value)}
                    placeholder="Rechercher par nom de classe, code ou cycle..."
                    containerClassName="w-full md:w-80"
                  />
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Select
                      aria-label="Filtrer par cycle"
                      value={selectedCycleFilter}
                      onChange={(e) => setSelectedCycleFilter(e.target.value)}
                      containerClassName="w-44"
                    >
                      <option value="all">Tous les cycles</option>
                      {cycles.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nom}
                        </option>
                      ))}
                    </Select>
                    <Select
                      aria-label="Filtrer par statut"
                      value={selectedStatusFilter}
                      onChange={(e) => setSelectedStatusFilter(e.target.value)}
                      containerClassName="w-44"
                    >
                      <option value="all">Tous les statuts</option>
                      <option value="active">Actives uniquement</option>
                      <option value="archivee">Archivées</option>
                    </Select>
                  </div>
                </div>
              </Card>

              {filteredClasses.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="Aucune classe trouvée"
                  description={
                    classSearch || selectedCycleFilter !== "all"
                      ? "Aucun résultat ne correspond à vos filtres de recherche."
                      : "Aucune classe pédagogique n'a encore été créée."
                  }
                  action={
                    currentUser?.role === "ADMIN" ? (
                      <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenNewClass}>
                        Créer une première classe
                      </Button>
                    ) : null
                  }
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                  {filteredClasses.map((classe) => {
                    const stats = getClassStats(classe.id);
                    const students = (data?.eleves || []).filter((e) => e.classe_id === classe.id);
                    const titulaire = (data?.enseignants || []).find((t) => t.id === classe.prof_id);
                    const salle = (data?.salles || []).find((s) => s.id === classe.salle_id);

                    return (
                      <div key={classe.id} className="md:col-span-6 lg:col-span-4">
                        <Card className="h-full flex flex-col justify-between space-y-4">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[12px] font-medium text-[var(--brand-text)]">
                                    {classe.cycle || "Cycle"}
                                  </span>
                                  {classe.division && (
                                    <span className="text-[12px] text-[var(--text-muted)]">
                                      Div. {classe.division}
                                    </span>
                                  )}
                                  {classe.statut === "archivee" && (
                                    <Badge variant="neutral">Archivée</Badge>
                                  )}
                                </div>
                                <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mt-1 truncate">
                                  {classe.nom}
                                </h3>
                              </div>

                              <div className="w-9 h-9 rounded-[6px] bg-[var(--brand-tint)] border border-[var(--brand-border)] text-[var(--brand-text-strong)] flex items-center justify-center shrink-0">
                                <BookOpen className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                              </div>
                            </div>

                            <div className="space-y-2 bg-[var(--bg-subtle)] p-3 rounded-[6px] border border-[var(--border-hairline)]">
                              <div className="flex justify-between items-center text-[13px]">
                                <span className="text-[var(--text-muted)]">Effectif inscrit</span>
                                <div className="flex items-center gap-2 tabular-nums">
                                  <span className="font-semibold text-[var(--text-primary)]">
                                    {students.length} / {stats?.capacite_max}
                                  </span>
                                  <Badge
                                    variant={
                                      stats?.alert_status === "surcharge"
                                        ? "error"
                                        : stats?.alert_status === "alerte"
                                        ? "warning"
                                        : "success"
                                    }
                                  >
                                    {stats?.taux_occupation}%
                                  </Badge>
                                </div>
                              </div>

                              <div className="w-full h-1.5 bg-[var(--border-hairline)] rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-200"
                                  style={{
                                    width: `${Math.min(100, stats?.taux_occupation || 0)}%`,
                                    backgroundColor:
                                      stats?.alert_status === "surcharge"
                                        ? "var(--status-error)"
                                        : stats?.alert_status === "alerte"
                                        ? "var(--status-warning)"
                                        : "var(--status-success)",
                                  }}
                                />
                              </div>

                              <div className="flex justify-between items-center text-[12px] text-[var(--text-muted)] tabular-nums">
                                <span>Garçons : {stats?.garcons}</span>
                                <span>Filles : {stats?.filles}</span>
                              </div>
                            </div>

                            <div className="space-y-2 text-[13px]">
                              <div className="flex items-center justify-between p-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                                <div className="flex items-center gap-2 min-w-0">
                                  <GraduationCap className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                  <span className="text-[var(--text-muted)] truncate">
                                    Titulaire :{" "}
                                    <strong className="font-medium text-[var(--text-primary)]">
                                      {titulaire ? `${titulaire.nom} ${titulaire.prenom}` : "Non assigné"}
                                    </strong>
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleOpenAssignTitulaire(classe)}
                                  className="text-[12px] font-medium text-[var(--brand-text)] hover:underline shrink-0 ml-2 cursor-pointer"
                                >
                                  Changer
                                </button>
                              </div>

                              <div className="flex items-center justify-between p-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                                <div className="flex items-center gap-2 min-w-0">
                                  <MapPin className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                  <span className="text-[var(--text-muted)] truncate">
                                    Salle :{" "}
                                    <strong className="font-medium text-[var(--text-primary)]">
                                      {salle ? `${salle.nom} (${salle.code})` : "Aucune salle"}
                                    </strong>
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleOpenAssignRoom(classe)}
                                  className="text-[12px] font-medium text-[var(--brand-text)] hover:underline shrink-0 ml-2 cursor-pointer"
                                >
                                  Changer
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={Users}
                              className="flex-1"
                              onClick={() => handleOpenClassDetail(classe.id)}
                            >
                              Détails ({students.length})
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={Edit}
                              iconOnly
                              aria-label="Modifier la classe"
                              onClick={() => handleOpenEditClass(classe)}
                            />
                            <Button
                              variant="destructiveOutline"
                              size="sm"
                              icon={Trash2}
                              iconOnly
                              aria-label="Supprimer la classe"
                              onClick={() => setClassToDelete(classe)}
                            />
                          </div>
                        </Card>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: SALLES */}
      {mainTab === "salles" && (
        <div className="space-y-4">
          {viewMode === "list" ? (
            <Table
              data={filteredRooms}
              columns={roomColumns}
              searchValue={roomSearch}
              onSearchChange={(e) => setRoomSearch(e.target.value)}
              searchPlaceholder="Rechercher par nom de salle, code ou bâtiment..."
              onRowClick={(room) => handleOpenRoomDetail(room.id)}
              filters={[
                {
                  key: "batiment",
                  label: "Bâtiment",
                  value: selectedBuildingFilter,
                  onChange: setSelectedBuildingFilter,
                  options: [
                    { value: "all", label: "Tous les bâtiments" },
                    ...buildingsList.map((b) => ({ value: b, label: b })),
                  ],
                },
                {
                  key: "etat",
                  label: "État",
                  value: selectedEtatFilter,
                  onChange: setSelectedEtatFilter,
                  options: [
                    { value: "all", label: "Tous les états" },
                    { value: "bon_etat", label: "Bon état" },
                    { value: "a_surveiller", label: "À surveiller" },
                    { value: "maintenance", label: "En maintenance" },
                    { value: "a_renover", label: "À rénover" },
                    { value: "hors_service", label: "Hors service" },
                  ],
                },
              ]}
              rowActions={(room) => [
                {
                  key: "inventory",
                  label: "Inventaire et fiche",
                  icon: Wrench,
                  onClick: () => handleOpenRoomDetail(room.id),
                },
                {
                  key: "edit",
                  label: "Modifier",
                  icon: Edit,
                  onClick: () => handleOpenEditRoom(room),
                },
                {
                  key: "delete",
                  label: "Supprimer",
                  icon: Trash2,
                  destructive: true,
                  onClick: () => handleDeleteRoomAttempt(room),
                },
              ]}
              emptyTitle="Aucune salle trouvée"
              emptyDescription="Aucun local physique ne correspond à vos filtres."
            />
          ) : (
            <>
              <Card className="p-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <SearchInput
                    value={roomSearch}
                    onChange={(e) => setRoomSearch(e.target.value)}
                    placeholder="Rechercher par nom de salle, code ou bâtiment..."
                    containerClassName="w-full md:w-80"
                  />
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Select
                      aria-label="Filtrer par bâtiment"
                      value={selectedBuildingFilter}
                      onChange={(e) => setSelectedBuildingFilter(e.target.value)}
                      containerClassName="w-44"
                    >
                      <option value="all">Tous les bâtiments</option>
                      {buildingsList.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </Select>
                    <Select
                      aria-label="Filtrer par état"
                      value={selectedEtatFilter}
                      onChange={(e) => setSelectedEtatFilter(e.target.value)}
                      containerClassName="w-44"
                    >
                      <option value="all">Tous les états</option>
                      <option value="bon_etat">Bon état</option>
                      <option value="a_surveiller">À surveiller</option>
                      <option value="maintenance">En maintenance</option>
                      <option value="a_renover">À rénover</option>
                      <option value="hors_service">Hors service</option>
                    </Select>
                  </div>
                </div>
              </Card>

              {filteredRooms.length === 0 ? (
                <EmptyState
                  icon={Building}
                  title="Aucune salle physique trouvée"
                  description={
                    roomSearch || selectedBuildingFilter !== "all"
                      ? "Aucun local ne correspond à vos filtres."
                      : "Aucune salle n'a encore été enregistrée dans l'inventaire."
                  }
                  action={
                    <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenNewRoom}>
                      Ajouter une première salle
                    </Button>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                  {filteredRooms.map((room) => {
                    const roomStats = getRoomStats(room.id);
                    const assignedClasses = (data?.classes || []).filter(
                      (c) => c.salle_id === room.id && c.statut === "active"
                    );

                    return (
                      <div key={room.id} className="md:col-span-6 lg:col-span-4">
                        <Card className="h-full flex flex-col justify-between space-y-4">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <Badge variant="info">
                                    <span className="tabular-nums">{room.code}</span>
                                  </Badge>
                                  <span className="text-[12px] text-[var(--text-muted)] truncate">
                                    {room.type}
                                  </span>
                                </div>
                                <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mt-1 truncate">
                                  {room.nom}
                                </h3>
                              </div>

                              <Badge
                                variant={
                                  room.etat === "bon_etat"
                                    ? "success"
                                    : room.etat === "maintenance" || room.etat === "hors_service"
                                    ? "error"
                                    : "warning"
                                }
                              >
                                {room.etat === "bon_etat"
                                  ? "Opérationnelle"
                                  : room.etat === "maintenance"
                                  ? "Maintenance"
                                  : room.etat === "hors_service"
                                  ? "Hors service"
                                  : "À surveiller"}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-3 p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[13px]">
                              <div>
                                <span className="text-[12px] text-[var(--text-muted)] block">
                                  Surface et dim.
                                </span>
                                <strong className="font-semibold text-[var(--text-primary)] tabular-nums">
                                  {room.surface} m²
                                </strong>
                                <span className="text-[12px] text-[var(--text-muted)] tabular-nums block">
                                  {room.longueur}m × {room.largeur}m
                                </span>
                              </div>

                              <div>
                                <span className="text-[12px] text-[var(--text-muted)] block">
                                  Capacité max.
                                </span>
                                <strong className="font-semibold text-[var(--status-success-text)] tabular-nums">
                                  {room.capacite_max} places
                                </strong>
                                <span className="text-[12px] text-[var(--text-muted)] tabular-nums block">
                                  Ratio : {roomStats?.surface_par_eleve} m²/él.
                                </span>
                              </div>
                            </div>

                            <div className="space-y-1.5 text-[13px] text-[var(--text-secondary)]">
                              <p className="flex items-center gap-2">
                                <Building className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                <span className="truncate">
                                  {room.batiment} — {room.etage}
                                </span>
                              </p>
                              <p className="flex items-center gap-2 tabular-nums">
                                <Wrench className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                <span>
                                  {roomStats?.equipementsCount} équipements (
                                  {roomStats?.equipementsEnBonEtat} en bon état)
                                </span>
                              </p>
                              <p className="flex items-center gap-2">
                                <BookOpen className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                <span className="font-medium text-[var(--text-primary)] truncate">
                                  {assignedClasses.length > 0
                                    ? `Affectée à : ${assignedClasses.map((c) => c.nom).join(", ")}`
                                    : "Aucune classe rattachée"}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={Wrench}
                              className="flex-1"
                              onClick={() => handleOpenRoomDetail(room.id)}
                            >
                              Inventaire
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={Layers}
                              iconOnly
                              aria-label="Affecter une classe"
                              onClick={() => handleOpenAssignClassToRoom(room)}
                            />
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={Edit}
                              iconOnly
                              aria-label="Modifier la salle"
                              onClick={() => handleOpenEditRoom(room)}
                            />
                            <Button
                              variant="destructiveOutline"
                              size="sm"
                              icon={Trash2}
                              iconOnly
                              aria-label="Supprimer la salle"
                              onClick={() => handleDeleteRoomAttempt(room)}
                            />
                          </div>
                        </Card>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {mainTab === "statistiques" && (
        <CapacityStatsTab
          onSelectClass={handleOpenClassDetail}
          onSelectRoom={handleOpenRoomDetail}
        />
      )}

      {mainTab === "parametres" && <PedagogicalSettingsTab />}

      <ClassModal
        isOpen={isClassModalOpen}
        onClose={() => setIsClassModalOpen(false)}
        editingClass={editingClass}
      />

      <ClassDetailModal
        isOpen={isClassDetailOpen}
        onClose={() => setIsClassDetailOpen(false)}
        classId={detailClassId}
        onEditClass={(cls) => {
          setIsClassDetailOpen(false);
          handleOpenEditClass(cls);
        }}
        onAssignRoom={(cls) => {
          setIsClassDetailOpen(false);
          handleOpenAssignRoom(cls);
        }}
        onAssignTitulaire={(cls) => {
          setIsClassDetailOpen(false);
          handleOpenAssignTitulaire(cls);
        }}
      />

      <RoomModal
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        editingRoom={editingRoom}
      />

      <RoomDetailModal
        isOpen={isRoomDetailOpen}
        onClose={() => setIsRoomDetailOpen(false)}
        roomId={detailRoomId}
        onEditRoom={(room) => {
          setIsRoomDetailOpen(false);
          handleOpenEditRoom(room);
        }}
        onAssignClass={(room) => {
          setIsRoomDetailOpen(false);
          handleOpenAssignClassToRoom(room);
        }}
      />

      <AssignmentManagerModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        targetClass={assignTargetClass}
        targetRoom={assignTargetRoom}
        type={assignType}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(classToDelete)}
        onClose={() => setClassToDelete(null)}
        onConfirm={() => {
          if (classToDelete) {
            deleteClass(classToDelete.id);
            setClassToDelete(null);
          }
        }}
        objectName={classToDelete?.nom}
        description="Cette action supprimera définitivement cette classe pédagogique."
      />

      <ConfirmDeleteModal
        isOpen={Boolean(forceRoomDelete)}
        onClose={() => setForceRoomDelete(null)}
        onConfirm={() => {
          if (forceRoomDelete) {
            deleteRoom(forceRoomDelete.room.id, true);
            setForceRoomDelete(null);
          }
        }}
        title="Forcer la suppression de la salle"
        objectName={forceRoomDelete?.room?.nom}
        description={`${
          forceRoomDelete?.error || ""
        } Voulez-vous forcer la suppression et détacher automatiquement les classes associées ?`}
        confirmLabel="Forcer la suppression"
      />
    </div>
  );
}
