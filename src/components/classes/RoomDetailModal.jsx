import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Wrench,
  History,
  BookOpen,
  Layers,
  Plus,
  Trash2,
  Edit,
  Printer,
} from "lucide-react";
import {
  Modal,
  ConfirmDeleteModal,
  Tabs,
  Badge,
  Button,
  Input,
  Select,
  EmptyState,
  RequiredFieldsNotice,
} from "../ui";
import { formatDateFR } from "../../utils/format";

export function RoomDetailModal({
  isOpen,
  onClose,
  roomId,
  onEditRoom,
  onAssignClass,
}) {
  const {
    data,
    getRoomStats,
    addRoomEquipment,
    updateRoomEquipment,
    deleteRoomEquipment,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState("equipements");
  const [isAddEquipModalOpen, setIsAddEquipModalOpen] = useState(false);
  const [editingEquip, setEditingEquip] = useState(null);
  const [equipToDelete, setEquipToDelete] = useState(null);
  const [equipForm, setEquipForm] = useState({
    nom: "",
    quantite: 1,
    etat: "Bon",
    observation: "",
  });

  if (!isOpen || !roomId) return null;

  const targetRoom = (data?.salles || []).find((s) => s.id === Number(roomId));
  if (!targetRoom) return null;

  const roomStats = getRoomStats(roomId);
  const assignedClasses = (data?.classes || []).filter(
    (c) => c.salle_id === targetRoom.id && c.statut === "active"
  );
  const equipements = targetRoom.equipements || [];
  const historique = targetRoom.historique || [];

  const handleOpenAddEquip = () => {
    setEditingEquip(null);
    setEquipForm({ nom: "", quantite: 1, etat: "Bon", observation: "" });
    setIsAddEquipModalOpen(true);
  };

  const handleOpenEditEquip = (eq) => {
    setEditingEquip(eq);
    setEquipForm({
      nom: eq.nom,
      quantite: eq.quantite,
      etat: eq.etat,
      observation: eq.observation || "",
    });
    setIsAddEquipModalOpen(true);
  };

  const handleSaveEquipment = (e) => {
    e.preventDefault();
    if (!equipForm.nom.trim()) {
      showToast("Veuillez saisir le nom de l'équipement", "error");
      return;
    }

    if (editingEquip) {
      updateRoomEquipment(targetRoom.id, editingEquip.id, equipForm);
    } else {
      addRoomEquipment(targetRoom.id, equipForm);
    }

    setIsAddEquipModalOpen(false);
  };

  const handleConfirmDeleteEquipment = () => {
    if (!equipToDelete) return;
    deleteRoomEquipment(targetRoom.id, equipToDelete.id);
    setEquipToDelete(null);
  };

  const handlePrintInventory = () => {
    showToast("Impression de la fiche d'inventaire générée", "info");
    window.print();
  };

  const etatBadgeVariant =
    targetRoom.etat === "bon_etat"
      ? "success"
      : targetRoom.etat === "maintenance" || targetRoom.etat === "hors_service"
      ? "error"
      : "warning";

  const etatLabel =
    targetRoom.etat === "bon_etat"
      ? "Bon état"
      : targetRoom.etat === "maintenance"
      ? "En maintenance"
      : targetRoom.etat === "hors_service"
      ? "Hors service"
      : "À surveiller";

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={targetRoom.nom}
        subtitle={`${targetRoom.type} • ${targetRoom.batiment} • ${targetRoom.etage}${
          targetRoom.porte ? ` • ${targetRoom.porte}` : ""
        }`}
        maxWidth="max-w-[840px]"
        footer={
          <>
            <div className="flex items-center gap-2">
              <Badge variant={etatBadgeVariant}>{etatLabel}</Badge>
              <span className="text-[12px] font-mono text-[var(--text-muted)]">{targetRoom.code}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" icon={Edit} onClick={() => onEditRoom(targetRoom)}>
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
              <span className="text-[12px] text-[var(--text-muted)] block">Surface</span>
              <div className="text-[16px] font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                {targetRoom.surface} m²
              </div>
              <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                {targetRoom.longueur}m × {targetRoom.largeur}m
              </span>
            </div>

            <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
              <span className="text-[12px] text-[var(--text-muted)] block">Capacité</span>
              <div className="text-[16px] font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                {targetRoom.capacite_max} places
              </div>
              <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                {roomStats?.surface_par_eleve} m² / élève
              </span>
            </div>

            <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
              <span className="text-[12px] text-[var(--text-muted)] block">Occupation</span>
              <div className="text-[16px] font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                {assignedClasses.length} classe(s)
              </div>
              <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                {roomStats?.totalStudentsOccupying || 0} élèves
              </span>
            </div>

            <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
              <span className="text-[12px] text-[var(--text-muted)] block">Matériel</span>
              <div className="text-[16px] font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                {roomStats?.equipementsCount || 0} unités
              </div>
              <span className="text-[12px] text-[var(--status-success-text)] tabular-nums">
                {roomStats?.equipementsEnBonEtat || 0} en bon état
              </span>
            </div>
          </div>

          <Tabs
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={[
              {
                id: "equipements",
                label: "Équipements",
                icon: Wrench,
                count: equipements.length,
              },
              {
                id: "classes",
                label: "Classes affectées",
                icon: BookOpen,
                count: assignedClasses.length,
              },
              { id: "historique", label: "Historique", icon: History },
              { id: "technique", label: "Fiche technique", icon: Layers },
            ]}
          />

          {activeTab === "equipements" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-[14px] font-semibold text-[var(--text-primary)]">
                  Matériel didactique et mobilier
                </h4>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Printer}
                    onClick={handlePrintInventory}
                  >
                    Imprimer fiche
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Plus}
                    onClick={handleOpenAddEquip}
                  >
                    Ajouter équipement
                  </Button>
                </div>
              </div>

              {equipements.length === 0 ? (
                <EmptyState
                  icon={Wrench}
                  title="Aucun équipement"
                  description="Aucun matériel consigné dans cette salle pour le moment."
                  action={
                    <Button variant="secondary" size="sm" icon={Plus} onClick={handleOpenAddEquip}>
                      Ajouter un matériel
                    </Button>
                  }
                />
              ) : (
                <div className="border border-[var(--border-hairline)] rounded-none overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                      <tr>
                        <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">
                          Désignation
                        </th>
                        <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)] text-right">
                          Qté
                        </th>
                        <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">
                          État
                        </th>
                        <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">
                          Date d&apos;ajout
                        </th>
                        <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">
                          Observations
                        </th>
                        <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)] text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {equipements.map((eq) => (
                        <tr key={eq.id} className="h-10 hover:bg-[var(--bg-subtle)] transition-colors">
                          <td className="px-3 text-[13px] font-medium text-[var(--text-primary)]">
                            {eq.nom}
                          </td>
                          <td className="px-3 text-[13px] text-right tabular-nums text-[var(--text-secondary)]">
                            {eq.quantite}
                          </td>
                          <td className="px-3">
                            <Badge
                              variant={
                                eq.etat === "Bon"
                                  ? "success"
                                  : eq.etat === "À surveiller"
                                  ? "warning"
                                  : "error"
                              }
                            >
                              {eq.etat}
                            </Badge>
                          </td>
                          <td className="px-3 text-[12px] text-[var(--text-muted)] tabular-nums">
                            {formatDateFR(eq.date_ajout || "2025-08-20")}
                          </td>
                          <td className="px-3 text-[12px] text-[var(--text-muted)]">
                            {eq.observation || "—"}
                          </td>
                          <td className="px-3 text-right space-x-1">
                            <Button
                              variant="tertiary"
                              size="sm"
                              icon={Edit}
                              iconOnly
                              aria-label="Modifier l'équipement"
                              onClick={() => handleOpenEditEquip(eq)}
                            />
                            <Button
                              variant="tertiary"
                              size="sm"
                              icon={Trash2}
                              iconOnly
                              aria-label="Supprimer l'équipement"
                              onClick={() => setEquipToDelete(eq)}
                              className="text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)]"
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

          {activeTab === "classes" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[14px] font-semibold text-[var(--text-primary)]">
                  Classes occupant cet espace
                </h4>
                <Button variant="secondary" size="sm" onClick={() => onAssignClass(targetRoom)}>
                  Affecter une classe
                </Button>
              </div>
              {assignedClasses.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="Aucune classe affectée"
                  description="Aucune classe pédagogique n'occupe cette salle actuellement."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {assignedClasses.map((cls) => {
                    const stCount = (data?.eleves || []).filter(
                      (e) => e.classe_id === cls.id
                    ).length;
                    const titulaire = (data?.enseignants || []).find(
                      (t) => t.id === cls.prof_id
                    );
                    return (
                      <div
                        key={cls.id}
                        className="p-3 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[12px] text-[var(--text-muted)] block">{cls.cycle}</span>
                            <h5 className="text-[14px] font-semibold text-[var(--text-primary)]">
                              {cls.nom}
                            </h5>
                          </div>
                          <Badge variant="success">{stCount} élèves</Badge>
                        </div>
                        <p className="text-[12px] text-[var(--text-muted)]">
                          Titulaire :{" "}
                          {titulaire ? `${titulaire.nom} ${titulaire.prenom}` : "Non assigné"}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "historique" && (
            <div className="space-y-2">
              {historique.length === 0 ? (
                <EmptyState
                  icon={History}
                  title="Aucune affectation passée"
                  description="L'historique des occupations de cette salle apparaîtra ici."
                />
              ) : (
                historique.map((h, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[13px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[var(--text-primary)]">{h.classe_nom}</span>
                      <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                        {formatDateFR(h.date_debut)} →{" "}
                        {h.date_fin ? formatDateFR(h.date_fin) : "En cours"}
                      </span>
                    </div>
                    <p className="text-[12px] text-[var(--text-secondary)] mt-1">
                      Motif : {h.motif || "Affectation pédagogique"}
                    </p>
                    <span className="text-[12px] text-[var(--text-muted)] block mt-0.5">
                      Par : {h.modifie_par || "Direction"}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "technique" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
              <div className="p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2">
                <h5 className="font-semibold text-[var(--text-primary)]">Données métriques</h5>
                <div className="space-y-1.5 tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Longueur :</span>
                    <span className="font-medium text-[var(--text-primary)]">{targetRoom.longueur} m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Largeur :</span>
                    <span className="font-medium text-[var(--text-primary)]">{targetRoom.largeur} m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Hauteur :</span>
                    <span className="font-medium text-[var(--text-primary)]">{targetRoom.hauteur} m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Surface :</span>
                    <span className="font-medium text-[var(--text-primary)]">{targetRoom.surface} m²</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Volume aéré :</span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {(targetRoom.surface * (targetRoom.hauteur || 3.0)).toFixed(1)} m³
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2">
                <h5 className="font-semibold text-[var(--text-primary)]">Normes et sécurité</h5>
                <div className="space-y-1.5 tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Places assises :</span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {targetRoom.places_assises} places
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Ratio actuel :</span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {roomStats?.surface_par_eleve} m² / élève
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Norme minimale :</span>
                    <span className="font-medium text-[var(--text-primary)]">1.30 m² / élève</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Issue de secours :</span>
                    <Badge variant="success">Conforme</Badge>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={isAddEquipModalOpen}
        onClose={() => setIsAddEquipModalOpen(false)}
        title={editingEquip ? "Modifier l'équipement" : "Ajouter un équipement"}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddEquipModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" form="equip-modal-form" variant="primary">
              Enregistrer
            </Button>
          </>
        }
      >
        <form id="equip-modal-form" onSubmit={handleSaveEquipment} className="space-y-4">
          <RequiredFieldsNotice />
          <Input
            label="Désignation du matériel"
            required
            placeholder="Ex : Bancs-pupitres, vidéoprojecteur..."
            value={equipForm.nom}
            onChange={(e) => setEquipForm({ ...equipForm, nom: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Quantité"
              type="number"
              min="1"
              max="1000"
              value={equipForm.quantite}
              onChange={(e) =>
                setEquipForm({ ...equipForm, quantite: Number(e.target.value) })
              }
            />
            <Select
              label="État"
              value={equipForm.etat}
              onChange={(e) => setEquipForm({ ...equipForm, etat: e.target.value })}
              options={[
                { value: "Bon", label: "Bon état" },
                { value: "À surveiller", label: "À surveiller" },
                { value: "En panne", label: "En panne" },
                { value: "À remplacer", label: "À remplacer" },
              ]}
            />
          </div>
          <Input
            label="Observations"
            placeholder="Ex : Structure métallique, réf..."
            value={equipForm.observation}
            onChange={(e) => setEquipForm({ ...equipForm, observation: e.target.value })}
          />
        </form>
      </Modal>

      <ConfirmDeleteModal
        isOpen={Boolean(equipToDelete)}
        onClose={() => setEquipToDelete(null)}
        onConfirm={handleConfirmDeleteEquipment}
        title="Retirer l'équipement"
        objectName={equipToDelete?.nom}
        description="Cet équipement sera retiré de l'inventaire de la salle."
      />
    </>
  );
}
