import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Plus,
  Trash2,
  Save,
} from "lucide-react";
import { Card, CardHeader, Input, Button, ConfirmDeleteModal } from "../ui";

export function PedagogieSettingsTab() {
  const { data, updatePedagogieConfig, showToast } = useApp();

  const [normes, setNormes] = useState(
    data?.normesPedagogiques || {
      capacite_recommandee_defaut: 35,
      seuil_alerte_defaut: 40,
      capacite_max_defaut: 45,
      ratio_m2_eleve_standard: 1.2,
      ratio_m2_eleve_labo: 2.0,
    }
  );

  const [typesSalles, setTypesSalles] = useState(
    data?.typesSalles || [
      { id: 1, nom: "Salle de classe ordinaire", ratio_m2_eleve: 1.2 },
      { id: 2, nom: "Laboratoire Scientifique (Chimie / Physique)", ratio_m2_eleve: 2.0 },
      { id: 3, nom: "Laboratoire Informatique", ratio_m2_eleve: 1.8 },
      { id: 4, nom: "Salle Polyvalente / Conférence", ratio_m2_eleve: 1.0 },
      { id: 5, nom: "Atelier Technique & Professionnel", ratio_m2_eleve: 2.5 },
      { id: 6, nom: "Bibliothèque / Centre de Documentation", ratio_m2_eleve: 2.0 },
    ]
  );

  const [options, setOptions] = useState(data?.options || []);
  const [newOption, setNewOption] = useState({ nom: "", code: "", section: "Scientifique", filiere: "" });
  const [isAddingOption, setIsAddingOption] = useState(false);

  const [newTypeSalle, setNewTypeSalle] = useState({ nom: "", ratio_m2_eleve: 1.5 });
  const [isAddingTypeSalle, setIsAddingTypeSalle] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleSaveNormes = (e) => {
    e.preventDefault();
    updatePedagogieConfig({
      normesPedagogiques: {
        capacite_recommandee_defaut: Number(normes.capacite_recommandee_defaut),
        seuil_alerte_defaut: Number(normes.seuil_alerte_defaut),
        capacite_max_defaut: Number(normes.capacite_max_defaut),
        ratio_m2_eleve_standard: Number(normes.ratio_m2_eleve_standard),
        ratio_m2_eleve_labo: Number(normes.ratio_m2_eleve_labo),
      },
    });
    showToast("Normes enregistrées.", "success");
  };

  const handleAddOption = (e) => {
    e.preventDefault();
    if (!newOption.nom.trim()) return;

    const nextId = (options.length > 0 ? Math.max(...options.map((o) => o.id)) : 0) + 1;
    const updatedOptions = [...options, { id: nextId, ...newOption }];
    setOptions(updatedOptions);
    updatePedagogieConfig({ options: updatedOptions });
    setNewOption({ nom: "", code: "", section: "Scientifique", filiere: "" });
    setIsAddingOption(false);
    showToast(`Option ${newOption.nom} ajoutée avec succès.`, "success");
  };

  const handleAddTypeSalle = (e) => {
    e.preventDefault();
    if (!newTypeSalle.nom.trim()) return;

    const nextId = (typesSalles.length > 0 ? Math.max(...typesSalles.map((t) => t.id)) : 0) + 1;
    const updated = [
      ...typesSalles,
      { id: nextId, nom: newTypeSalle.nom, ratio_m2_eleve: Number(newTypeSalle.ratio_m2_eleve) },
    ];
    setTypesSalles(updated);
    updatePedagogieConfig({ typesSalles: updated });
    setNewTypeSalle({ nom: "", ratio_m2_eleve: 1.5 });
    setIsAddingTypeSalle(false);
    showToast("Type de salle ajouté.", "success");
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === "option") {
      const updated = options.filter((o) => o.id !== deleteTarget.id);
      setOptions(updated);
      updatePedagogieConfig({ options: updated });
      showToast("Option retirée de la liste.", "success");
    } else if (deleteTarget.type === "typeSalle") {
      const updated = typesSalles.filter((t) => t.id !== deleteTarget.id);
      setTypesSalles(updated);
      updatePedagogieConfig({ typesSalles: updated });
      showToast("Type de salle retiré.", "success");
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-[18px] font-semibold text-[var(--text-primary)] leading-[1.2]">
          Paramètres pédagogiques et normes d&apos;espaces scolaires
        </h3>
        <p className="text-[13px] text-[var(--text-muted)] mt-1">
          Configuration des cycles d&apos;enseignement, options congolaises et seuils d&apos;accueil
        </p>
      </div>

      <Card>
        <form onSubmit={handleSaveNormes} className="space-y-4">
          <CardHeader
            title="Normes et capacités par défaut"
            action={
              <Button type="submit" variant="primary" size="sm" icon={Save}>
                Enregistrer les normes
              </Button>
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Capacité recommandée"
              type="number"
              min={1}
              value={normes.capacite_recommandee_defaut}
              onChange={(e) =>
                setNormes({ ...normes, capacite_recommandee_defaut: Number(e.target.value) })
              }
              className="tabular-nums"
            />
            <Input
              label="Seuil d'alerte"
              type="number"
              min={1}
              value={normes.seuil_alerte_defaut}
              onChange={(e) => setNormes({ ...normes, seuil_alerte_defaut: Number(e.target.value) })}
              className="tabular-nums"
            />
            <Input
              label="Capacité maximale"
              type="number"
              min={1}
              value={normes.capacite_max_defaut}
              onChange={(e) => setNormes({ ...normes, capacite_max_defaut: Number(e.target.value) })}
              className="tabular-nums"
            />
          </div>
        </form>
      </Card>

      <Card className="space-y-4">
        <CardHeader
          title="Options et filières des humanités (RDC)"
          subtitle="Liste des options du secondaire disponibles dans l'établissement"
          action={
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={Plus}
              onClick={() => setIsAddingOption(true)}
            >
              Ajouter une option
            </Button>
          }
        />

        {isAddingOption && (
          <form
            onSubmit={handleAddOption}
            className="p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <Input
                label="Nom de l'option"
                required
                value={newOption.nom}
                onChange={(e) => setNewOption({ ...newOption, nom: e.target.value })}
                placeholder="Ex : Nutrition & Diététique"
                containerClassName="sm:col-span-2"
              />
              <Input
                label="Code"
                value={newOption.code}
                onChange={(e) => setNewOption({ ...newOption, code: e.target.value })}
                placeholder="Ex : NUT"
              />
              <Input
                label="Section"
                value={newOption.section}
                onChange={(e) => setNewOption({ ...newOption, section: e.target.value })}
                placeholder="Ex : Technique"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setIsAddingOption(false)}>
                Annuler
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Enregistrer l&apos;option
              </Button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
          {options.map((opt) => (
            <div
              key={opt.id}
              className="md:col-span-6 lg:col-span-4 p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <span className="text-[13px] font-semibold text-[var(--text-primary)] block truncate">{opt.nom}</span>
                <span className="text-[12px] text-[var(--text-muted)] block truncate">
                  Code : {opt.code} — {opt.section}
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                icon={Trash2}
                iconOnly
                aria-label="Supprimer l'option"
                onClick={() => setDeleteTarget({ type: "option", id: opt.id, name: opt.nom })}
                className="text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)]"
              />
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <CardHeader
          title="Typologies des locaux et salles pédagogiques"
          subtitle="Types de salles et ratios m² recommandés par élève"
          action={
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={Plus}
              onClick={() => setIsAddingTypeSalle(true)}
            >
              Ajouter un type
            </Button>
          }
        />

        {isAddingTypeSalle && (
          <form
            onSubmit={handleAddTypeSalle}
            className="p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Désignation du type"
                required
                value={newTypeSalle.nom}
                onChange={(e) => setNewTypeSalle({ ...newTypeSalle, nom: e.target.value })}
                placeholder="Ex : Salle de Dessin Technique"
                containerClassName="sm:col-span-2"
              />
              <Input
                label="Ratio m²/élève"
                type="number"
                step="0.1"
                value={newTypeSalle.ratio_m2_eleve}
                onChange={(e) =>
                  setNewTypeSalle({ ...newTypeSalle, ratio_m2_eleve: Number(e.target.value) })
                }
                className="tabular-nums"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setIsAddingTypeSalle(false)}>
                Annuler
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Enregistrer le type
              </Button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
          {typesSalles.map((t) => (
            <div
              key={t.id}
              className="md:col-span-6 lg:col-span-4 p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <span className="text-[13px] font-semibold text-[var(--text-primary)] block truncate">{t.nom}</span>
                <span className="text-[12px] text-[var(--status-success-text)] tabular-nums block">
                  Norme : {t.ratio_m2_eleve} m² / élève
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                icon={Trash2}
                iconOnly
                aria-label="Supprimer le type de salle"
                onClick={() => setDeleteTarget({ type: "typeSalle", id: t.id, name: t.nom })}
                className="text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)]"
              />
            </div>
          ))}
        </div>
      </Card>

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        objectName={deleteTarget?.name}
      />
    </div>
  );
}
