import React, { useState, useEffect, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import {
  UserPlus,
  Trash2,
  Pencil,
  CheckCircle2,
  XCircle,
  Save,
} from "lucide-react";
import {
  PageHeader,
  Tabs,
  Table,
  Badge,
  Button,
  Modal,
  ConfirmDeleteModal,
  Input,
  Select,
  PasswordField,
  CopyablePassword,
  RequiredFieldsNotice,
  SensitiveValue,
} from "../ui";
import { getInitials } from "../../utils/format";

const ROLE_OPTIONS = [
  { value: "ADMIN", label: "Administrateur" },
  { value: "PREFET", label: "Préfet des Études" },
  { value: "ENSEIGNANT", label: "Enseignant(e)" },
  { value: "COMPTABLE", label: "Comptable" },
  { value: "CAISSIER", label: "Caissier(ère)" },
  { value: "ELEVE", label: "Élève" },
  { value: "TUTEUR", label: "Tuteur / Parent d'élève" },
];

const EMPTY_FORM = {
  nom: "",
  prenom: "",
  email: "",
  telephone: "",
  password: "",
  role: "ENSEIGNANT",
  eleve_id: "",
  is_active: true,
};

export function UserManagementView() {
  const { data, isSaving, saveUserRecord, deleteUserRecord, showToast } = useApp();
  const eleves = data?.eleves || [];
  const firestoreUsers = data?.utilisateurs || [];

  const [apiUsers, setApiUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState("");
  const [userToDelete, setUserToDelete] = useState(null);
  const [issuedCredentials, setIssuedCredentials] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [activeTab, setActiveTab] = useState("ADMIN");
  const [search, setSearch] = useState("");

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch("/api/users", {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      if (res.ok) {
        const json = await res.json();
        setApiUsers(json.users || []);
      }
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Merge API users and Firestore utilisateurs, prioritizing complete records without duplicates
  const usersList = useMemo(() => {
    const map = new Map();
    const put = (u) => {
      if (!u) return;
      const key = u.email ? `email:${String(u.email).toLowerCase()}` : `id:${String(u.id)}`;
      const existing = map.get(key) || {};
      map.set(key, {
        ...existing,
        ...u,
        prenom: u.prenom ?? existing.prenom ?? "",
        telephone: u.telephone ?? existing.telephone ?? "",
        eleve_id: u.eleve_id ?? existing.eleve_id ?? "",
        is_active: u.is_active !== undefined ? u.is_active : existing.is_active !== false,
      });
    };
    firestoreUsers.forEach(put);
    apiUsers.forEach(put);
    return Array.from(map.values());
  }, [apiUsers, firestoreUsers]);

  const handleOpenCreate = () => {
    setEditId(null);
    setFormError("");
    setForm({
      ...EMPTY_FORM,
      role: activeTab || "ENSEIGNANT",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (u) => {
    setEditId(u.id);
    setFormError("");
    const rawPassword =
      typeof u.password === "string" && !u.password.startsWith("$2")
        ? u.password
        : "";
    setForm({
      nom: u.nom || "",
      prenom: u.prenom || "",
      email: u.email || "",
      telephone: u.telephone || "",
      password: rawPassword,
      role: u.role || "ENSEIGNANT",
      eleve_id: u.eleve_id ? String(u.eleve_id) : "",
      is_active: u.is_active !== false,
    });
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    const ok = await deleteUserRecord(userToDelete);
    if (ok) {
      fetchUsers();
    }
    setUserToDelete(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const cleanNom = form.nom.trim();
    const cleanPrenom = form.prenom.trim();
    const cleanEmail = form.email.trim();
    const cleanPhone = form.telephone.trim();
    const cleanPassword = form.password || "";

    if (!cleanNom) {
      setFormError("Le nom de l'utilisateur est obligatoire.");
      return;
    }
    if (!cleanEmail || cleanEmail.length < 3) {
      setFormError("L'adresse email ou identifiant est obligatoire.");
      return;
    }
    if (!editId && cleanPassword.length < 6) {
      setFormError("Le mot de passe initial doit contenir au moins 6 caractères.");
      return;
    }
    if (editId && cleanPassword.length > 0 && cleanPassword.length < 6) {
      setFormError("Le nouveau mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    const payload = {
      ...(editId ? { id: editId } : {}),
      nom: cleanNom,
      prenom: cleanPrenom,
      email: cleanEmail,
      telephone: cleanPhone,
      role: form.role,
      eleve_id:
        (form.role === "TUTEUR" || form.role === "ELEVE") && form.eleve_id
          ? Number(form.eleve_id) || form.eleve_id
          : null,
      is_active: !!form.is_active,
      ...(cleanPassword ? { password: cleanPassword } : {}),
    };

    const saved = await saveUserRecord(payload, Boolean(editId));
    if (!saved) {
      showToast("Impossible d'enregistrer l'utilisateur.", "error");
      return;
    }

    if (cleanPassword) {
      setIssuedCredentials({
        email: cleanEmail,
        password: cleanPassword,
      });
    }

    setActiveTab(form.role);
    setIsModalOpen(false);
    setForm(EMPTY_FORM);
    fetchUsers();
  };

  const groupedUsers = useMemo(() => {
    return usersList.reduce((acc, user) => {
      const roleKey = user.role || "AUTRE";
      if (!acc[roleKey]) acc[roleKey] = [];
      acc[roleKey].push(user);
      return acc;
    }, {});
  }, [usersList]);

  const roles = useMemo(() => {
    const base = [
      { id: "ADMIN", label: "Administrateurs" },
      { id: "PREFET", label: "Préfets" },
      { id: "ENSEIGNANT", label: "Enseignants" },
      { id: "ELEVE", label: "Élèves" },
      { id: "TUTEUR", label: "Parents et tuteurs" },
      { id: "COMPTABLE", label: "Comptables" },
      { id: "CAISSIER", label: "Caissiers" },
    ];
    Object.keys(groupedUsers).forEach((r) => {
      if (!base.find((x) => x.id === r)) {
        base.push({ id: r, label: r });
      }
    });
    return base;
  }, [groupedUsers]);

  const displayedUsers = (groupedUsers[activeTab] || []).filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.nom || "").toLowerCase().includes(q) ||
      (u.prenom || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.telephone || "").toLowerCase().includes(q)
    );
  });

  const columns = [
    {
      key: "nom",
      label: "Utilisateur",
      sortable: true,
      render: (u) => {
        const displayName = `${u.nom || ""} ${u.prenom || ""}`.trim() || "Utilisateur";
        return (
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-[12px] font-semibold flex items-center justify-center shrink-0">
              {getInitials(u.prenom, u.nom)}
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                {displayName}
              </div>
              <div className="text-[12px] text-[var(--text-muted)] truncate">
                {u.email ? (
                  <SensitiveValue
                    value={u.email}
                    maskType="email"
                    storageKey={`usr_mail_${u.id || u.email}`}
                    label="l'identifiant"
                  />
                ) : (
                  "—"
                )}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "telephone",
      label: "Téléphone",
      render: (u) => (
        <span className="text-[13px] text-[var(--text-secondary)] tabular-nums">
          {u.telephone || "—"}
        </span>
      ),
    },
    {
      key: "role",
      label: "Rôle",
      render: (u) => <Badge variant="info">{u.role}</Badge>,
    },
    {
      key: "is_active",
      label: "Statut",
      render: (u) =>
        u.is_active !== false ? (
          <Badge variant="success" icon={CheckCircle2}>
            Actif
          </Badge>
        ) : (
          <Badge variant="error" icon={XCircle}>
            Inactif
          </Badge>
        ),
    },
    {
      key: "acces",
      label: "Mot de passe",
      render: () => (
        <span className="text-[13px] text-[var(--text-muted)] font-mono">••••••••</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        showBack={false}
        title="Comptes utilisateurs"
        subtitle="Gestion complète des profils, rôles, statuts et mots de passe."
        action={
          <Button variant="primary" icon={UserPlus} onClick={handleOpenCreate}>
            Créer un compte
          </Button>
        }
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={roles.map((r) => ({
          id: r.id,
          label: r.label,
          count: groupedUsers[r.id]?.length || 0,
        }))}
      />

      <Table
        data={displayedUsers}
        columns={columns}
        loading={isLoading}
        searchValue={search}
        onSearchChange={(e) => setSearch(e.target.value)}
        searchPlaceholder="Rechercher par nom, prénom, email ou téléphone..."
        emptyTitle="Aucun compte dans cette catégorie"
        emptyDescription="Créez un compte pour attribuer des accès à ce rôle."
        rowActions={(u) => [
          {
            key: "edit",
            label: "Modifier cet utilisateur",
            title: "Modifier cet utilisateur",
            icon: Pencil,
            onClick: () => handleEdit(u),
          },
          {
            key: "delete",
            label: "Supprimer cet utilisateur",
            title: "Supprimer cet utilisateur",
            icon: Trash2,
            destructive: true,
            onClick: () => setUserToDelete(u),
          },
        ]}
      />

      {/* Create / Full Edit User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editId ? "Modifier l'utilisateur" : "Créer un compte utilisateur"}
        subtitle={
          editId
            ? "Mettez à jour l'identité, le rôle, le statut ou le mot de passe du compte."
            : "Renseignez l'identité, les coordonnées, le rôle et le mot de passe initial."
        }
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <RequiredFieldsNotice />

          {formError && (
            <div className="p-3 rounded-[6px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-[13px] text-[var(--status-error-text)]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nom"
              required
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
              placeholder="Ex. Kasongo"
            />
            <Input
              label="Prénom"
              value={form.prenom}
              onChange={(e) => setForm({ ...form, prenom: e.target.value })}
              placeholder="Ex. Samuel"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email ou identifiant"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Ex. samuel@ecole.cd"
            />
            <Input
              label="Téléphone"
              value={form.telephone}
              onChange={(e) => setForm({ ...form, telephone: e.target.value })}
              placeholder="Ex. +243976121286"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Rôle dans l'établissement"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              options={ROLE_OPTIONS}
            />
            <Select
              label="Statut du compte"
              value={form.is_active ? "active" : "inactive"}
              onChange={(e) =>
                setForm({ ...form, is_active: e.target.value === "active" })
              }
              options={[
                { value: "active", label: "Actif (accès autorisé)" },
                { value: "inactive", label: "Inactif (accès suspendu)" },
              ]}
            />
          </div>

          {(form.role === "TUTEUR" || form.role === "ELEVE") && (
            <Select
              label={
                form.role === "ELEVE"
                  ? "Lier à l'élève dans le registre"
                  : "Élève associé"
              }
              value={form.eleve_id}
              onChange={(e) => setForm({ ...form, eleve_id: e.target.value })}
              options={[
                { value: "", label: "Sélectionner un élève..." },
                ...eleves.map((el) => ({
                  value: String(el.id),
                  label: `${el.matricule ? `[${el.matricule}] ` : ""}${el.nom} ${el.prenom || ""}`,
                })),
              ]}
            />
          )}

          <PasswordField
            label={editId ? "Mot de passe (laisser vide si inchangé)" : "Mot de passe initial"}
            required={!editId}
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder={
              editId
                ? "Saisir un nouveau mot de passe pour le modifier"
                : "Minimum 6 caractères"
            }
            helperText={
              editId
                ? "Laissez ce champ vide pour conserver le mot de passe actuel."
                : "Sera transmis de façon sécurisée à l'utilisateur."
            }
            showStrength
            showRules={!editId || form.password.length > 0}
          />

          <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="primary"
              icon={Save}
              isLoading={isSaving}
              disabled={isSaving}
            >
              {isSaving
                ? "Enregistrement..."
                : editId
                ? "Enregistrer les modifications"
                : "Créer le compte"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Read-only Copyable Temporary Password Confirmation Modal */}
      <Modal
        isOpen={Boolean(issuedCredentials)}
        onClose={() => setIssuedCredentials(null)}
        title="Identifiants enregistrés"
        subtitle="Copiez ce mot de passe maintenant ; il ne sera plus affiché par la suite."
        size="sm"
        footer={
          <div className="w-full flex justify-end">
            <Button variant="primary" onClick={() => setIssuedCredentials(null)}>
              Fermer
            </Button>
          </div>
        }
      >
        {issuedCredentials && (
          <div className="space-y-4">
            <div className="text-[13px] text-[var(--text-secondary)]">
              Compte :{" "}
              <strong className="font-medium text-[var(--text-primary)]">
                {issuedCredentials.email}
              </strong>
            </div>
            <CopyablePassword
              label="Mot de passe attribué"
              value={issuedCredentials.password}
              helperText="Transmettez cet identifiant de manière sécurisée à l'utilisateur."
            />
          </div>
        )}
      </Modal>

      <ConfirmDeleteModal
        isOpen={Boolean(userToDelete)}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isSaving}
        title="Supprimer l'utilisateur"
        objectName={
          userToDelete
            ? `${userToDelete.nom || ""} ${userToDelete.prenom || ""} (${userToDelete.email})`.trim()
            : ""
        }
      />
    </div>
  );
}
