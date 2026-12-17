import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Layers,
  Plus,
  Trash2,
  Save,
  GraduationCap,
  Building,
  ShieldAlert,
} from "lucide-react";
import {
  Card,
  CardHeader,
  Input,
  Select,
  Button,
  Badge,
  ConfirmDeleteModal,
  Tabs,
} from "../ui";

export function PedagogicalSettingsTab() {
  const { data, updatePedagogieConfig, showToast } = useApp();

  const [activeSubTab, setActiveSubTab] = useState("cycles_niveaux");

  const [cycles, setCycles] = useState(data?.cycles || []);
  const [niveaux, setNiveaux] = useState(data?.niveaux || []);
  const [options, setOptions] = useState(data?.options || []);
  const [typesSalles, setTypesSalles] = useState(data?.typesSalles || []);
  const [normes, setNormes] = useState(
    data?.normesPedagogiques || {
      capacite_recommandee_defaut: 35,
      seuil_alerte_defaut: 40,
      capacite_max_defaut: 45,
      surface_minimale_par_eleve: 1.3,
    }
  );

  const [newCycle, setNewCycle] = useState({ nom: "", description: "" });
  const [newNiveau, setNewNiveau] = useState({ nom: "", cycle_id: (data?.cycles || [])[0]?.id || 1 });
  const [newOption, setNewOption] = useState({
    nom: "",
    code: "",
    section: "Scientifique",
    filiere: "Générale",
  });
  const [newTypeSalle, setNewTypeSalle] = useState({ nom: "", description: "" });

  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleAddCycle = (e) => {
    e.preventDefault();
    if (!newCycle.nom.trim()) return;
    const nextId = (cycles.length > 0 ? Math.max(...cycles.map((c) => c.id)) : 0) + 1;
    const updated = [...cycles, { id: nextId, nom: newCycle.nom.trim(), description: newCycle.description }];
    setCycles(updated);
    updatePedagogieConfig({ cycles: updated });
    setNewCycle({ nom: "", description: "" });
    showToast("Cycle scolaire ajouté.", "success");
  };

  const handleAddNiveau = (e) => {
    e.preventDefault();
    if (!newNiveau.nom.trim()) return;
    const nextId = (niveaux.length > 0 ? Math.max(...niveaux.map((n) => n.id)) : 0) + 1;
    const updated = [
      ...niveaux,
      { id: nextId, nom: newNiveau.nom.trim(), cycle_id: Number(newNiveau.cycle_id) },
    ];
    setNiveaux(updated);
    updatePedagogieConfig({ niveaux: updated });
    setNewNiveau({ nom: "", cycle_id: cycles[0]?.id || 1 });
    showToast("Niveau d'étude ajouté.", "success");
  };

  const handleAddOption = (e) => {
    e.preventDefault();
    if (!newOption.nom.trim()) return;
    const nextId = (options.length > 0 ? Math.max(...options.map((o) => o.id)) : 0) + 1;
    const updated = [
      ...options,
      {
        id: nextId,
        nom: newOption.nom.trim(),
        code: newOption.code.trim() || `OPT-${nextId}`,
        section: newOption.section,
        filiere: newOption.filiere,
      },
    ];
    setOptions(updated);
    updatePedagogieConfig({ options: updated });
    setNewOption({ nom: "", code: "", section: "Scientifique", filiere: "Générale" });
    showToast("Option MINEPST ajoutée.", "success");
  };

  const handleAddTypeSalle = (e) => {
    e.preventDefault();
    if (!newTypeSalle.nom.trim()) return;
    const nextId = (typesSalles.length > 0 ? Math.max(...typesSalles.map((t) => t.id)) : 0) + 1;
    const updated = [
      ...typesSalles,
      { id: nextId, nom: newTypeSalle.nom.trim(), description: newTypeSalle.description },
    ];
    setTypesSalles(updated);
    updatePedagogieConfig({ typesSalles: updated });
    setNewTypeSalle({ nom: "", description: "" });
    showToast("Type de salle ajouté.", "success");
  };

  const handleSaveNormes = (e) => {
    e.preventDefault();
    updatePedagogieConfig({ normesPedagogiques: normes });
    showToast("Normes pédagogiques enregistrées.", "success");
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { type, id } = deleteTarget;
    if (type === "cycle") {
      const updated = cycles.filter((c) => c.id !== id);
      setCycles(updated);
      updatePedagogieConfig({ cycles: updated });
    } else if (type === "niveau") {
      const updated = niveaux.filter((n) => n.id !== id);
      setNiveaux(updated);
      updatePedagogieConfig({ niveaux: updated });
    } else if (type === "option") {
      const updated = options.filter((o) => o.id !== id);
      setOptions(updated);
      updatePedagogieConfig({ options: updated });
    } else if (type === "typeSalle") {
      const updated = typesSalles.filter((t) => t.id !== id);
      setTypesSalles(updated);
      updatePedagogieConfig({ typesSalles: updated });
    }
    setDeleteTarget(null);
    showToast("Élément supprimé.", "success");
  };

  const subTabs = [
    { id: "cycles_niveaux", label: "Cycles et niveaux", icon: Layers },
    { id: "options", label: "Sections et options MINEPST", icon: GraduationCap },
    { id: "types_salles", label: "Types de salles", icon: Building },
    { id: "normes", label: "Normes et seuils", icon: ShieldAlert },
  ];

  return (
    <div className="space-y-6">
      <Tabs tabs={subTabs} activeTab={activeSubTab} onChange={setActiveSubTab} />

      {activeSubTab === "cycles_niveaux" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <Card className="md:col-span-6 space-y-4">
            <CardHeader
              title={`Cycles scolaires (${cycles.length})`}
              subtitle="Structure générale des cycles d'enseignement"
            />

            <form onSubmit={handleAddCycle} className="flex gap-2">
              <Input
                required
                placeholder="Nom du cycle (ex : Maternelle, Primaire...)"
                value={newCycle.nom}
                onChange={(e) => setNewCycle({ ...newCycle, nom: e.target.value })}
                containerClassName="flex-1"
              />
              <Button type="submit" variant="primary" icon={Plus}>
                Ajouter
              </Button>
            </form>

            <div className="space-y-2">
              {cycles.map((c) => (
                <div
                  key={c.id}
                  className="px-3.5 py-2.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-[4px] bg-[var(--brand-tint)] text-[var(--brand-text)] border border-[var(--brand-border)] font-semibold flex items-center justify-center text-[12px] tabular-nums">
                      {c.id}
                    </span>
                    <span className="text-[13px] font-medium text-[var(--text-primary)]">{c.nom}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    iconOnly
                    aria-label="Supprimer le cycle"
                    onClick={() => setDeleteTarget({ type: "cycle", id: c.id, name: c.nom })}
                    className="text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)]"
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="md:col-span-6 space-y-4">
            <CardHeader
              title={`Niveaux d'étude et promotions (${niveaux.length})`}
              subtitle="Niveaux rattachés à chaque cycle scolaire"
            />

            <form onSubmit={handleAddNiveau} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <Input
                required
                placeholder="Nom du niveau (ex : 5ème Primaire)"
                value={newNiveau.nom}
                onChange={(e) => setNewNiveau({ ...newNiveau, nom: e.target.value })}
                containerClassName="sm:col-span-6"
              />
              <Select
                value={newNiveau.cycle_id}
                onChange={(e) => setNewNiveau({ ...newNiveau, cycle_id: e.target.value })}
                containerClassName="sm:col-span-4"
              >
                {cycles.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom}
                  </option>
                ))}
              </Select>
              <Button type="submit" variant="primary" icon={Plus} className="sm:col-span-2">
                Ajouter
              </Button>
            </form>

            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {niveaux.map((n) => {
                const cycle = cycles.find((c) => c.id === n.cycle_id);
                return (
                  <div
                    key={n.id}
                    className="px-3.5 py-2.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-[13px] font-medium text-[var(--text-primary)] block">{n.nom}</span>
                      <span className="text-[12px] text-[var(--text-muted)]">
                        Cycle : {cycle?.nom || "Non rattaché"}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      icon={Trash2}
                      iconOnly
                      aria-label="Supprimer le niveau"
                      onClick={() => setDeleteTarget({ type: "niveau", id: n.id, name: n.nom })}
                      className="text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)]"
                    />
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {activeSubTab === "options" && (
        <Card className="space-y-5">
          <CardHeader
            title="Sections et options pédagogiques officielles (RDC)"
            subtitle="Nomenclature MINEPST pour les humanités et l'enseignement technique"
          />

          <form
            onSubmit={handleAddOption}
            className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[var(--bg-subtle)] p-4 rounded-[8px] border border-[var(--border-hairline)] items-end"
          >
            <Input
              label="Nom de l'option"
              required
              placeholder="Ex : Biologie-Chimie"
              value={newOption.nom}
              onChange={(e) => setNewOption({ ...newOption, nom: e.target.value })}
            />
            <Input
              label="Code"
              placeholder="Ex : BIO-CHIM"
              value={newOption.code}
              onChange={(e) => setNewOption({ ...newOption, code: e.target.value })}
            />
            <Select
              label="Section"
              value={newOption.section}
              onChange={(e) => setNewOption({ ...newOption, section: e.target.value })}
            >
              <option value="Scientifique">Section Scientifique</option>
              <option value="Littéraire">Section Littéraire</option>
              <option value="Commerciale & Gestion">Section Commerciale & Gestion</option>
              <option value="Pédagogique">Section Pédagogique</option>
              <option value="Technique & Professionnelle">Section Technique</option>
              <option value="Arts & Métiers">Section Arts & Métiers</option>
            </Select>
            <Button type="submit" variant="primary" icon={Plus}>
              Ajouter l&apos;option
            </Button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
            {options.map((opt) => (
              <div
                key={opt.id}
                className="md:col-span-6 lg:col-span-4 p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="info">
                      <span className="tabular-nums">{opt.code}</span>
                    </Badge>
                    <span className="text-[12px] text-[var(--text-muted)]">{opt.section}</span>
                  </div>
                  <h5 className="text-[14px] font-semibold text-[var(--text-primary)] mt-1.5">{opt.nom}</h5>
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
      )}

      {activeSubTab === "types_salles" && (
        <Card className="space-y-5">
          <CardHeader
            title="Typologie des salles pédagogiques et espaces didactiques"
            subtitle="Classification des infrastructures scolaires (classes, laboratoires, ateliers)"
          />

          <form onSubmit={handleAddTypeSalle} className="flex gap-2">
            <Input
              required
              placeholder="Nouveau type de salle (ex : Salle polyvalente, Laboratoire...)"
              value={newTypeSalle.nom}
              onChange={(e) => setNewTypeSalle({ ...newTypeSalle, nom: e.target.value })}
              containerClassName="flex-1"
            />
            <Button type="submit" variant="primary" icon={Plus}>
              Ajouter
            </Button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
            {typesSalles.map((t) => (
              <div
                key={t.id}
                className="md:col-span-6 lg:col-span-4 p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-[6px] bg-[var(--brand-tint)] border border-[var(--brand-border)] text-[var(--brand-text)] flex items-center justify-center shrink-0">
                    <Building className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-[13px] font-semibold text-[var(--text-primary)] truncate">{t.nom}</h5>
                    <span className="text-[12px] text-[var(--text-muted)] block truncate">
                      {t.description || "Espace standard"}
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={Trash2}
                  iconOnly
                  aria-label="Supprimer ce type de salle"
                  onClick={() => setDeleteTarget({ type: "typeSalle", id: t.id, name: t.nom })}
                  className="text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)]"
                />
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeSubTab === "normes" && (
        <Card>
          <CardHeader
            title="Normes pédagogiques et seuils d'alerte par défaut"
            subtitle="Paramètres utilisés pour les alertes automatiques et le calcul des surcharges d'effectifs"
          />

          <form onSubmit={handleSaveNormes} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              <div className="md:col-span-6 lg:col-span-3 p-4 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2">
                <Input
                  label="Capacité recommandée"
                  type="number"
                  min={10}
                  max={80}
                  value={normes.capacite_recommandee_defaut}
                  onChange={(e) =>
                    setNormes({ ...normes, capacite_recommandee_defaut: Number(e.target.value) })
                  }
                  className="tabular-nums"
                  helperText="Confort d'apprentissage optimal"
                />
              </div>

              <div className="md:col-span-6 lg:col-span-3 p-4 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2">
                <Input
                  label="Seuil d'alerte (vigilance)"
                  type="number"
                  min={10}
                  max={90}
                  value={normes.seuil_alerte_defaut}
                  onChange={(e) =>
                    setNormes({ ...normes, seuil_alerte_defaut: Number(e.target.value) })
                  }
                  className="tabular-nums"
                  helperText="Déclenche une alerte orange"
                />
              </div>

              <div className="md:col-span-6 lg:col-span-3 p-4 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2">
                <Input
                  label="Capacité maximale"
                  type="number"
                  min={10}
                  max={120}
                  value={normes.capacite_max_defaut}
                  onChange={(e) =>
                    setNormes({ ...normes, capacite_max_defaut: Number(e.target.value) })
                  }
                  className="tabular-nums"
                  helperText="Plafond avant surcharge critique"
                />
              </div>

              <div className="md:col-span-6 lg:col-span-3 p-4 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2">
                <Input
                  label="Surface min. / élève (m²)"
                  type="number"
                  step="0.1"
                  min={0.8}
                  max={5.0}
                  value={normes.surface_minimale_par_eleve}
                  onChange={(e) =>
                    setNormes({ ...normes, surface_minimale_par_eleve: Number(e.target.value) })
                  }
                  className="tabular-nums"
                  helperText="Norme de sécurité scolaire"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-[var(--border-hairline)]">
              <Button type="submit" variant="primary" icon={Save}>
                Enregistrer les normes pédagogiques
              </Button>
            </div>
          </form>
        </Card>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        objectName={deleteTarget?.name}
      />
    </div>
  );
}
