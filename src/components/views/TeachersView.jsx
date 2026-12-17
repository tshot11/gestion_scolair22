import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { Plus, Trash2, Camera, GraduationCap, Phone, Mail } from "lucide-react";
import {
  PageHeader,
  Table,
  Button,
  Badge,
  Modal,
  ConfirmDeleteModal,
  Input,
  RequiredFieldsNotice,
  SensitiveValue,
} from "../ui";
import { getInitials } from "../../utils/format";

export function TeachersView() {
  const { data, isSaving, addTeacher, deleteTeacher, showToast } = useApp();
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teacherToDelete, setTeacherToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    telephone: "",
    email: "",
    photo: "",
  });

  const enseignants = data?.enseignants || [];
  const classes = data?.classes || [];
  const cours = data?.cours || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enseignants;
    return enseignants.filter((e) =>
      `${e.nom || ""} ${e.prenom || ""} ${e.email || ""} ${e.telephone || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [enseignants, search]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setForm((prev) => ({ ...prev, photo: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleConfirmDelete = async () => {
    if (!teacherToDelete) return;
    await deleteTeacher(teacherToDelete.id);
    setTeacherToDelete(null);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.nom?.trim() || !form.prenom?.trim()) {
      showToast("Veuillez saisir le nom et le prénom de l'enseignant.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const saved = await addTeacher(form);
      if (saved) {
        setIsModalOpen(false);
        setForm({ nom: "", prenom: "", telephone: "", email: "", photo: "" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: "nom",
      label: "Enseignant",
      sortable: true,
      sortValue: (t) => `${t.nom || ""} ${t.prenom || ""}`,
      render: (prof) => (
        <div className="flex items-center gap-3 min-w-0">
          {prof.photo ? (
            <img
              src={prof.photo}
              alt={`${prof.nom} ${prof.prenom}`}
              className="w-8 h-8 rounded-full object-cover border border-[var(--border-hairline)] shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-[12px] font-semibold flex items-center justify-center shrink-0">
              {getInitials(prof.prenom, prof.nom)}
            </div>
          )}
          <div className="min-w-0">
            <div className="font-medium text-[var(--text-primary)] truncate">
              {prof.nom} {prof.prenom}
            </div>
            <div className="text-[12px] text-[var(--text-muted)]">
              <SensitiveValue
                value={prof.email}
                type="email"
                storageKey={`prof_mail_${prof.id}`}
                label={`l'e-mail de ${prof.nom}`}
              />
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "telephone",
      label: "Téléphone",
      numeric: true,
      render: (prof) => (
        <span className="text-[var(--text-secondary)] tabular-nums">
          {prof.telephone || "—"}
        </span>
      ),
    },
    {
      key: "affectation",
      label: "Classes & cours",
      render: (prof) => {
        const titulaireDe = classes.filter((c) => c.prof_id === prof.id);
        const nbCours = cours.filter((c) => c.enseignant_id === prof.id).length;
        return (
          <div className="text-[13px] text-[var(--text-secondary)] tabular-nums">
            {titulaireDe.length > 0
              ? `Titulaire : ${titulaireDe.map((c) => c.nom).join(", ")}`
              : `${nbCours} cours assigné${nbCours > 1 ? "s" : ""}`}
          </div>
        );
      },
    },
    {
      key: "is_active",
      label: "Statut",
      render: (prof) => (
        <Badge variant={prof.is_active !== false ? "success" : "neutral"}>
          {prof.is_active !== false ? "Actif" : "Inactif"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Corps professoral"
        subtitle={`${enseignants.length} enseignant${
          enseignants.length > 1 ? "s" : ""
        } enregistré${enseignants.length > 1 ? "s" : ""} et leurs affectations.`}
        action={
          <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
            Nouvel enseignant
          </Button>
        }
      />

      <Table
        data={filtered}
        columns={columns}
        searchValue={search}
        onSearchChange={(e) => setSearch(e.target.value)}
        searchPlaceholder="Rechercher par nom, prénom ou email..."
        emptyTitle="Aucun enseignant trouvé"
        emptyDescription={
          search
            ? "Aucun enseignant ne correspond à votre recherche."
            : "Ajoutez un premier enseignant pour démarrer."
        }
        emptyAction={
          !search && (
            <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
              Nouvel enseignant
            </Button>
          )
        }
        rowActions={(prof) => [
          {
            key: "delete",
            label: "Supprimer",
            icon: Trash2,
            destructive: true,
            onClick: () => setTeacherToDelete(prof),
          },
        ]}
        mobileCardRender={(prof) => (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[8px] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {prof.photo ? (
                  <img
                    src={prof.photo}
                    alt={`${prof.nom} ${prof.prenom}`}
                    className="w-10 h-10 rounded-full object-cover border border-[var(--border-hairline)] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-[13px] font-semibold flex items-center justify-center shrink-0">
                    {getInitials(prof.prenom, prof.nom)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[var(--text-primary)] truncate">
                    {prof.nom} {prof.prenom}
                  </div>
                  <Badge variant={prof.is_active !== false ? "success" : "neutral"} className="mt-1">
                    {prof.is_active !== false ? "Actif" : "Inactif"}
                  </Badge>
                </div>
              </div>
              <Button
                variant="destructiveOutline"
                size="sm"
                icon={Trash2}
                iconOnly
                aria-label={`Supprimer ${prof.nom} ${prof.prenom}`}
                onClick={() => setTeacherToDelete(prof)}
              />
            </div>

            <div className="pt-2 border-t border-[var(--border-hairline)] space-y-1.5 text-[13px] text-[var(--text-muted)]">
              <div className="flex items-center gap-2">
                <Mail className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <SensitiveValue
                  value={prof.email}
                  type="email"
                  storageKey={`prof_m_mail_${prof.id}`}
                  label={`l'e-mail de ${prof.nom}`}
                />
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="tabular-nums">{prof.telephone || "—"}</span>
              </div>
            </div>
          </div>
        )}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Ajouter un enseignant"
        subtitle="Renseignez les coordonnées du professeur pour le rattacher aux classes."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button
              type="submit"
              form="teacher-create-form"
              variant="primary"
              loading={submitting || isSaving}
              disabled={submitting || isSaving}
            >
              {submitting || isSaving ? "Enregistrement..." : "Enregistrer l'enseignant"}
            </Button>
          </>
        }
      >
        <form id="teacher-create-form" onSubmit={handleAdd} className="space-y-4">
          <RequiredFieldsNotice />

          <div>
            <span className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
              Photo de profil
            </span>
            <div className="flex items-center gap-3">
              {form.photo ? (
                <img
                  src={form.photo}
                  alt="Aperçu"
                  className="w-12 h-12 rounded-full object-cover border border-[var(--border-hairline)]"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-muted)]">
                  <Camera className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
                </div>
              )}
              <label className="inline-flex items-center gap-2 h-9 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[13px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors">
                <GraduationCap className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                <span>Choisir une photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nom"
              required
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
              placeholder="Ex : Mukendi"
            />
            <Input
              label="Prénom"
              required
              value={form.prenom}
              onChange={(e) => setForm({ ...form, prenom: e.target.value })}
              placeholder="Ex : Jean-Pierre"
            />
          </div>

          <Input
            label="Adresse email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="enseignant@ecole.cd"
          />

          <Input
            label="Téléphone"
            type="tel"
            required
            value={form.telephone}
            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
            placeholder="+243..."
          />
        </form>
      </Modal>

      <ConfirmDeleteModal
        isOpen={Boolean(teacherToDelete)}
        onClose={() => setTeacherToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Supprimer l'enseignant"
        objectName={
          teacherToDelete ? `${teacherToDelete.nom} ${teacherToDelete.prenom}` : ""
        }
        description="L'enseignant sera retiré du répertoire. Les cours associés resteront enregistrés."
      />
    </div>
  );
}
