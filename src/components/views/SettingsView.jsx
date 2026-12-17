import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  School,
  Smartphone,
  Database,
  RefreshCw,
  Download,
  Image,
  Trash2,
  Plus,
  Edit2,
  Pencil,
  CheckCircle2,
  Package,
  Sun,
  Moon,
  Laptop,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { compressImage } from "../../imageCompressor";
import {
  PageHeader,
  Tabs,
  Card,
  CardHeader,
  Input,
  Select,
  Textarea,
  Button,
  Badge,
  Modal,
  ConfirmDeleteModal,
  RequiredFieldsNotice,
} from "../ui";
import { formatMoney } from "../../utils/format";

export function SettingsView() {
  const {
    data,
    isSaving,
    updateEcoleConfig,
    addEquipement,
    updateEquipement,
    deleteEquipement,
    resetToInitialData,
    isMobileSimulator,
    setIsMobileSimulator,
    showToast,
  } = useApp();
  const { themePreference, resolvedTheme, systemTheme, setThemePreference } = useTheme();

  const [activeTab, setActiveTab] = useState("general");
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  // Equipment catalog modal state
  const [isEquipModalOpen, setIsEquipModalOpen] = useState(false);
  const [editingEquip, setEditingEquip] = useState(null);
  const [equipToDelete, setEquipToDelete] = useState(null);
  const [equipForm, setEquipForm] = useState({
    nom: "",
    categorie: "Fournitures",
    prix_unitaire: "",
    devise: "USD",
  });
  const equipements = data?.equipements || [];

  const [configForm, setConfigForm] = useState({
    nom: (data?.ecoleConfig || {}).nom || "",
    code_ministeriel: (data?.ecoleConfig || {}).code_ministeriel || "",
    province_educationnelle: (data?.ecoleConfig || {}).province_educationnelle || "",
    annee_courante: (data?.ecoleConfig || {}).annee_courante || "",
    periode_active: (data?.ecoleConfig || {}).periode_active || "",
    taux_change_usd: (data?.ecoleConfig || {}).taux_change_usd || 0,
    adresse:
      (data?.ecoleConfig || {}).adresse ||
      "Province du Lualaba, Ville de Kolwezi, Quartier Biashara",
    telephone: (data?.ecoleConfig || {}).telephone || "+243976121286",
  });

  const defaultSlides = [
    {
      title: "Rentrée scolaire",
      desc: "Préparez la rentrée en toute sérénité. Découvrez les dates clés, les modalités d'inscription et les réunions d'information.",
      image:
        "https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1200&auto=format&fit=crop",
      badge: "Information",
      action: "Voir le calendrier",
    },
    {
      title: "Inscriptions ouvertes",
      desc: "Les inscriptions sont ouvertes. Retrouvez les documents nécessaires, les tarifs et les informations par section.",
      image:
        "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?q=80&w=1200&auto=format&fit=crop",
      badge: "Admission",
      action: "Dossier d'inscription",
    },
    {
      title: "Excellence académique",
      desc: "Découvrez les résultats et les informations importantes concernant la réussite de nos élèves.",
      image:
        "https://images.unsplash.com/photo-1522661067900-ab828854a284?q=80&w=1200&auto=format&fit=crop",
      badge: "Palmarès",
      action: "Voir les résultats",
    },
  ];

  const [slides, setSlides] = useState(
    (data?.ecoleConfig?.landingSlides || []).length > 0
      ? data.ecoleConfig.landingSlides
      : defaultSlides
  );

  const defaultCycles = [
    {
      titre: "École maternelle",
      badge: "3 à 5 ans",
      desc: "Un environnement sécurisant et stimulant pour les premiers apprentissages, l'éveil social et le développement de la créativité.",
      image:
        "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?q=80&w=1000&auto=format&fit=crop",
    },
    {
      titre: "École primaire",
      badge: "6 à 11 ans",
      desc: "Acquisition solide des savoirs fondamentaux, apprentissage de la rigueur et développement du sens critique.",
      image:
        "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1000&auto=format&fit=crop",
    },
    {
      titre: "Humanités & secondaire",
      badge: "12 à 18 ans",
      desc: "Préparation aux examens d'État avec accompagnement personnalisé et suivi pédagogique.",
      image:
        "https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1000&auto=format&fit=crop",
    },
  ];

  const [cycles, setCycles] = useState(
    (data?.ecoleConfig?.landingCycles || []).length === 3
      ? data.ecoleConfig.landingCycles
      : defaultCycles
  );
  const [logo, setLogo] = useState(data?.ecoleConfig?.logo || "");
  const [landingProfilePhoto, setLandingProfilePhoto] = useState(
    data?.ecoleConfig?.landingProfilePhoto || "/assets/landing_profile_avatar.jpg"
  );

  React.useEffect(() => {
    const cfg = data?.ecoleConfig;
    if (!cfg) return;
    setConfigForm({
      nom: cfg.nom || "",
      code_ministeriel: cfg.code_ministeriel || "",
      province_educationnelle: cfg.province_educationnelle || "",
      annee_courante: cfg.annee_courante || "",
      periode_active: cfg.periode_active || "",
      taux_change_usd: cfg.taux_change_usd || 0,
      adresse: cfg.adresse || "Province du Lualaba, Ville de Kolwezi, Quartier Biashara",
      telephone: cfg.telephone || "+243976121286",
    });
    if (Array.isArray(cfg.landingSlides) && cfg.landingSlides.length > 0) {
      setSlides(cfg.landingSlides);
    }
    if (Array.isArray(cfg.landingCycles) && cfg.landingCycles.length === 3) {
      setCycles(cfg.landingCycles);
    }
    if (cfg.logo !== undefined) {
      setLogo(cfg.logo || "");
    }
    if (cfg.landingProfilePhoto) {
      setLandingProfilePhoto(cfg.landingProfilePhoto);
    }
  }, [data?.ecoleConfig]);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    await updateEcoleConfig({
      ...configForm,
      taux_change_usd: Number(configForm.taux_change_usd),
    });
  };

  const handleOpenEquipCreate = () => {
    setEditingEquip(null);
    setEquipForm({
      nom: "",
      categorie: "Fournitures",
      prix_unitaire: "",
      devise: "USD",
    });
    setIsEquipModalOpen(true);
  };

  const handleOpenEquipEdit = (eq) => {
    setEditingEquip(eq);
    setEquipForm({
      nom: eq.nom || "",
      categorie: eq.categorie || "Fournitures",
      prix_unitaire: String(eq.prix_unitaire ?? ""),
      devise: eq.devise || "USD",
    });
    setIsEquipModalOpen(true);
  };

  const handleSaveEquipement = async (e) => {
    e.preventDefault();
    if (!equipForm.nom?.trim() || Number(equipForm.prix_unitaire) <= 0) {
      showToast("Veuillez saisir un nom et un prix unitaire valide.", "error");
      return;
    }
    const payload = {
      nom: equipForm.nom.trim(),
      categorie: equipForm.categorie.trim() || "Fournitures",
      prix_unitaire: Number(equipForm.prix_unitaire),
      devise: equipForm.devise || "USD",
    };
    const saved = editingEquip
      ? await updateEquipement(editingEquip.id, payload)
      : await addEquipement(payload);
    if (saved) {
      setIsEquipModalOpen(false);
    }
  };

  const handleConfirmDeleteEquip = async () => {
    if (!equipToDelete) return;
    await deleteEquipement(equipToDelete.id);
    setEquipToDelete(null);
  };

  const handleExportJSON = () => {
    const dataStr =
      "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `ecole_rdc_backup_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Base de données exportée en JSON avec succès.", "success");
  };

  const handleImageUpload = (e, callback) => {
    const file = e.target.files?.[0];
    if (file) {
      compressImage(file, callback);
    }
  };

  const handleAddSlide = () => {
    setSlides([...slides, { title: "", desc: "", image: "", badge: "", action: "" }]);
  };

  const handleUpdateSlide = (index, field, value) => {
    const newSlides = [...slides];
    newSlides[index][field] = value;
    setSlides(newSlides);
  };

  const handleRemoveSlide = (index) => {
    const newSlides = [...slides];
    newSlides.splice(index, 1);
    setSlides(newSlides);
  };

  const handleSaveImagesConfig = async () => {
    await updateEcoleConfig({
      landingSlides: slides,
      landingCycles: cycles,
      logo: logo,
      landingProfilePhoto: landingProfilePhoto,
    });
  };

  const settingsTabs = [
    { id: "general", label: "Paramètres généraux" },
    { id: "equipements", label: "Catalogue équipements", icon: Package, badge: equipements.length },
    { id: "images", label: "Accueil et médias" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paramètres de l'établissement"
        subtitle="Personnalisation des informations légales RDC, taux de change, médias d'accueil et sauvegarde"
      />

      <Tabs tabs={settingsTabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === "general" && (
        <div className="space-y-6 max-w-4xl">
          <Card>
            <CardHeader
              title="Informations officielles du complexe scolaire"
              subtitle="Ces données apparaissent sur les bulletins et quittances"
            />
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Nom de l'établissement"
                  required
                  value={configForm.nom}
                  onChange={(e) => setConfigForm({ ...configForm, nom: e.target.value })}
                />
                <Input
                  label="Code ministériel (SECOPE / EPST)"
                  required
                  value={configForm.code_ministeriel}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, code_ministeriel: e.target.value })
                  }
                  className="font-mono"
                />
                <Input
                  label="Province éducationnelle"
                  required
                  value={configForm.province_educationnelle}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, province_educationnelle: e.target.value })
                  }
                />
                <Input
                  label="Année scolaire en cours"
                  required
                  value={configForm.annee_courante}
                  onChange={(e) => setConfigForm({ ...configForm, annee_courante: e.target.value })}
                  className="tabular-nums"
                />
                <Input
                  label="Période active"
                  required
                  value={configForm.periode_active}
                  onChange={(e) => setConfigForm({ ...configForm, periode_active: e.target.value })}
                />
                <Input
                  label="Taux de change (1 USD en CDF)"
                  type="number"
                  required
                  value={configForm.taux_change_usd}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, taux_change_usd: e.target.value })
                  }
                  className="tabular-nums"
                />
                <Input
                  label="Adresse de l'établissement"
                  required
                  value={configForm.adresse}
                  onChange={(e) => setConfigForm({ ...configForm, adresse: e.target.value })}
                />
                <Input
                  label="Téléphone de contact"
                  type="tel"
                  required
                  value={configForm.telephone}
                  onChange={(e) => setConfigForm({ ...configForm, telephone: e.target.value })}
                  className="tabular-nums"
                />
              </div>
              <div className="flex justify-end pt-3 border-t border-[var(--border-hairline)]">
                <Button type="submit" variant="primary" loading={isSaving} disabled={isSaving}>
                  {isSaving ? "Enregistrement..." : "Enregistrer les modifications"}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="space-y-4">
            <CardHeader
              title="Apparence et thème de l'interface"
              subtitle={`Choix mémorisé pour votre compte · Actif : ${
                resolvedTheme === "dark" ? "Sombre (Bleu nuit & sarcelle)" : "Clair (Sarcelle)"
              }${themePreference === "system" ? ` (système : ${systemTheme === "dark" ? "Sombre" : "Clair"})` : ""}`}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: "system",
                  label: "Système (auto)",
                  desc: "Suit l'appareil",
                  icon: Laptop,
                },
                {
                  id: "light",
                  label: "Thème clair",
                  desc: "Fond neutre lumineux",
                  icon: Sun,
                },
                {
                  id: "dark",
                  label: "Thème sombre bleu",
                  desc: "Bleu nuit et sarcelle",
                  icon: Moon,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setThemePreference(opt.id);
                      showToast(`Thème « ${opt.label} » appliqué et mémorisé.`);
                    }}
                    aria-pressed={active}
                    className={`p-3 rounded-[6px] border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--brand-tint)] border-[var(--brand-border)] text-[var(--brand-text)]"
                        : "bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold truncate">{opt.label}</div>
                      <div className="text-[12px] text-[var(--text-muted)] truncate">{opt.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[6px] bg-[var(--brand-tint)] border border-[var(--brand-border)] text-[var(--brand-text)] flex items-center justify-center shrink-0">
                  <Smartphone className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                    Simulateur mobile / écran réduit
                  </h3>
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Tester l&apos;ergonomie tactile mobile et les menus déroulants
                  </p>
                </div>
              </div>
              <Button
                variant={isMobileSimulator ? "primary" : "secondary"}
                size="sm"
                onClick={() => setIsMobileSimulator(!isMobileSimulator)}
              >
                {isMobileSimulator ? "Mode mobile activé" : "Activer le mode mobile"}
              </Button>
            </div>
          </Card>

          <Card className="space-y-4">
            <CardHeader
              title="Gestion des données et sauvegarde"
              subtitle="Exportez l'intégralité des données au format JSON ou restaurez l'état initial"
            />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-[13px] text-[var(--text-muted)]">
                <Database className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Élèves, cotes, paiements et présences inclus dans l&apos;archive JSON.</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Button variant="secondary" size="sm" icon={Download} onClick={handleExportJSON}>
                  Exporter JSON
                </Button>
                <Button
                  variant="destructiveOutline"
                  size="sm"
                  icon={RefreshCw}
                  onClick={() => setIsResetModalOpen(true)}
                >
                  Réinitialiser
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "equipements" && (
        <div className="space-y-4 max-w-4xl">
          <Card className="space-y-4">
            <CardHeader
              title="Catalogue des équipements et fournitures"
              subtitle="Liste des articles disponibles lors de la facturation de frais de type « Achat / Équipement »"
              action={
                <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenEquipCreate}>
                  Ajouter un équipement
                </Button>
              }
            />

            {equipements.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-[var(--border-hairline)] rounded-[8px] bg-[var(--bg-subtle)]">
                <p className="text-[14px] font-medium text-[var(--text-primary)]">
                  Aucun équipement enregistré
                </p>
                <p className="text-[13px] text-[var(--text-muted)] mt-1">
                  Ajoutez des uniformes, manuels ou cartes scolaires pour les facturer rapidement.
                </p>
              </div>
            ) : (
              <div className="border border-[var(--border-hairline)] overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead className="bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                    <tr>
                      <th className="h-10 px-4 text-[12px] font-medium text-[var(--text-muted)]">
                        Équipement
                      </th>
                      <th className="h-10 px-4 text-[12px] font-medium text-[var(--text-muted)]">
                        Catégorie
                      </th>
                      <th className="h-10 px-4 text-[12px] font-medium text-[var(--text-muted)] text-right">
                        Prix unitaire
                      </th>
                      <th className="h-10 px-4 text-[12px] font-medium text-[var(--text-muted)] text-right w-24">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {equipements.map((eq) => (
                      <tr key={eq.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                        <td className="px-4 py-2.5 text-[14px] font-medium text-[var(--text-primary)]">
                          {eq.nom}
                        </td>
                        <td className="px-4 py-2.5">
                          <Badge variant="neutral">{eq.categorie || "Fournitures"}</Badge>
                        </td>
                        <td className="px-4 py-2.5 text-[14px] font-semibold text-[var(--text-primary)] text-right tabular-nums">
                          {formatMoney(eq.prix_unitaire, eq.devise || "USD")}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              title="Modifier l'équipement"
                              aria-label={`Modifier ${eq.nom}`}
                              onClick={() => handleOpenEquipEdit(eq)}
                              className="w-8 h-8 rounded-[6px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--brand-text)] hover:bg-[var(--brand-tint)] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              title="Supprimer l'équipement"
                              aria-label={`Supprimer ${eq.nom}`}
                              onClick={() => setEquipToDelete(eq)}
                              className="w-8 h-8 rounded-[6px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {activeTab === "images" && (
        <div className="space-y-6 max-w-4xl">
          <Card className="space-y-4">
            <CardHeader
              title="Logo de l'établissement"
              subtitle="Affiché sur le portail interne et les documents imprimés"
            />
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-20 h-20 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center overflow-hidden shrink-0">
                {logo ? (
                  <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <School className="w-[28px] h-[28px] text-[var(--text-faint)]" strokeWidth={1.75} aria-hidden="true" />
                )}
              </div>
              <div className="space-y-2">
                <label className="inline-flex items-center gap-2 px-3 py-2 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] rounded-[6px] text-[13px] font-medium border border-[var(--border-hairline)] cursor-pointer transition-colors">
                  <Edit2 className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  <span>Changer le logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, setLogo)}
                  />
                </label>
                <p className="text-[12px] text-[var(--text-muted)]">
                  Format PNG ou JPG recommandé (max 2 Mo).
                </p>
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <CardHeader
              title="Photo de profil de la page d'accueil"
              subtitle="Affichée dans la barre d'accueil publique pour les liens partagés"
            />
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-20 h-20 rounded-full p-0.5 border-2 border-[var(--brand-primary)] bg-[var(--bg-surface)] shrink-0">
                <div className="w-full h-full rounded-full overflow-hidden bg-[var(--bg-muted)] flex items-center justify-center">
                  {landingProfilePhoto ? (
                    <img
                      src={landingProfilePhoto}
                      alt="Photo de profil accueil"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <School className="w-[28px] h-[28px] text-[var(--text-faint)]" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-2 px-3 py-2 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] rounded-[6px] text-[13px] font-medium border border-[var(--border-hairline)] cursor-pointer transition-colors">
                    <Edit2 className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Changer l&apos;avatar d&apos;accueil</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, setLandingProfilePhoto)}
                    />
                  </label>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    icon={RefreshCw}
                    onClick={() => setLandingProfilePhoto("/assets/landing_profile_avatar.jpg")}
                  >
                    Photo par défaut
                  </Button>
                </div>
                <p className="text-[12px] text-[var(--text-muted)]">
                  Enregistrez les modifications en bas de page pour publier l&apos;avatar dans la base de données.
                </p>
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <CardHeader
              title="Images de la page d'accueil (diaporama)"
              subtitle="Gérez les diapositives, badges et textes affichés sur la page publique"
              action={
                <Button variant="secondary" size="sm" icon={Plus} onClick={handleAddSlide}>
                  Ajouter une photo
                </Button>
              }
            />

            <div className="space-y-4">
              {slides.map((slide, index) => (
                <div
                  key={index}
                  className="bg-[var(--bg-subtle)] rounded-[8px] border border-[var(--border-hairline)] p-4 relative"
                >
                  <Button
                    type="button"
                    variant="destructiveOutline"
                    size="sm"
                    icon={Trash2}
                    iconOnly
                    aria-label="Supprimer cette diapositive"
                    onClick={() => handleRemoveSlide(index)}
                    className="absolute top-3 right-3 z-10"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-5">
                      <div className="aspect-video bg-[var(--bg-surface)] rounded-[6px] border border-[var(--border-hairline)] overflow-hidden flex items-center justify-center relative">
                        {slide.image ? (
                          <img
                            src={slide.image}
                            alt="Slide"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center text-[var(--text-faint)]">
                            <Image className="w-[28px] h-[28px] mx-auto mb-1" strokeWidth={1.75} aria-hidden="true" />
                            <span className="text-[12px]">Aucune image</span>
                          </div>
                        )}
                        <label className="absolute inset-0 bg-[#090F1E]/60 opacity-0 hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                          <span className="px-3 py-1.5 bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)] text-[12px] font-medium rounded-[6px] inline-flex items-center gap-1.5">
                            <Edit2 className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                            Modifier la photo
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e, (res) => handleUpdateSlide(index, "image", res))
                            }
                          />
                        </label>
                      </div>
                    </div>

                    <div className="md:col-span-7 space-y-3 pr-8 md:pr-10">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                          label="Titre principal"
                          value={slide.title}
                          onChange={(e) => handleUpdateSlide(index, "title", e.target.value)}
                          placeholder="Ex : Rentrée scolaire"
                        />
                        <Input
                          label="Badge"
                          value={slide.badge}
                          onChange={(e) => handleUpdateSlide(index, "badge", e.target.value)}
                          placeholder="Ex : Information"
                        />
                      </div>

                      <Textarea
                        label="Paragraphe descriptif"
                        value={slide.desc}
                        onChange={(e) => handleUpdateSlide(index, "desc", e.target.value)}
                        rows={2}
                        placeholder="Texte accompagnant cette photo..."
                      />

                      <Input
                        label="Texte du bouton d'action"
                        value={slide.action}
                        onChange={(e) => handleUpdateSlide(index, "action", e.target.value)}
                        placeholder="Ex : Voir plus"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {slides.length === 0 && (
                <div className="text-center p-8 border border-dashed border-[var(--border-hairline)] rounded-[8px] bg-[var(--bg-subtle)]">
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Aucune image configurée pour le diaporama d&apos;accueil.
                  </p>
                </div>
              )}
            </div>
          </Card>

          <Card className="space-y-4">
            <CardHeader
              title="Les 3 cycles de l'établissement"
              subtitle="Cartes de présentation sur la page d'accueil"
            />

            <div className="space-y-4">
              {cycles.map((cycle, index) => (
                <div
                  key={index}
                  className="bg-[var(--bg-subtle)] rounded-[8px] border border-[var(--border-hairline)] p-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4">
                      <div className="aspect-video bg-[var(--bg-surface)] rounded-[6px] border border-[var(--border-hairline)] overflow-hidden flex items-center justify-center relative">
                        {cycle.image ? (
                          <img
                            src={cycle.image}
                            alt="Cycle"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Image className="w-[28px] h-[28px] text-[var(--text-faint)]" strokeWidth={1.75} aria-hidden="true" />
                        )}
                        <label className="absolute inset-0 bg-[#090F1E]/60 opacity-0 hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                          <span className="px-3 py-1.5 bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)] text-[12px] font-medium rounded-[6px] inline-flex items-center gap-1.5">
                            <Edit2 className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                            Modifier la photo
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e, (res) => {
                                const newCycles = [...cycles];
                                newCycles[index].image = res;
                                setCycles(newCycles);
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>

                    <div className="md:col-span-8 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                          label="Titre de la section"
                          value={cycle.titre}
                          onChange={(e) => {
                            const newCycles = [...cycles];
                            newCycles[index].titre = e.target.value;
                            setCycles(newCycles);
                          }}
                        />
                        <Input
                          label="Badge"
                          value={cycle.badge}
                          onChange={(e) => {
                            const newCycles = [...cycles];
                            newCycles[index].badge = e.target.value;
                            setCycles(newCycles);
                          }}
                        />
                      </div>
                      <Textarea
                        label="Description courte"
                        value={cycle.desc}
                        onChange={(e) => {
                          const newCycles = [...cycles];
                          newCycles[index].desc = e.target.value;
                          setCycles(newCycles);
                        }}
                        rows={2}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-4 border-t border-[var(--border-hairline)]">
              <Button
                variant="primary"
                icon={CheckCircle2}
                loading={isSaving}
                disabled={isSaving}
                onClick={handleSaveImagesConfig}
              >
                {isSaving ? "Enregistrement..." : "Enregistrer les modifications"}
              </Button>
            </div>
          </Card>
        </div>
      )}

      <Modal
        isOpen={isEquipModalOpen}
        onClose={() => setIsEquipModalOpen(false)}
        title={editingEquip ? "Modifier l'équipement" : "Ajouter un équipement"}
        subtitle="Article disponible dans la facturation scolaire."
        size="sm"
      >
        <form onSubmit={handleSaveEquipement} className="space-y-4">
          <RequiredFieldsNotice />
          <Input
            label="Nom de l'équipement"
            required
            value={equipForm.nom}
            onChange={(e) => setEquipForm({ ...equipForm, nom: e.target.value })}
            placeholder="Ex. Uniforme scolaire complet"
          />
          <Select
            label="Catégorie"
            value={equipForm.categorie}
            onChange={(e) => setEquipForm({ ...equipForm, categorie: e.target.value })}
            options={[
              { value: "Habillement", label: "Habillement / Uniforme" },
              { value: "Fournitures", label: "Fournitures & Manuels" },
              { value: "Administration", label: "Documents & Cartes" },
              { value: "Laboratoire", label: "Matériel pédagogique" },
              { value: "Autre", label: "Autre" },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Prix unitaire"
              required
              type="number"
              min="0.5"
              step="0.01"
              value={equipForm.prix_unitaire}
              onChange={(e) => setEquipForm({ ...equipForm, prix_unitaire: e.target.value })}
              placeholder="Ex. 25"
            />
            <Select
              label="Devise"
              value={equipForm.devise}
              onChange={(e) => setEquipForm({ ...equipForm, devise: e.target.value })}
              options={[
                { value: "USD", label: "USD" },
                { value: "CDF", label: "CDF" },
              ]}
            />
          </div>
          <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsEquipModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" loading={isSaving} disabled={isSaving}>
              {isSaving ? "Enregistrement..." : editingEquip ? "Enregistrer" : "Ajouter"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        isOpen={Boolean(equipToDelete)}
        onClose={() => setEquipToDelete(null)}
        onConfirm={handleConfirmDeleteEquip}
        title="Supprimer l'équipement"
        objectName={equipToDelete?.nom || ""}
        description="Cet article sera retiré du catalogue des équipements."
      />

      <ConfirmDeleteModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={() => {
          resetToInitialData();
          setIsResetModalOpen(false);
        }}
        title="Réinitialiser les données"
        objectName="l'ensemble de la base locale"
        description="Cette action restaurera les données d'origine et effacera les modifications locales non sauvegardées."
        confirmLabel="Réinitialiser"
      />
    </div>
  );
}
