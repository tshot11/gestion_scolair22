import React, { useState, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Modal, Input, Select, Textarea, Button, RequiredFieldsNotice } from "../ui";

export function ClassModal({ isOpen, onClose, editingClass = null }) {
  const { data, addClass, updateClass, showToast } = useApp();

  const [formData, setFormData] = useState({
    nom: "",
    code: "",
    division: "A",
    cycle_id: 4,
    niveau_id: 12,
    option_id: "",
    section: "Scientifique",
    filiere: "",
    capacite_recommandee: 35,
    seuil_alerte: 40,
    capacite_max: 45,
    prof_id: "",
    salle_id: "",
    statut: "active",
    description: "",
    annee_scolaire: data?.ecoleConfig?.annee_courante || "2025-2026",
  });

  const cycles = data?.cycles || [];
  const niveaux = data?.niveaux || [];
  const options = data?.options || [];
  const enseignants = data?.enseignants || [];
  const salles = data?.salles || [];

  const filteredNiveaux = niveaux.filter(
    (n) => !formData.cycle_id || Number(n.cycle_id) === Number(formData.cycle_id)
  );

  useEffect(() => {
    if (editingClass) {
      setFormData({
        nom: editingClass.nom || "",
        code: editingClass.code || "",
        division: editingClass.division || "A",
        cycle_id: editingClass.cycle_id || 4,
        niveau_id: editingClass.niveau_id || filteredNiveaux[0]?.id || 1,
        option_id: editingClass.option_id || "",
        section: editingClass.section || "Générale",
        filiere: editingClass.filiere || "",
        capacite_recommandee: editingClass.capacite_recommandee || 35,
        seuil_alerte: editingClass.seuil_alerte || 40,
        capacite_max: editingClass.capacite_max || editingClass.capacite || 45,
        prof_id: editingClass.prof_id || "",
        salle_id: editingClass.salle_id || "",
        statut: editingClass.statut || "active",
        description: editingClass.description || "",
        annee_scolaire:
          editingClass.annee_scolaire || data?.ecoleConfig?.annee_courante || "2025-2026",
      });
    } else {
      const defaultCycle = cycles[3] || cycles[0] || { id: 4, nom: "Humanités" };
      const defaultNiveau =
        filteredNiveaux[0] || niveaux[0] || { id: 12, nom: "1ère Humanités" };
      setFormData({
        nom: "",
        code: "",
        division: "A",
        cycle_id: defaultCycle.id,
        niveau_id: defaultNiveau.id,
        option_id: "",
        section: "Scientifique",
        filiere: "",
        capacite_recommandee:
          data?.normesPedagogiques?.capacite_recommandee_defaut || 35,
        seuil_alerte: data?.normesPedagogiques?.seuil_alerte_defaut || 40,
        capacite_max: data?.normesPedagogiques?.capacite_max_defaut || 45,
        prof_id: "",
        salle_id: "",
        statut: "active",
        description: "",
        annee_scolaire: data?.ecoleConfig?.annee_courante || "2025-2026",
      });
    }
  }, [editingClass, isOpen]);

  if (!isOpen) return null;

  const handleCycleChange = (cycleId) => {
    const cId = Number(cycleId);
    const selectedCycle = cycles.find((c) => c.id === cId);
    const matchedNiveaux = niveaux.filter((n) => Number(n.cycle_id) === cId);
    const firstNiveau = matchedNiveaux[0] || null;

    setFormData((prev) => ({
      ...prev,
      cycle_id: cId,
      cycle: selectedCycle?.nom || "",
      niveau_id: firstNiveau ? firstNiveau.id : "",
      annee_etude: firstNiveau ? firstNiveau.nom : "",
    }));
  };

  const handleOptionChange = (optionId) => {
    const optId = optionId ? Number(optionId) : null;
    const selectedOpt = options.find((o) => o.id === optId);

    setFormData((prev) => ({
      ...prev,
      option_id: optId,
      section: selectedOpt?.section || prev.section,
      filiere: selectedOpt?.filiere || prev.filiere,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.nom.trim()) {
      showToast("Veuillez saisir un nom pour la classe", "error");
      return;
    }

    const selectedCycle = cycles.find((c) => c.id === Number(formData.cycle_id));
    const selectedNiveau = niveaux.find((n) => n.id === Number(formData.niveau_id));

    const payload = {
      ...formData,
      cycle: selectedCycle?.nom || "Non spécifié",
      annee_etude: selectedNiveau?.nom || "Non spécifié",
      capacite_recommandee: Number(formData.capacite_recommandee),
      seuil_alerte: Number(formData.seuil_alerte),
      capacite_max: Number(formData.capacite_max),
      capacite: Number(formData.capacite_max),
      prof_id: formData.prof_id ? Number(formData.prof_id) : null,
      salle_id: formData.salle_id ? Number(formData.salle_id) : null,
    };

    if (editingClass) {
      updateClass(
        editingClass.id,
        payload,
        "Modification des paramètres de la classe"
      );
    } else {
      addClass(payload);
    }

    onClose();
  };

  const selectedRoomObj = salles.find((s) => s.id === Number(formData.salle_id));
  const roomWarning =
    selectedRoomObj && selectedRoomObj.capacite_max < Number(formData.capacite_max);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingClass ? "Modifier la classe pédagogique" : "Créer une nouvelle classe"}
      subtitle="Structure pédagogique, titulaire et affectation de salle (RDC)"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" form="class-modal-form" variant="primary" icon={CheckCircle2}>
            {editingClass ? "Enregistrer les modifications" : "Créer la classe"}
          </Button>
        </>
      }
    >
      <form id="class-modal-form" onSubmit={handleSubmit} className="space-y-6">
        <RequiredFieldsNotice />

        <div className="space-y-4">
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            1. Identification et nomenclature
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Nom complet de la classe"
              required
              containerClassName="sm:col-span-2"
              placeholder="Ex : 1ère Humanité Scientifique A"
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
            />
            <Input
              label="Code / Référence"
              placeholder="Ex : HUM-1-BIO"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Cycle scolaire"
              value={formData.cycle_id}
              onChange={(e) => handleCycleChange(e.target.value)}
              options={cycles.map((c) => ({ value: String(c.id), label: c.nom }))}
            />
            <Select
              label="Niveau d'étude"
              value={formData.niveau_id}
              onChange={(e) => setFormData({ ...formData, niveau_id: e.target.value })}
              options={filteredNiveaux.map((n) => ({ value: String(n.id), label: n.nom }))}
            />
            <Input
              label="Division / Lettre"
              placeholder="Ex : A, B, C ou Unique"
              value={formData.division}
              onChange={(e) => setFormData({ ...formData, division: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Option (MINEPST / Secondaire)"
              value={formData.option_id || ""}
              onChange={(e) => handleOptionChange(e.target.value)}
              options={[
                { value: "", label: "Aucune / Tronc commun (Primaire / EB)" },
                ...options.map((opt) => ({
                  value: String(opt.id),
                  label: `${opt.nom} (${opt.section})`,
                })),
              ]}
            />
            <Select
              label="Statut de la classe"
              value={formData.statut}
              onChange={(e) => setFormData({ ...formData, statut: e.target.value })}
              options={[
                { value: "active", label: "Active (enseignement en cours)" },
                { value: "inactive", label: "Inactive" },
                { value: "archivee", label: "Archivée" },
              ]}
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-[var(--border-hairline)]">
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            2. Normes d&apos;effectifs et capacités
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Capacité recommandée"
              type="number"
              min="1"
              max="100"
              helperText="Idéal pédagogique"
              value={formData.capacite_recommandee}
              onChange={(e) =>
                setFormData({ ...formData, capacite_recommandee: Number(e.target.value) })
              }
            />
            <Input
              label="Seuil d'alerte"
              type="number"
              min="1"
              max="100"
              helperText="Alerte vigilance"
              value={formData.seuil_alerte}
              onChange={(e) =>
                setFormData({ ...formData, seuil_alerte: Number(e.target.value) })
              }
            />
            <Input
              label="Capacité maximale"
              type="number"
              required
              min="1"
              max="120"
              helperText="Plafond strict"
              value={formData.capacite_max}
              onChange={(e) =>
                setFormData({ ...formData, capacite_max: Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-[var(--border-hairline)]">
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            3. Affectations administratives et locaux
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Enseignant titulaire"
              value={formData.prof_id || ""}
              onChange={(e) => setFormData({ ...formData, prof_id: e.target.value })}
              options={[
                { value: "", label: "Aucun titulaire assigné" },
                ...enseignants.map((ens) => ({
                  value: String(ens.id),
                  label: `${ens.nom} ${ens.prenom}`,
                })),
              ]}
            />
            <Select
              label="Salle physique / Espace"
              value={formData.salle_id || ""}
              onChange={(e) => setFormData({ ...formData, salle_id: e.target.value })}
              options={[
                { value: "", label: "Aucune salle physique assignée" },
                ...salles.map((s) => ({
                  value: String(s.id),
                  label: `${s.nom} (${s.code}) — ${s.capacite_max} places`,
                })),
              ]}
            />
          </div>

          {roomWarning && (
            <div className="p-3 rounded-[6px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] text-[var(--status-warning-text)] text-[13px] flex items-start gap-2">
              <AlertTriangle className="w-[18px] h-[18px] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
              <span>
                La capacité de la salle sélectionnée ({selectedRoomObj.capacite_max} places) est
                inférieure à la capacité maximale de la classe ({formData.capacite_max} places).
              </span>
            </div>
          )}

          <Textarea
            label="Description et remarques pédagogiques"
            rows={2}
            placeholder="Objectifs pédagogiques, orientation de classe, spécificités..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>
      </form>
    </Modal>
  );
}
