import React, { useState, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { CheckCircle2 } from "lucide-react";
import { Modal, Input, Select, Textarea, Button, RequiredFieldsNotice } from "../ui";

export function RoomModal({ isOpen, onClose, editingRoom = null }) {
  const { data, addRoom, updateRoom, showToast } = useApp();

  const typesSalles = data?.typesSalles || [];

  const [formData, setFormData] = useState({
    code: "",
    nom: "",
    type: "Salle de classe ordinaire",
    type_id: 1,
    batiment: "Bâtiment Principal A",
    etage: "Rez-de-chaussée",
    porte: "Porte 01",
    localisation: "",
    longueur: 8.5,
    largeur: 6.0,
    hauteur: 3.0,
    surface: 51.0,
    places_assises: 40,
    capacite: 40,
    capacite_max: 40,
    etat: "bon_etat",
    disponible: true,
    description: "",
  });

  useEffect(() => {
    if (editingRoom) {
      setFormData({
        code: editingRoom.code || "",
        nom: editingRoom.nom || "",
        type: editingRoom.type || "Salle de classe ordinaire",
        type_id: editingRoom.type_id || 1,
        batiment: editingRoom.batiment || "Bâtiment Principal A",
        etage: editingRoom.etage || "Rez-de-chaussée",
        porte: editingRoom.porte || "Porte 01",
        localisation: editingRoom.localisation || "",
        longueur: editingRoom.longueur || 8.5,
        largeur: editingRoom.largeur || 6.0,
        hauteur: editingRoom.hauteur || 3.0,
        surface:
          editingRoom.surface ||
          Number(((editingRoom.longueur || 8.5) * (editingRoom.largeur || 6.0)).toFixed(2)),
        places_assises: editingRoom.places_assises || editingRoom.capacite || 40,
        capacite: editingRoom.capacite || 40,
        capacite_max: editingRoom.capacite_max || editingRoom.capacite || 40,
        etat: editingRoom.etat || "bon_etat",
        disponible: editingRoom.disponible !== undefined ? editingRoom.disponible : true,
        description: editingRoom.description || "",
      });
    } else {
      const nextNum =
        ((data?.salles || []).length > 0
          ? Math.max(...(data?.salles || []).map((s) => s.id))
          : 0) + 1;
      setFormData({
        code: `A-${100 + nextNum}`,
        nom: "",
        type: "Salle de classe ordinaire",
        type_id: 1,
        batiment: "Bâtiment Principal A",
        etage: "Rez-de-chaussée",
        porte: `Porte ${String(nextNum).padStart(2, "0")}`,
        localisation: "Aile Ouest",
        longueur: 8.5,
        largeur: 6.0,
        hauteur: 3.0,
        surface: 51.0,
        places_assises: 40,
        capacite: 40,
        capacite_max: 40,
        etat: "bon_etat",
        disponible: true,
        description: "",
      });
    }
  }, [editingRoom, isOpen]);

  if (!isOpen) return null;

  const handleDimensionChange = (field, value) => {
    const num = Number(value) || 0;
    setFormData((prev) => {
      const updated = { ...prev, [field]: num };
      const surf = Number((updated.longueur * updated.largeur).toFixed(2));
      return { ...updated, surface: surf };
    });
  };

  const handleTypeChange = (typeId) => {
    const tId = Number(typeId);
    const selectedType = typesSalles.find((t) => t.id === tId);
    setFormData((prev) => ({
      ...prev,
      type_id: tId,
      type: selectedType?.nom || prev.type,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.nom.trim()) {
      showToast("Veuillez renseigner le nom de la salle", "error");
      return;
    }

    const payload = {
      ...formData,
      longueur: Number(formData.longueur),
      largeur: Number(formData.largeur),
      hauteur: Number(formData.hauteur),
      surface: Number(formData.surface),
      places_assises: Number(formData.places_assises),
      capacite: Number(formData.capacite_max),
      capacite_max: Number(formData.capacite_max),
    };

    if (editingRoom) {
      updateRoom(editingRoom.id, payload, "Modification des spécifications de la salle");
    } else {
      addRoom(payload);
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingRoom ? "Modifier la salle pédagogique" : "Ajouter une salle physique"}
      subtitle="Spécifications techniques, bâtiment, surface et capacité."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" form="room-modal-form" variant="primary" icon={CheckCircle2}>
            {editingRoom ? "Enregistrer les modifications" : "Créer la salle"}
          </Button>
        </>
      }
    >
      <form id="room-modal-form" onSubmit={handleSubmit} className="space-y-6">
        <RequiredFieldsNotice />

        <div className="space-y-4">
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            1. Identification de la salle
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Code salle"
              required
              placeholder="Ex : A-101, LAB-SC-01"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            />
            <Input
              label="Nom de la salle"
              required
              containerClassName="sm:col-span-2"
              placeholder="Ex : Salle Patrice Lumumba"
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Type de salle pédagogique"
              value={formData.type_id}
              onChange={(e) => handleTypeChange(e.target.value)}
              options={typesSalles.map((t) => ({ value: String(t.id), label: t.nom }))}
            />
            <Select
              label="Bâtiment"
              value={formData.batiment}
              onChange={(e) => setFormData({ ...formData, batiment: e.target.value })}
              options={[
                { value: "Bâtiment Principal A", label: "Bâtiment Principal A" },
                {
                  value: "Bâtiment B - Éducation de Base",
                  label: "Bâtiment B - Éducation de Base",
                },
                {
                  value: "Bâtiment C - Sciences & Technologies",
                  label: "Bâtiment C - Sciences & Technologies",
                },
                { value: "Bâtiment Administratif", label: "Bâtiment Administratif" },
                { value: "Annexe Maternelle", label: "Annexe Maternelle" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Étage"
              value={formData.etage}
              onChange={(e) => setFormData({ ...formData, etage: e.target.value })}
              options={[
                { value: "Rez-de-chaussée", label: "Rez-de-chaussée" },
                { value: "1er Étage", label: "1er Étage" },
                { value: "2ème Étage", label: "2ème Étage" },
                { value: "Sous-sol", label: "Sous-sol" },
              ]}
            />
            <Input
              label="Porte / Numéro"
              placeholder="Ex : Porte 01"
              value={formData.porte}
              onChange={(e) => setFormData({ ...formData, porte: e.target.value })}
            />
            <Input
              label="Localisation précise"
              placeholder="Ex : Aile Ouest"
              value={formData.localisation}
              onChange={(e) => setFormData({ ...formData, localisation: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-[var(--border-hairline)]">
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            2. Dimensions métriques et surface
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input
              label="Longueur (m)"
              type="number"
              step="0.1"
              min="1"
              max="50"
              value={formData.longueur}
              onChange={(e) => handleDimensionChange("longueur", e.target.value)}
            />
            <Input
              label="Largeur (m)"
              type="number"
              step="0.1"
              min="1"
              max="50"
              value={formData.largeur}
              onChange={(e) => handleDimensionChange("largeur", e.target.value)}
            />
            <Input
              label="Hauteur (m)"
              type="number"
              step="0.1"
              min="1"
              max="10"
              value={formData.hauteur}
              onChange={(e) => handleDimensionChange("hauteur", e.target.value)}
            />
            <Input
              label="Surface (m²)"
              type="number"
              readOnly
              value={formData.surface}
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-[var(--border-hairline)]">
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            3. Capacité et état opérationnel
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Places assises"
              type="number"
              min="1"
              max="200"
              value={formData.places_assises}
              onChange={(e) =>
                setFormData({ ...formData, places_assises: Number(e.target.value) })
              }
            />
            <Input
              label="Capacité maximale"
              type="number"
              required
              min="1"
              max="200"
              value={formData.capacite_max}
              onChange={(e) =>
                setFormData({ ...formData, capacite_max: Number(e.target.value) })
              }
            />
            <Select
              label="État physique"
              value={formData.etat}
              onChange={(e) => setFormData({ ...formData, etat: e.target.value })}
              options={[
                { value: "bon_etat", label: "Bon état (opérationnelle)" },
                { value: "a_surveiller", label: "À surveiller" },
                { value: "maintenance", label: "En maintenance" },
                { value: "a_renover", label: "À rénover" },
                { value: "hors_service", label: "Hors service" },
              ]}
            />
          </div>

          <Textarea
            label="Description et équipements initiaux"
            rows={2}
            placeholder="Ventilation, orientation, matériel installé..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>
      </form>
    </Modal>
  );
}
