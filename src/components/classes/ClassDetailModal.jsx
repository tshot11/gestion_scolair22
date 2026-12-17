import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  BookOpen,
  Users,
  GraduationCap,
  MapPin,
  History,
  Edit,
  ExternalLink,
  Printer,
  Download,
} from "lucide-react";
import { Modal, Tabs, Badge, Button, SearchInput, EmptyState, SensitiveValue } from "../ui";
import { formatDateFR } from "../../utils/format";

export function ClassDetailModal({
  isOpen,
  onClose,
  classId,
  onEditClass,
  onAssignRoom,
  onAssignTitulaire,
}) {
  const { data, getClassStats, setCurrentView, setSelectedEleveId, showToast } = useApp();
  const [activeTab, setActiveTab] = useState("eleves");
  const [searchTerm, setSearchTerm] = useState("");

  if (!isOpen || !classId) return null;

  const targetClass = (data?.classes || []).find((c) => c.id === Number(classId));
  if (!targetClass) return null;

  const stats = getClassStats(classId);
  const students = (data?.eleves || []).filter((e) => e.classe_id === targetClass.id);
  const courses = (data?.cours || []).filter(
    (c) => c.classe_id === targetClass.id || !c.classe_id
  );
  const titulaire = (data?.enseignants || []).find((t) => t.id === targetClass.prof_id);
  const salle = (data?.salles || []).find((s) => s.id === targetClass.salle_id);
  const option = (data?.options || []).find((o) => o.id === targetClass.option_id);

  const filteredStudents = students.filter((s) => {
    const fullName = `${s.nom || ""} ${s.postnom || ""} ${s.prenom || ""}`.toLowerCase();
    const matricule = (s.matricule || "").toLowerCase();
    const query = searchTerm.toLowerCase();
    return fullName.includes(query) || matricule.includes(query);
  });

  const handlePrintRoster = () => {
    showToast("Impression de la liste d'appel générée", "info");
    window.print();
  };

  const handleExportCSV = () => {
    const headers =
      "Matricule,Nom,Postnom,Prenom,Sexe,Date Naissance,Statut,Tuteur,Telephone\n";
    const rows = students
      .map(
        (s) =>
          `"${s.matricule || ""}","${s.nom || ""}","${s.postnom || ""}","${
            s.prenom || ""
          }","${s.sexe || ""}","${s.date_naissance || ""}","${
            s.statut || "actif"
          }","${s.nom_tuteur || ""}","${s.telephone_tuteur || s.telephone || ""}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Liste_Eleves_${targetClass.nom.replace(/\s+/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Fichier CSV de la classe exporté", "success");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={targetClass.nom}
      subtitle={`${targetClass.cycle || "Enseignement"} • ${
        targetClass.division ? `Division ${targetClass.division}` : "Section unique"
      }${option ? ` • Option ${option.nom}` : ""} • Année ${
        targetClass.annee_scolaire || "2025-2026"
      }`}
      maxWidth="max-w-[840px]"
      footer={
        <>
          <div className="flex items-center gap-2">
            <Badge variant={targetClass.statut === "active" ? "success" : "neutral"}>
              {targetClass.statut === "active" ? "Active" : "Archivée"}
            </Badge>
            {targetClass.code && (
              <span className="text-[12px] font-mono text-[var(--text-muted)]">{targetClass.code}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon={Edit} onClick={() => onEditClass(targetClass)}>
              Modifier
            </Button>
            <Button variant="primary" onClick={onClose}>
              Fermer
            </Button>
          </div>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
            <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
              <span>Effectif</span>
              <span className="font-medium tabular-nums text-[var(--text-primary)]">
                {stats?.taux_occupation || 0}%
              </span>
            </div>
            <div className="text-[16px] font-semibold text-[var(--text-primary)] tabular-nums mt-1">
              {students.length} / {stats?.capacite_max}
            </div>
            <div className="w-full h-1.5 bg-[var(--border-hairline)] rounded-full overflow-hidden mt-2">
              <div
                className={`h-full rounded-full ${
                  stats?.alert_status === "surcharge"
                    ? "bg-[var(--status-error-text)]"
                    : stats?.alert_status === "alerte"
                    ? "bg-[var(--status-warning-text)]"
                    : "bg-[var(--status-success-text)]"
                }`}
                style={{ width: `${Math.min(100, stats?.taux_occupation || 0)}%` }}
              />
            </div>
          </div>

          <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
            <span className="text-[12px] text-[var(--text-muted)] block">Titulaire</span>
            <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate mt-1">
              {titulaire ? `${titulaire.nom} ${titulaire.prenom}` : "Non assigné"}
            </div>
          </div>

          <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
            <span className="text-[12px] text-[var(--text-muted)] block">Salle physique</span>
            <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate mt-1">
              {salle ? `${salle.nom} (${salle.code})` : "Non assignée"}
            </div>
          </div>

          <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
            <span className="text-[12px] text-[var(--text-muted)] block">Parité</span>
            <div className="flex items-center gap-3 text-[13px] font-semibold text-[var(--text-primary)] tabular-nums mt-1">
              <span>{stats?.garcons || 0} garçons</span>
              <span>{stats?.filles || 0} filles</span>
            </div>
          </div>
        </div>

        <Tabs
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: "eleves", label: "Élèves", icon: Users, count: students.length },
            { id: "cours", label: "Cours", icon: BookOpen, count: courses.length },
            { id: "titulaires", label: "Titulaires", icon: GraduationCap },
            { id: "salles", label: "Salles", icon: MapPin },
            { id: "audit", label: "Journal", icon: History },
          ]}
        />

        {activeTab === "eleves" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SearchInput
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher par nom ou matricule..."
                containerClassName="flex-1 min-w-[200px] max-w-sm"
              />
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" icon={Download} onClick={handleExportCSV}>
                  Exporter CSV
                </Button>
                <Button variant="secondary" size="sm" icon={Printer} onClick={handlePrintRoster}>
                  Imprimer
                </Button>
              </div>
            </div>

            {filteredStudents.length === 0 ? (
              <EmptyState
                icon={Users}
                title="Aucun élève trouvé"
                description={
                  searchTerm
                    ? "Aucun élève ne correspond à votre recherche."
                    : "Aucun élève n'est inscrit dans cette classe."
                }
              />
            ) : (
              <div className="border border-[var(--border-hairline)] rounded-none overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                    <tr>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">#</th>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">
                        Matricule
                      </th>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">Élève</th>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">Genre</th>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">Tuteur</th>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)] text-right">
                        Dossier
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {filteredStudents.map((eleve, index) => (
                      <tr key={eleve.id} className="h-10 hover:bg-[var(--bg-subtle)] transition-colors">
                        <td className="px-3 text-[12px] text-[var(--text-muted)] tabular-nums">
                          {index + 1}
                        </td>
                        <td className="px-3 text-[12px] font-mono text-[var(--text-secondary)] tabular-nums">
                          <SensitiveValue
                            value={eleve.matricule}
                            maskType="matricule"
                            storageKey={`cls_mat_${eleve.id}`}
                            label="le matricule"
                          />
                        </td>
                        <td className="px-3 text-[13px] font-medium text-[var(--text-primary)]">
                          {eleve.nom} {eleve.postnom} {eleve.prenom}
                        </td>
                        <td className="px-3">
                          <Badge variant={eleve.sexe === "M" ? "info" : "neutral"}>
                            {eleve.sexe === "M" ? "Masculin" : "Féminin"}
                          </Badge>
                        </td>
                        <td className="px-3 text-[12px] text-[var(--text-muted)]">
                          {eleve.nom_tuteur || "Non renseigné"}
                        </td>
                        <td className="px-3 text-right">
                          <Button
                            variant="tertiary"
                            size="sm"
                            icon={ExternalLink}
                            iconOnly
                            aria-label="Consulter le dossier de l'élève"
                            onClick={() => {
                              setSelectedEleveId(eleve.id);
                              setCurrentView("eleve-detail");
                              onClose();
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "cours" && (
          <div className="space-y-3">
            {courses.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="Aucun cours rattaché"
                description="Aucun cours n'est encore rattaché à cette classe."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {courses.map((cours) => {
                  const prof = (data?.enseignants || []).find(
                    (t) => t.id === cours.enseignant_id
                  );
                  return (
                    <div
                      key={cours.id}
                      className="p-3 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] font-mono text-[var(--text-muted)]">
                            {cours.code || "COURS"}
                          </span>
                          <Badge variant="info">
                            Coeff {cours.ponderation || cours.coefficient || 1}
                          </Badge>
                        </div>
                        <h5 className="text-[14px] font-semibold text-[var(--text-primary)]">{cours.nom}</h5>
                        <p className="text-[12px] text-[var(--text-muted)]">
                          Enseignant : {prof ? `${prof.nom} ${prof.prenom}` : "Non assigné"}
                        </p>
                      </div>
                      {cours.volume_horaire && (
                        <Badge variant="neutral">{cours.volume_horaire} h/sem</Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "titulaires" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Historique des titulaires
              </h4>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onAssignTitulaire(targetClass)}
              >
                Changer de titulaire
              </Button>
            </div>
            {!targetClass.titulaire_historique ||
            targetClass.titulaire_historique.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="Aucun historique"
                description="Aucun changement de titulaire enregistré."
              />
            ) : (
              <div className="space-y-2">
                {targetClass.titulaire_historique.map((th, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-[14px] font-medium text-[var(--text-primary)]">
                        {th.prof_nom}
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
                        {formatDateFR(th.date_debut)} →{" "}
                        {th.date_fin ? formatDateFR(th.date_fin) : "En cours"}
                        {th.motif ? ` • ${th.motif}` : ""}
                      </div>
                    </div>
                    <Badge variant={!th.date_fin ? "success" : "neutral"}>
                      {!th.date_fin ? "Actuel" : "Terminé"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "salles" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Historique des salles
              </h4>
              <Button variant="secondary" size="sm" onClick={() => onAssignRoom(targetClass)}>
                Changer de salle
              </Button>
            </div>
            {!targetClass.salle_historique || targetClass.salle_historique.length === 0 ? (
              <EmptyState
                icon={MapPin}
                title="Aucun historique"
                description="Aucune salle enregistrée dans l'historique."
              />
            ) : (
              <div className="space-y-2">
                {targetClass.salle_historique.map((sh, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-[14px] font-medium text-[var(--text-primary)]">
                        {sh.salle_nom}
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
                        {formatDateFR(sh.date_debut)} →{" "}
                        {sh.date_fin ? formatDateFR(sh.date_fin) : "En cours"}
                        {sh.motif ? ` • ${sh.motif}` : ""}
                      </div>
                    </div>
                    <Badge variant={!sh.date_fin ? "success" : "neutral"}>
                      {!sh.date_fin ? "Actuelle" : "Précédente"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "audit" && (
          <div className="space-y-2">
            {!targetClass.modification_historique ||
            targetClass.modification_historique.length === 0 ? (
              <EmptyState
                icon={History}
                title="Aucune entrée"
                description="Aucune modification enregistrée dans le journal d'audit."
              />
            ) : (
              targetClass.modification_historique.map((mod, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[13px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[var(--text-primary)]">{mod.action}</span>
                    <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                      {formatDateFR(mod.date)}
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-1">{mod.details}</p>
                  <span className="text-[12px] text-[var(--text-muted)] block mt-0.5">
                    Par : {mod.auteur || "Administration"}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
