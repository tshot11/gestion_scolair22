import React, { useState, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Modal, Select, Input, Button, RequiredFieldsNotice } from "../ui";

export function AssignmentManagerModal({
  isOpen,
  onClose,
  targetClass = null,
  targetRoom = null,
  type = "room",
}) {
  const { data, assignClassRoom, updateClass, showToast, currentUser } = useApp();

  const [selectedClassId, setSelectedClassId] = useState(targetClass?.id || "");
  const [selectedRoomId, setSelectedRoomId] = useState(
    targetClass?.salle_id || targetRoom?.id || ""
  );
  const [selectedProfId, setSelectedProfId] = useState(targetClass?.prof_id || "");
  const [motif, setMotif] = useState("Réorganisation pédagogique");

  const classes = data?.classes || [];
  const salles = data?.salles || [];
  const enseignants = data?.enseignants || [];

  useEffect(() => {
    if (targetClass) {
      setSelectedClassId(targetClass.id);
      setSelectedRoomId(targetClass.salle_id || "");
      setSelectedProfId(targetClass.prof_id || "");
    }
  }, [targetClass]);

  useEffect(() => {
    if (targetRoom && !targetClass) {
      setSelectedRoomId(targetRoom.id);
    }
  }, [targetRoom, targetClass]);

  if (!isOpen) return null;

  const currentSelectedClass = classes.find((c) => c.id === Number(selectedClassId));
  const currentSelectedRoom = salles.find((s) => s.id === Number(selectedRoomId));

  const classStudentsCount = currentSelectedClass
    ? (data?.eleves || []).filter((e) => e.classe_id === currentSelectedClass.id).length
    : 0;

  const isRoomOverloaded =
    currentSelectedRoom && currentSelectedRoom.capacite_max < classStudentsCount;

  const isRoomInMaintenance =
    currentSelectedRoom &&
    (currentSelectedRoom.etat === "maintenance" ||
      currentSelectedRoom.etat === "hors_service");

  const otherClassesInRoom =
    currentSelectedRoom &&
    classes.filter(
      (c) =>
        c.salle_id === currentSelectedRoom.id &&
        c.id !== Number(selectedClassId) &&
        c.statut === "active"
    );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedClassId) {
      showToast("Veuillez sélectionner une classe", "error");
      return;
    }

    if (type === "room" || type === "both") {
      assignClassRoom(
        selectedClassId,
        selectedRoomId,
        motif,
        currentUser?.first_name || "Direction"
      );
    }

    if (type === "titulaire" || type === "both") {
      updateClass(
        selectedClassId,
        { prof_id: selectedProfId ? Number(selectedProfId) : null },
        motif
      );
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        type === "titulaire"
          ? "Affectation du titulaire de classe"
          : type === "room"
          ? "Affectation de salle pédagogique"
          : "Affectation classe et espace"
      }
      subtitle="Gestion des ressources avec contrôle de capacité."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" form="assign-manager-form" variant="primary" icon={CheckCircle2}>
            Confirmer l&apos;affectation
          </Button>
        </>
      }
    >
      <form id="assign-manager-form" onSubmit={handleSubmit} className="space-y-4">
        <RequiredFieldsNotice />

        <div>
          <Select
            label="Classe pédagogique cible"
            required
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            options={[
              { value: "", label: "Choisir une classe..." },
              ...classes.map((cls) => ({
                value: String(cls.id),
                label: `${cls.nom} (${cls.cycle})`,
              })),
            ]}
          />
          {currentSelectedClass && (
            <p className="text-[12px] text-[var(--text-muted)] mt-1 tabular-nums">
              Effectif actuel :{" "}
              <strong className="font-medium text-[var(--text-primary)]">{classStudentsCount} élèves</strong>
            </p>
          )}
        </div>

        {(type === "room" || type === "both") && (
          <Select
            label="Salle physique à affecter"
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            options={[
              { value: "", label: "Aucune salle (désaffecter)" },
              ...salles.map((s) => ({
                value: String(s.id),
                label: `${s.nom} (${s.code}) — ${s.capacite_max} places [${s.batiment}]`,
              })),
            ]}
          />
        )}

        {(type === "titulaire" || type === "both") && (
          <Select
            label="Enseignant titulaire à nommer"
            value={selectedProfId}
            onChange={(e) => setSelectedProfId(e.target.value)}
            options={[
              { value: "", label: "Aucun titulaire (vacant)" },
              ...enseignants.map((ens) => ({
                value: String(ens.id),
                label: `${ens.nom} ${ens.prenom}`,
              })),
            ]}
          />
        )}

        {isRoomOverloaded && (
          <div className="p-3 rounded-[6px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-[var(--status-error-text)] text-[13px] flex items-start gap-2">
            <AlertTriangle className="w-[18px] h-[18px] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <strong className="font-semibold block">Risque de surcharge d&apos;effectif</strong>
              <span className="text-[12px]">
                La salle offre {currentSelectedRoom.capacite_max} places alors que la classe
                compte {classStudentsCount} élèves.
              </span>
            </div>
          </div>
        )}

        {isRoomInMaintenance && (
          <div className="p-3 rounded-[6px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] text-[var(--status-warning-text)] text-[13px] flex items-start gap-2">
            <AlertTriangle className="w-[18px] h-[18px] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <strong className="font-semibold block">Salle en maintenance</strong>
              <span className="text-[12px]">
                Cette salle est signalée en état &laquo; {currentSelectedRoom.etat} &raquo;.
              </span>
            </div>
          </div>
        )}

        {otherClassesInRoom && otherClassesInRoom.length > 0 && (
          <div className="p-3 rounded-[6px] bg-[var(--status-info-bg)] border border-[var(--status-info-border)] text-[var(--status-info-text)] text-[13px] flex items-start gap-2">
            <Info className="w-[18px] h-[18px] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <strong className="font-semibold block">Espace partagé</strong>
              <span className="text-[12px]">
                Également affectée à : {otherClassesInRoom.map((c) => c.nom).join(", ")}.
              </span>
            </div>
          </div>
        )}

        <Input
          label="Motif de l'affectation"
          placeholder="Ex : Rentrée scolaire, réorganisation..."
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
        />
      </form>
    </Modal>
  );
}
