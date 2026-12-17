import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import {
  Users,
  Plus,
  Camera,
  GraduationCap,
  User,
  Edit,
  Trash2,
  Award,
  Key,
  School,
  RefreshCw,
  UserCheck,
  LayoutGrid,
  List,
  Check,
} from "lucide-react";
import {
  PageHeader,
  StatCard,
  Table,
  Button,
  Badge,
  Modal,
  ConfirmDeleteModal,
  Tabs,
  Input,
  Select,
  PasswordField,
  CopyablePassword,
  RequiredFieldsNotice,
  AnimatedStudentCard,
  SensitiveValue,
} from "../ui";
import { getInitials } from "../../utils/format";

export function StudentsView() {
  const {
    data,
    isSaving,
    addEleve,
    updateEleve,
    deleteEleve,
    setSelectedEleveId,
    setCurrentView,
    showToast,
  } = useApp();

  const [search, setSearch] = useState("");
  const [filterClass, setFilterClass] = useState("all");
  const [filterNiveau, setFilterNiveau] = useState("all");
  const [filterOption, setFilterOption] = useState("all");
  const [filterSexe, setFilterSexe] = useState("all");
  const [viewMode, setViewMode] = useState("table");

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [activeTab, setActiveTab] = useState("identity");
  const [generatedPasswordPreview, setGeneratedPasswordPreview] = useState("");
  const [studentToDelete, setStudentToDelete] = useState(null);

  const initialFormState = {
    id: null,
    matricule: "",
    nom: "",
    postnom: "",
    prenom: "",
    sexe: "M",
    date_naissance: "",
    lieu_naissance: "Kolwezi",
    nationalite: "Congolaise",
    adresse: "",
    telephone: "",
    photo: "",
    niveau_id: "",
    option_id: "",
    classe_id: "",
    nom_tuteur: "",
    lien_tuteur: "Père",
    telephone_tuteur: "",
    email_tuteur: "",
    profession_tuteur: "",
    email_eleve: "",
    mot_de_passe_eleve: "",
    est_boursier: false,
    est_cas_social: false,
    statut: "actif",
  };

  const [formData, setFormData] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);

  const classes = data?.classes || [];
  const options = data?.options || [];
  const niveaux = data?.niveaux || [];
  const eleves = data?.eleves || [];

  const filteredEleves = useMemo(() => {
    const q = search.trim().toLowerCase();
    return eleves.filter((e) => {
      const fullName = `${e.nom || ""} ${e.postnom || ""} ${e.prenom || ""}`.toLowerCase();
      const matricule = (e.matricule || "").toLowerCase();
      const email = (e.email_eleve || e.email || "").toLowerCase();
      const tuteur = (e.nom_tuteur || e.nom_parent || "").toLowerCase();

      const matchesSearch =
        !q ||
        fullName.includes(q) ||
        matricule.includes(q) ||
        email.includes(q) ||
        tuteur.includes(q);

      const matchesClass =
        filterClass === "all" || e.classe_id === Number(filterClass);

      const matchesNiveau =
        filterNiveau === "all" ||
        (() => {
          const cls = classes.find((c) => c.id === e.classe_id);
          return cls && cls.niveau_id === Number(filterNiveau);
        })();

      const matchesOption =
        filterOption === "all" ||
        e.option_id === Number(filterOption) ||
        (() => {
          const cls = classes.find((c) => c.id === e.classe_id);
          return cls && cls.option_id === Number(filterOption);
        })();

      const matchesSexe = filterSexe === "all" || e.sexe === filterSexe;

      return matchesSearch && matchesClass && matchesNiveau && matchesOption && matchesSexe;
    });
  }, [eleves, classes, search, filterClass, filterNiveau, filterOption, filterSexe]);

  const generateStrongPassword = () => {
    const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const lower = "abcdefghjkmnpqrstuvwxyz";
    const digits = "23456789";
    const all = upper + lower + digits;
    let pass =
      upper.charAt(Math.floor(Math.random() * upper.length)) +
      lower.charAt(Math.floor(Math.random() * lower.length)) +
      digits.charAt(Math.floor(Math.random() * digits.length));
    for (let i = 0; i < 6; i++) {
      pass += all.charAt(Math.floor(Math.random() * all.length));
    }
    return pass;
  };

  const handleOpenCreate = () => {
    const nextNum =
      (eleves.length > 0 ? Math.max(...eleves.map((e) => Number(e.id) || 0)) : 0) + 1;
    const generatedMatricule = `2025-${String(nextNum).padStart(4, "0")}`;
    const initialPass = generateStrongPassword();

    setFormData({
      ...initialFormState,
      matricule: generatedMatricule,
      classe_id: classes[0]?.id || 1,
      option_id: classes[0]?.option_id || 1,
      niveau_id: classes[0]?.niveau_id || 4,
      mot_de_passe_eleve: initialPass,
    });
    setGeneratedPasswordPreview(initialPass);
    setModalMode("create");
    setActiveTab("identity");
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    const studentClass = classes.find((c) => c.id === student.classe_id);
    setFormData({
      ...initialFormState,
      ...student,
      niveau_id: studentClass?.niveau_id || student.niveau_id || "",
      option_id: student.option_id || studentClass?.option_id || "",
      email_eleve: student.email_eleve || student.email || "",
      mot_de_passe_eleve: student.mot_de_passe_eleve || student.password || "",
    });
    setGeneratedPasswordPreview("");
    setModalMode("edit");
    setActiveTab("identity");
    setIsFormModalOpen(true);
  };

  const handleNameChange = (field, value) => {
    const updated = { ...formData, [field]: value };
    const nomClean = (field === "nom" ? value : updated.nom)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");
    const prenomClean = (field === "prenom" ? value : updated.prenom)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");

    if (modalMode === "create" && (nomClean || prenomClean)) {
      updated.email_eleve = `${prenomClean || "eleve"}.${nomClean || "nouveau"}@ecole.cd`;
    }
    setFormData(updated);
  };

  const handleClassChange = (classeId) => {
    const cid = Number(classeId);
    const cls = classes.find((c) => c.id === cid);
    setFormData((prev) => ({
      ...prev,
      classe_id: cid,
      niveau_id: cls?.niveau_id || prev.niveau_id,
      option_id: cls?.option_id || prev.option_id,
    }));
  };

  const handleGeneratePassword = () => {
    const pass = generateStrongPassword();
    setFormData((prev) => ({ ...prev, mot_de_passe_eleve: pass }));
    setGeneratedPasswordPreview(pass);
    showToast("Nouveau mot de passe généré.", "info");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nom?.trim() || !formData.prenom?.trim()) {
      showToast("Veuillez renseigner au minimum le nom et le prénom.", "error");
      setActiveTab("identity");
      return;
    }

    setSubmitting(true);
    try {
      const saved =
        modalMode === "create"
          ? await addEleve(formData)
          : await updateEleve(formData.id, formData);
      if (saved) {
        setIsFormModalOpen(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (studentToDelete) {
      await deleteEleve(studentToDelete.id);
      setStudentToDelete(null);
    }
  };

  const resetAllFilters = () => {
    setSearch("");
    setFilterClass("all");
    setFilterNiveau("all");
    setFilterOption("all");
    setFilterSexe("all");
  };

  const activeFilterChips = [];
  if (filterNiveau !== "all") {
    const niv = niveaux.find((n) => n.id === Number(filterNiveau));
    activeFilterChips.push({
      key: "niveau",
      label: `Niveau : ${niv?.nom || filterNiveau}`,
      onRemove: () => {
        setFilterNiveau("all");
        setFilterClass("all");
      },
    });
  }
  if (filterClass !== "all") {
    const cls = classes.find((c) => c.id === Number(filterClass));
    activeFilterChips.push({
      key: "classe",
      label: `Classe : ${cls?.nom || filterClass}`,
      onRemove: () => setFilterClass("all"),
    });
  }
  if (filterOption !== "all") {
    const opt = options.find((o) => o.id === Number(filterOption));
    activeFilterChips.push({
      key: "option",
      label: `Option : ${opt?.nom || filterOption}`,
      onRemove: () => setFilterOption("all"),
    });
  }
  if (filterSexe !== "all") {
    activeFilterChips.push({
      key: "sexe",
      label: `Sexe : ${filterSexe === "M" ? "Garçon" : "Fille"}`,
      onRemove: () => setFilterSexe("all"),
    });
  }

  const columns = [
    {
      key: "nom",
      label: "Élève",
      sortable: true,
      sortValue: (e) => `${e.nom || ""} ${e.prenom || ""}`,
      render: (eleve) => {
        const classe = classes.find((c) => c.id === eleve.classe_id);
        return (
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] flex items-center justify-center text-[12px] font-semibold shrink-0 overflow-hidden">
              {eleve.photo ? (
                <img
                  src={eleve.photo}
                  alt={`${eleve.prenom} ${eleve.nom}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                getInitials(eleve.prenom, eleve.nom)
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                {eleve.nom} {eleve.postnom || ""} {eleve.prenom}
              </div>
              <div className="text-[12px] text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
                <span>{classe?.nom || "Classe non assignée"}</span>
                <span>·</span>
                <SensitiveValue
                  value={eleve.matricule || `ELE-${eleve.id}`}
                  type="matricule"
                  storageKey={`stu_mat_${eleve.id}`}
                  label={`le matricule de ${eleve.nom}`}
                  className="font-mono"
                />
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "option",
      label: "Option RDC",
      sortable: true,
      sortValue: (e) => {
        const cls = classes.find((c) => c.id === e.classe_id);
        const opt = options.find((o) => o.id === (e.option_id || cls?.option_id));
        return opt?.nom || "Tronc commun";
      },
      render: (eleve) => {
        const cls = classes.find((c) => c.id === eleve.classe_id);
        const opt = options.find((o) => o.id === (eleve.option_id || cls?.option_id));
        return opt ? (
          <Badge variant="info">{opt.code || opt.nom}</Badge>
        ) : (
          <span className="text-[13px] text-[var(--text-muted)]">Tronc commun</span>
        );
      },
    },
    {
      key: "tuteur",
      label: "Tuteur et contact",
      sortable: true,
      sortValue: (e) => e.nom_tuteur || "",
      render: (eleve) => (
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
            {eleve.nom_tuteur || "Non renseigné"}
          </div>
          <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
            {eleve.telephone_tuteur || eleve.telephone || "—"}
          </div>
        </div>
      ),
    },
    {
      key: "compte",
      label: "Portail élève",
      render: (eleve) => {
        const email = eleve.email_eleve || eleve.email;
        return email ? (
          <div className="min-w-0 space-y-0.5">
            <Badge variant="success">Compte actif</Badge>
            <div className="text-[12px] text-[var(--text-muted)]">
              <SensitiveValue
                value={email}
                type="email"
                storageKey={`stu_mail_${eleve.id}`}
                label={`l'adresse e-mail de ${eleve.nom}`}
              />
            </div>
          </div>
        ) : (
          <Badge variant="neutral">Non configuré</Badge>
        );
      },
    },
    {
      key: "statut",
      label: "Statut",
      render: (eleve) => {
        if (eleve.statut === "suspendu") return <Badge variant="error">Suspendu</Badge>;
        if (eleve.statut === "en_attente") return <Badge variant="warning">En attente</Badge>;
        return (
          <div className="flex items-center gap-1.5">
            <Badge variant="success">Actif</Badge>
            {eleve.est_boursier && <Badge variant="info">Boursier</Badge>}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        showBack={false}
        title="Élèves et inscriptions"
        subtitle="Registre des élèves, affectations par classe et gestion des comptes portail."
        action={
          <div className="flex items-center gap-3 flex-wrap">
            <div className="inline-flex rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Affichage en tableau"
                className={`h-8 px-2.5 rounded-[4px] inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  viewMode === "table"
                    ? "bg-[var(--brand-tint)] text-[var(--brand-text-strong)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <List className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                <span>Tableau</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Affichage en grille"
                className={`h-8 px-2.5 rounded-[4px] inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  viewMode === "grid"
                    ? "bg-[var(--brand-tint)] text-[var(--brand-text-strong)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <LayoutGrid className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                <span>Cartes</span>
              </button>
            </div>
            <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
              Inscrire un élève
            </Button>
          </div>
        }
      />

      {/* 4 KPI Summary Cards in 12-column equal height grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Effectif total"
            value={eleves.length}
            subvalue="Élèves enregistrés"
            icon={Users}
          />
        </div>
        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Garçons / Filles"
            value={`${eleves.filter((e) => e.sexe === "M").length} / ${
              eleves.filter((e) => e.sexe === "F").length
            }`}
            subvalue="Répartition par genre"
            icon={User}
          />
        </div>
        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Secondaire et humanités"
            value={
              eleves.filter((e) => {
                const c = classes.find((cls) => cls.id === e.classe_id);
                return c?.niveau_id === 4;
              }).length
            }
            subvalue="Cycle long avec options"
            icon={GraduationCap}
          />
        </div>
        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Comptes portail actifs"
            value={eleves.filter((e) => e.email_eleve || e.email).length}
            subvalue="Identifiants configurés"
            icon={Key}
          />
        </div>
      </div>

      {viewMode === "table" ? (
        <Table
          data={filteredEleves}
          columns={columns}
          searchValue={search}
          onSearchChange={(e) => setSearch(e.target.value)}
          searchPlaceholder="Rechercher par nom, matricule, email ou tuteur..."
          onRowClick={(eleve) => {
            setSelectedEleveId(eleve.id);
            setCurrentView("eleve-detail");
          }}
          filters={[
            {
              key: "niveau",
              label: "Niveau",
              value: filterNiveau,
              onChange: (val) => {
                setFilterNiveau(val);
                setFilterClass("all");
              },
              options: [
                { value: "all", label: "Tous les niveaux" },
                ...niveaux.map((n) => ({ value: String(n.id), label: n.nom })),
              ],
            },
            {
              key: "classe",
              label: "Classe",
              value: filterClass,
              onChange: setFilterClass,
              options: [
                { value: "all", label: "Toutes les classes" },
                ...classes
                  .filter((c) => filterNiveau === "all" || c.niveau_id === Number(filterNiveau))
                  .map((c) => ({ value: String(c.id), label: c.nom })),
              ],
            },
            {
              key: "option",
              label: "Option",
              value: filterOption,
              onChange: setFilterOption,
              options: [
                { value: "all", label: "Toutes les options" },
                ...options.map((opt) => ({ value: String(opt.id), label: opt.nom })),
              ],
            },
            {
              key: "sexe",
              label: "Sexe",
              value: filterSexe,
              onChange: setFilterSexe,
              options: [
                { value: "all", label: "Tous (M/F)" },
                { value: "M", label: "Garçons" },
                { value: "F", label: "Filles" },
              ],
            },
          ]}
          activeFilterChips={activeFilterChips}
          onResetFilters={resetAllFilters}
          emptyTitle="Aucun élève trouvé"
          emptyDescription="Aucun dossier scolaire ne correspond aux critères sélectionnés."
          emptyAction={
            <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenCreate}>
              Inscrire un élève
            </Button>
          }
          rowActions={(eleve) => [
            {
              key: "detail",
              label: "Voir le dossier",
              icon: UserCheck,
              onClick: () => {
                setSelectedEleveId(eleve.id);
                setCurrentView("eleve-detail");
              },
            },
            {
              key: "bulletin",
              label: "Bulletin scolaire",
              icon: Award,
              onClick: () => {
                setSelectedEleveId(eleve.id);
                setCurrentView("bulletin");
              },
            },
            {
              key: "edit",
              label: "Modifier",
              icon: Edit,
              onClick: () => handleOpenEdit(eleve),
            },
            {
              key: "delete",
              label: "Supprimer",
              icon: Trash2,
              destructive: true,
              onClick: () => setStudentToDelete(eleve),
            },
          ]}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {filteredEleves.map((eleve) => {
            const classe = classes.find((c) => c.id === eleve.classe_id);
            return (
              <div key={eleve.id} className="md:col-span-6 lg:col-span-4">
                <AnimatedStudentCard
                  eleve={eleve}
                  classeNom={classe?.nom}
                  onClick={() => {
                    setSelectedEleveId(eleve.id);
                    setCurrentView("eleve-detail");
                  }}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={
          modalMode === "create"
            ? "Inscrire un nouvel élève"
            : "Modifier le dossier élève"
        }
        subtitle="État civil, affectation pédagogique, responsable légal et accès portail."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <RequiredFieldsNotice />

          <Tabs
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={[
              { id: "identity", label: "Identité", icon: User },
              { id: "academic", label: "Classe et option", icon: School },
              { id: "guardian", label: "Tuteur", icon: Users },
              { id: "account", label: "Compte élève", icon: Key },
            ]}
          />

          {activeTab === "identity" && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-[var(--border-hairline)]">
                <div className="w-16 h-16 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] flex items-center justify-center overflow-hidden shrink-0">
                  {formData.photo ? (
                    <img
                      src={formData.photo}
                      alt="Photo élève"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-[28px] h-[28px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="text-[13px] font-medium text-[var(--text-primary)]">
                    Photo de profil
                  </div>
                  <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] text-[13px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors">
                    <Camera className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Choisir une image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () =>
                            setFormData((prev) => ({
                              ...prev,
                              photo: reader.result,
                              photoFile: file,
                            }));
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Nom de famille"
                  required
                  value={formData.nom}
                  onChange={(e) => handleNameChange("nom", e.target.value)}
                  placeholder="Ex. Kasongo"
                />
                <Input
                  label="Postnom"
                  value={formData.postnom}
                  onChange={(e) => handleNameChange("postnom", e.target.value)}
                  placeholder="Ex. Tshilombo"
                />
                <Input
                  label="Prénom"
                  required
                  value={formData.prenom}
                  onChange={(e) => handleNameChange("prenom", e.target.value)}
                  placeholder="Ex. Samuel"
                />
                <Select
                  label="Sexe"
                  value={formData.sexe}
                  onChange={(e) => setFormData({ ...formData, sexe: e.target.value })}
                  options={[
                    { value: "M", label: "Masculin (Garçon)" },
                    { value: "F", label: "Féminin (Fille)" },
                  ]}
                />
                <Input
                  label="Date de naissance"
                  type="date"
                  value={formData.date_naissance}
                  onChange={(e) =>
                    setFormData({ ...formData, date_naissance: e.target.value })
                  }
                />
                <Input
                  label="Lieu de naissance"
                  value={formData.lieu_naissance}
                  onChange={(e) =>
                    setFormData({ ...formData, lieu_naissance: e.target.value })
                  }
                  placeholder="Ex. Kolwezi"
                />
                <Input
                  label="Adresse de résidence"
                  value={formData.adresse}
                  onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                  placeholder="Ex. Kolwezi, Quartier Biashara"
                />
                <Input
                  label="Téléphone de l'élève"
                  type="tel"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                  placeholder="Ex. +243976121286"
                />
              </div>

              <label className="flex items-center gap-3 p-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.est_boursier}
                  onChange={(e) =>
                    setFormData({ ...formData, est_boursier: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-[var(--border-strong)] accent-[var(--brand-primary)]"
                />
                <div>
                  <span className="text-[13px] font-medium text-[var(--text-primary)] block">
                    Statut boursier ou cas social
                  </span>
                  <span className="text-[12px] text-[var(--text-muted)]">
                    Bénéficie d&apos;une exonération ou réduction des frais scolaires.
                  </span>
                </div>
              </label>
            </div>
          )}

          {activeTab === "academic" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Niveau scolaire"
                  value={formData.niveau_id}
                  onChange={(e) =>
                    setFormData({ ...formData, niveau_id: Number(e.target.value) })
                  }
                  options={[
                    { value: "", label: "Sélectionner le niveau" },
                    ...niveaux.map((n) => ({ value: String(n.id), label: n.nom })),
                  ]}
                />
                <Select
                  label="Option ou filière (RDC)"
                  value={formData.option_id}
                  onChange={(e) =>
                    setFormData({ ...formData, option_id: Number(e.target.value) })
                  }
                  options={[
                    { value: "", label: "Tronc commun / Sans option" },
                    ...options.map((opt) => ({
                      value: String(opt.id),
                      label: `${opt.nom} (${opt.section || opt.code})`,
                    })),
                  ]}
                />
                <Select
                  label="Classe d'affectation"
                  required
                  value={formData.classe_id}
                  onChange={(e) => handleClassChange(e.target.value)}
                  options={[
                    { value: "", label: "Choisir la classe" },
                    ...classes.map((cls) => {
                      const opt = options.find((o) => o.id === cls.option_id);
                      return {
                        value: String(cls.id),
                        label: `${cls.nom}${opt ? ` (${opt.nom})` : ""}`,
                      };
                    }),
                  ]}
                />
                <Select
                  label="Statut de scolarité"
                  value={formData.statut}
                  onChange={(e) => setFormData({ ...formData, statut: e.target.value })}
                  options={[
                    { value: "actif", label: "Actif" },
                    { value: "en_attente", label: "En attente" },
                    { value: "suspendu", label: "Suspendu" },
                  ]}
                />
                <Input
                  label="Numéro matricule"
                  value={formData.matricule}
                  onChange={(e) => setFormData({ ...formData, matricule: e.target.value })}
                  placeholder="Ex. 2025-0012"
                  className="font-mono tabular-nums"
                />
              </div>
            </div>
          )}

          {activeTab === "guardian" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nom complet du tuteur"
                required
                value={formData.nom_tuteur}
                onChange={(e) => setFormData({ ...formData, nom_tuteur: e.target.value })}
                placeholder="Ex. Jean Kasongo Mwamba"
              />
              <Select
                label="Lien de parenté"
                value={formData.lien_tuteur}
                onChange={(e) => setFormData({ ...formData, lien_tuteur: e.target.value })}
                options={[
                  { value: "Père", label: "Père" },
                  { value: "Mère", label: "Mère" },
                  { value: "Tuteur légal", label: "Tuteur légal" },
                  { value: "Oncle", label: "Oncle" },
                  { value: "Tante", label: "Tante" },
                  { value: "Autre", label: "Autre" },
                ]}
              />
              <Input
                label="Téléphone du tuteur"
                required
                type="tel"
                value={formData.telephone_tuteur}
                onChange={(e) =>
                  setFormData({ ...formData, telephone_tuteur: e.target.value })
                }
                placeholder="Ex. +243976121286"
                helperText="Utilisé pour les alertes d'absence et rappels de frais."
              />
              <Input
                label="Email du tuteur"
                type="email"
                value={formData.email_tuteur}
                onChange={(e) => setFormData({ ...formData, email_tuteur: e.target.value })}
                placeholder="Ex. tuteur@email.com"
              />
              <Input
                label="Profession du tuteur"
                value={formData.profession_tuteur}
                onChange={(e) =>
                  setFormData({ ...formData, profession_tuteur: e.target.value })
                }
                placeholder="Ex. Ingénieur, Enseignant"
              />
            </div>
          )}

          {activeTab === "account" && (
            <div className="space-y-4">
              <Input
                label="Email de connexion élève"
                required
                type="email"
                value={formData.email_eleve}
                onChange={(e) => setFormData({ ...formData, email_eleve: e.target.value })}
                placeholder="Ex. prenom.nom@ecole.cd"
                helperText="Identifiant utilisé pour accéder au portail élève."
              />

              <div className="space-y-2">
                <div className="flex items-center justify-end">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    icon={RefreshCw}
                    onClick={handleGeneratePassword}
                  >
                    Générer un mot de passe
                  </Button>
                </div>

                <PasswordField
                  label={
                    modalMode === "create"
                      ? "Mot de passe initial"
                      : "Nouveau mot de passe (laisser vide pour conserver l'actuel)"
                  }
                  required={modalMode === "create"}
                  autoComplete="new-password"
                  value={formData.mot_de_passe_eleve}
                  onChange={(e) =>
                    setFormData({ ...formData, mot_de_passe_eleve: e.target.value })
                  }
                  placeholder="Saisir un mot de passe"
                  showStrength
                  showRules
                />

                {generatedPasswordPreview && (
                  <CopyablePassword
                    label="Mot de passe temporaire généré"
                    value={generatedPasswordPreview}
                    helperText="Copiez ce mot de passe avant de fermer pour le remettre à l'élève."
                  />
                )}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3 flex-wrap">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsFormModalOpen(false)}
            >
              Annuler
            </Button>

            <div className="flex items-center gap-2">
              {activeTab !== "account" && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    if (activeTab === "identity") setActiveTab("academic");
                    else if (activeTab === "academic") setActiveTab("guardian");
                    else if (activeTab === "guardian") setActiveTab("account");
                  }}
                >
                  Suivant
                </Button>
              )}
              <Button
                type="submit"
                variant="primary"
                icon={Check}
                loading={submitting || isSaving}
                disabled={submitting || isSaving}
              >
                {submitting || isSaving
                  ? "Enregistrement..."
                  : modalMode === "create"
                  ? "Enregistrer l'élève"
                  : "Enregistrer les modifications"}
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        isOpen={Boolean(studentToDelete)}
        onClose={() => setStudentToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Supprimer l'élève"
        objectName={
          studentToDelete
            ? `${studentToDelete.nom} ${studentToDelete.prenom} (${studentToDelete.matricule})`
            : ""
        }
        description="Cette action supprimera le dossier de l'élève ainsi que son compte d'accès, ses pointages, paiements et résultats associés."
      />
    </div>
  );
}
