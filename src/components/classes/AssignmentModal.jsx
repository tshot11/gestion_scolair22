import React, { useState, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { AlertTriangle, Check } from "lucide-react";
import { Modal, Button, Select, Input, RequiredFieldsNotice, Badge } from "../ui";

export function AssignmentModal({ isOpen, onClose, initialClass = null, initialRoom = null }) {
  const { data, assignClassRoom, showToast, currentUser } = useApp();

  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [motif, setMotif] = useState("Affectation officielle d'espace pédagogique");
  const [overrideWarning, setOverrideWarning] = useState(false);

  useEffect(() => {
    if (initialClass) {
      setSelectedClassId(String(initialClass.id));
      setSelectedRoomId(initialClass.salle_id ? String(initialClass.salle_id) : "");
    } else if (initialRoom) {
      setSelectedRoomId(String(initialRoom.id));
      const occupyingClass = (data?.classes || []).find(
        (c) => c.salle_id === initialRoom.id && c.statut === "active"
      );
      setSelectedClassId(occupyingClass ? String(occupyingClass.id) : "");
    } else {
      setSelectedClassId("");
      setSelectedRoomId("");
    }
    setOverrideWarning(false);
  }, [initialClass, initialRoom, isOpen, data?.classes]);

  const classes = data?.classes || [];
  const salles = data?.salles || [];

  const targetClass = classes.find((c) => c.id === Number(selectedClassId));
  const targetRoom = salles.find((s) => s.id === Number(selectedRoomId));

  const classStudentsCount = targetClass
    ? (data?.eleves || []).filter((e) => e.classe_id === targetClass.id && e.statut !== "inactif").length
    : 0;

  const warnings = [];
  if (targetClass && targetRoom) {
    if (targetRoom.etat === "maintenance" || targetRoom.etat === "hors_service") {
      warnings.push(`La salle ${targetRoom.nom} est en état de maintenance (${targetRoom.etat}).`);
    }

    if (targetRoom.capacite_max < classStudentsCount) {
      warnings.push(
        `Capacité insuffisante : la salle offre ${targetRoom.capacite_max} places pour un effectif actuel de ${classStudentsCount} élèves (+${classStudentsCount - targetRoom.capacite_max} en sureffectif).`
      );
    }

    const otherClasses = classes.filter(
      (c) => c.salle_id === targetRoom.id && c.id !== targetClass.id && c.statut === "active"
    );
    if (otherClasses.length > 0) {
      warnings.push(
        `Cette salle est déjà assignée à la classe ${otherClasses.map((c) => c.nom).join(", ")}. Cette action créera une salle partagée.`
      );
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedClassId) {
      showToast("Veuillez sélectionner une classe.", "warning");
      return;
    }

    if (warnings.length > 0 && !overrideWarning) {
      showToast("Veuillez cocher la confirmation d'affectation malgré les avertissements.", "warning");
      return;
    }

    assignClassRoom(
      Number(selectedClassId),
      selectedRoomId ? Number(selectedRoomId) : null,
      motif,
      currentUser?.first_name || "Administration"
    );

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Affectation classe et salle pédagogique"
      subtitle="Attribution des espaces physiques avec contrôle de capacité"
      size="md"
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" form="assignment-modal-form" variant="primary" icon={Check}>
            Confirmer l&apos;affectation
          </Button>
        </>
      }
    >
      <form id="assignment-modal-form" onSubmit={handleSubmit} className="space-y-4">
        <RequiredFieldsNotice />

        <Select
          label="Classe pédagogique"
          required
          value={selectedClassId}
          onChange={(e) => setSelectedClassId(e.target.value)}
        >
          <option value="">-- Sélectionner une classe --</option>
          {classes.map((cls) => (
            <option key={cls.id} value={cls.id}>
              {cls.nom} ({cls.code}) — {cls.cycle}
            </option>
          ))}
        </Select>

        <Select
          label="Salle physique attribuée"
          value={selectedRoomId}
          onChange={(e) => setSelectedRoomId(e.target.value)}
        >
          <option value="">-- Aucune salle (Retirer l&apos;affectation actuelle) --</option>
          {salles.map((salle) => (
            <option key={salle.id} value={salle.id}>
              {salle.nom} ({salle.code}) — Capacité : {salle.capacite_max || salle.capacite} places — {salle.batiment}
            </option>
          ))}
        </Select>

        {targetClass && targetRoom && (
          <div className="p-4 rounded-[8px] bg-[#F9FAFB] border border-[#E5E7EB] space-y-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-medium text-[#374151]">Vérification de concordance</span>
              <Badge variant={targetRoom.capacite_max >= classStudentsCount ? "success" : "error"}>
                <span className="tabular-nums">
                  {classStudentsCount} élèves / {targetRoom.capacite_max} places
                </span>
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div className="p-3 rounded-[6px] bg-white border border-[#E5E7EB] space-y-0.5">
                <span className="text-[12px] text-[#6B7280] block">Classe</span>
                <span className="font-semibold text-[#111827] truncate block">{targetClass.nom}</span>
                <span className="text-[12px] text-[#6B7280] tabular-nums">
                  Effectif : {classStudentsCount} élèves
                </span>
              </div>

              <div className="p-3 rounded-[6px] bg-white border border-[#E5E7EB] space-y-0.5">
                <span className="text-[12px] text-[#6B7280] block">Salle</span>
                <span className="font-semibold text-[#111827] truncate block">{targetRoom.nom}</span>
                <span className="text-[12px] text-[#065F46] tabular-nums">
                  Capacité : {targetRoom.capacite_max} places
                </span>
              </div>
            </div>
          </div>
        )}

        {warnings.length > 0 && (
          <div className="p-4 rounded-[8px] bg-[#FFFBEB] border border-[#FDE68A] space-y-2.5">
            <div className="flex items-center gap-2 text-[#92400E] font-semibold text-[13px]">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Avertissements de compatibilité ({warnings.length})</span>
            </div>

            <ul className="space-y-1 text-[12px] text-[#92400E] pl-5 list-disc">
              {warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>

            <label className="flex items-start gap-2 pt-2 border-t border-[#FDE68A] cursor-pointer">
              <input
                type="checkbox"
                checked={overrideWarning}
                onChange={(e) => setOverrideWarning(e.target.checked)}
                className="mt-0.5 rounded border-[#D1D5DB] text-[#1D4ED8] focus:ring-[#1D4ED8]"
              />
              <span className="text-[12px] text-[#92400E] font-medium">
                Je valide cette affectation malgré les avertissements indiqués.
              </span>
            </label>
          </div>
        )}

        <Input
          label="Motif de l'affectation (audit)"
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
          placeholder="Ex : Réorganisation des salles du 1er trimestre"
        />
      </form>
    </Modal>
  );
}
