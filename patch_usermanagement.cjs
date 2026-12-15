const fs = require('fs');

const content = `import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Users, UserPlus, Trash2, Edit, CheckCircle2, XCircle, Key, Eye, EyeOff, Copy, Check, AlertTriangle, ShieldCheck } from 'lucide-react';

export function UserManagementView() {
  const { data, showToast } = useApp();
  const eleves = data?.eleves || [];
  
  const [usersList, setUsersList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  
  const [form, setForm] = useState({ nom: '', email: '', password: '', role: 'ENSEIGNANT', eleve_id: '' });
  
  // Onglet actif pour les rôles
  const [activeTab, setActiveTab] = useState('ADMIN');

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch('/api/users', {
        headers: { ...(token ? { 'Authorization': \`Bearer \${token}\` } : {}) }
      });
      if (res.ok) {
        const json = await res.json();
        setUsersList(json.users || []);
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

  const togglePasswordVisibility = (id) => {
    setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyPassword = (id, pwd) => {
    navigator.clipboard?.writeText(pwd);
    setCopiedId(id);
    showToast("Mot de passe copié dans le presse-papiers !");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleEdit = (u) => {
    setEditId(u.id);
    // On ne peut pas récupérer le vrai mot de passe haché depuis la base,
    // mais on offre un champ pour en saisir un nouveau.
    setForm({ nom: u.nom, email: u.email, password: '', role: u.role, eleve_id: u.eleve_id || '' });
    setIsModalOpen(true);
  };

  const handleDeleteClick = (u) => {
    setUserToDelete(u);
  };

  const handleConfirmDelete = async () => {
    const targetId = userToDelete.id;
    const targetName = userToDelete.nom;
    
    try {
      const token = localStorage.getItem("auth_token");
      await fetch(\`/api/users/\${targetId}\`, {
        method: 'DELETE',
        headers: { ...(token ? { 'Authorization': \`Bearer \${token}\` } : {}) }
      });
      showToast(\`Utilisateur "\${targetName}" supprimé avec succès\`);
      fetchUsers(); // refresh
    } catch (err) {
      showToast("Erreur lors de la suppression.", "error");
    }
    setUserToDelete(null);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("auth_token");
      if (editId) {
        await fetch('/api/users/by-email', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': \`Bearer \${token}\` } : {})
          },
          body: JSON.stringify({ email: form.email, password: form.password })
        });
        showToast("Compte utilisateur mis à jour !");
      } else {
        await fetch('/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': \`Bearer \${token}\` } : {})
          },
          body: JSON.stringify({
            nom: form.nom,
            email: form.email,
            password: form.password,
            role: form.role,
            eleve_id: form.eleve_id || null
          })
        });
        showToast("Compte utilisateur créé avec succès !");
      }
      fetchUsers();
    } catch (err) {
      showToast("Erreur lors de l'opération.", "error");
    }
    
    setIsModalOpen(false);
    setForm({ nom: '', email: '', password: '', role: 'ENSEIGNANT', eleve_id: '' });
  };

  // Grouper les utilisateurs par rôle
  const groupedUsers = usersList.reduce((acc, user) => {
    if (!acc[user.role]) acc[user.role] = [];
    acc[user.role].push(user);
    return acc;
  }, {});

  const roles = [
    { id: 'ADMIN', label: 'Admins & Direction' },
    { id: 'PREFET', label: 'Préfets' },
    { id: 'ENSEIGNANT', label: 'Enseignants' },
    { id: 'ELEVE', label: 'Élèves' },
    { id: 'TUTEUR', label: 'Tuteurs/Parents' },
    { id: 'COMPTABLE', label: 'Finances' }
  ];

  // Si on a d'autres rôles comme PARENT ou CAISSIER
  const availableRoles = Object.keys(groupedUsers);
  availableRoles.forEach(r => {
    if (!roles.find(x => x.id === r)) {
      roles.push({ id: r, label: r });
    }
  });

  // Ensure active tab has some users if possible, or keep it on whatever it is
  const displayedUsers = groupedUsers[activeTab] || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 min-h-screen text-slate-200">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-500" />
            Gestion des Utilisateurs
          </h1>
          <p className="text-sm text-blue-200/70 mt-1">Consultez, créez et gérez les comptes d'accès classés par catégorie.</p>
        </div>
        <button 
          onClick={() => { 
            setEditId(null); 
            setForm({ nom: '', email: '', password: '', role: 'ENSEIGNANT', eleve_id: '' }); 
            setIsModalOpen(true); 
          }} 
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all"
        >
          <UserPlus className="w-4 h-4" /> Créer un compte
        </button>
      </div>

      {/* TABS pour les catégories */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide border-b border-[#94C5FF]/10">
        {roles.map(roleObj => {
          const count = groupedUsers[roleObj.id]?.length || 0;
          return (
            <button
              key={roleObj.id}
              onClick={() => setActiveTab(roleObj.id)}
              className={\`px-4 py-2.5 rounded-t-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 \${
                activeTab === roleObj.id
                  ? "bg-[#12305A] text-white border-t border-x border-[#94C5FF]/20"
                  : "text-blue-300/60 hover:text-white hover:bg-[#12305A]/40"
              }\`}
            >
              {roleObj.label}
              <span className={\`px-2 py-0.5 rounded-full text-[10px] \${activeTab === roleObj.id ? "bg-blue-500/20 text-blue-300" : "bg-[#0B1736] text-blue-300/40"}\`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="bg-[#12305A]/30 border border-[#94C5FF]/15 rounded-2xl p-4 sm:p-6 min-h-[400px]">
        {isLoading ? (
          <div className="flex items-center justify-center h-full min-h-[300px]">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : displayedUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-blue-300/50">
             <Users className="w-12 h-12 mb-3 opacity-30" />
             <p className="text-sm">Aucun utilisateur dans cette catégorie.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedUsers.map(u => {
              const isVisible = !!visiblePasswords[u.id];
              const isCopied = copiedId === u.id;

              return (
                <div key={u.id} className="bg-[#0B1736]/60 border border-[#94C5FF]/15 rounded-2xl p-5 hover:bg-[#12305A]/70 transition-colors flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg shrink-0">
                          {u.nom ? u.nom.charAt(0).toUpperCase() : '?'}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-white font-bold text-sm truncate">{u.nom}</h3>
                          <p className="text-[11px] text-blue-200 truncate">{u.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        {u.is_active !== false ? 
                          <span className="inline-flex text-emerald-400" title="Compte actif"><CheckCircle2 className="w-4 h-4" /></span> : 
                          <span className="inline-flex text-rose-400" title="Compte inactif"><XCircle className="w-4 h-4" /></span>
                        }
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between p-2 rounded-xl bg-[#12305A]/45 border border-[#94C5FF]/15">
                        <span className="text-blue-300/70 text-[10px] uppercase font-bold tracking-wider">Rôle</span>
                        <span className="text-blue-100 font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20">{u.role}</span>
                      </div>
                      
                      {u.role === 'ADMIN' && (
                        <div className="flex items-center justify-center gap-2 p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-bold">
                           <ShieldCheck className="w-4 h-4" /> Accès Complet
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-2 pt-4 border-t border-[#94C5FF]/10">
                    <button 
                      onClick={() => handleEdit(u)} 
                      className="flex-1 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                      title="Modifier le compte et le mot de passe"
                    >
                      <Edit className="w-3.5 h-3.5" /> Modifier
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(u)} 
                      className="px-3 py-1.5 text-rose-400 hover:text-white hover:bg-rose-500/20 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                      title="Supprimer définitivement l'utilisateur"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Confirmation de Suppression */}
      {userToDelete && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12305A] border border-rose-500/30 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Supprimer l'utilisateur</h3>
                <p className="text-xs text-blue-200/70">Cette action est irréversible.</p>
              </div>
            </div>
            <p className="text-sm text-blue-200 leading-relaxed">
              Voulez-vous vraiment supprimer le compte de <strong className="text-white">{userToDelete.nom}</strong> (<span className="text-blue-300 font-mono text-xs">{userToDelete.email}</span>) ?
            </p>
            <div className="flex gap-3 pt-2">
              <button 
                type="button" 
                onClick={() => setUserToDelete(null)} 
                className="flex-1 py-2.5 bg-transparent border border-[#94C5FF]/30 text-blue-300 rounded-xl text-xs font-bold hover:bg-blue-500/10 transition-colors"
              >
                Annuler
              </button>
              <button 
                type="button" 
                onClick={handleConfirmDelete} 
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-600/30 transition-colors"
              >
                Confirmer la suppression
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Création / Modification */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12305A]/95 border border-[#94C5FF]/15 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-[#94C5FF]/15 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                {editId ? <Edit className="w-5 h-5 text-blue-400" /> : <UserPlus className="w-5 h-5 text-blue-400" />}
                {editId ? 'Modifier le mot de passe' : 'Créer un nouveau compte'}
              </h2>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-4">
              {!editId && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-blue-300 mb-1">Nom complet</label>
                    <input 
                      required 
                      type="text" 
                      value={form.nom} 
                      onChange={e => setForm({...form, nom: e.target.value})} 
                      className="w-full bg-[#0B1736]/60 border border-[#94C5FF]/15 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" 
                      placeholder="Ex: Samuel Kasongo"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-blue-300 mb-1">Email / Identifiant</label>
                    <input 
                      required 
                      type="text" 
                      value={form.email} 
                      onChange={e => setForm({...form, email: e.target.value})} 
                      className="w-full bg-[#0B1736]/60 border border-[#94C5FF]/15 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" 
                      placeholder="Ex: samuel@ecole.cd"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-blue-300 mb-1">Rôle dans l'établissement</label>
                    <select 
                      value={form.role} 
                      onChange={e => setForm({...form, role: e.target.value})} 
                      className="w-full bg-[#0B1736]/60 border border-[#94C5FF]/15 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="ELEVE">Élève</option>
                      <option value="ENSEIGNANT">Enseignant(e)</option>
                      <option value="ADMIN">Administrateur</option>
                      <option value="PREFET">Préfet des Études</option>
                      <option value="COMPTABLE">Comptable</option>
                      <option value="CAISSIER">Caissier(ère)</option>
                      <option value="TUTEUR">Tuteur / Parent d'élève</option>
                    </select>
                  </div>
                  {(form.role === 'TUTEUR' || form.role === 'ELEVE') && (
                    <div>
                      <label className="block text-xs font-semibold text-blue-300 mb-1">
                        {form.role === 'ELEVE' ? "Lier à l'élève dans le registre" : "Enfant / Élève assigné"}
                      </label>
                      <select 
                        value={form.eleve_id} 
                        onChange={e => setForm({...form, eleve_id: e.target.value})} 
                        className="w-full bg-[#0B1736]/60 border border-[#94C5FF]/15 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                      >
                        <option value="">Sélectionner un élève...</option>
                        {eleves.map(el => (
                          <option key={el.id} value={el.id}>{el.matricule ? \`[\${el.matricule}] \` : ''}{el.nom} {el.prenom}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              )}
              {editId && (
                <div>
                  <p className="text-sm text-blue-200/80 mb-3">
                    Vous modifiez le mot de passe pour <strong>{form.email}</strong>
                  </p>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-amber-400" /> {editId ? 'Nouveau mot de passe' : 'Mot de passe initial'}
                </label>
                <input 
                  required 
                  type="text" 
                  value={form.password} 
                  onChange={e => setForm({...form, password: e.target.value})} 
                  className="w-full bg-[#0B1736]/60 border border-amber-500/30 rounded-xl px-3 py-2 text-amber-200 font-mono text-sm focus:outline-none focus:border-amber-400" 
                  placeholder="Saisissez le mot de passe..."
                />
                <p className="text-[11px] text-blue-300/60 mt-1">L'utilisateur utilisera ce mot de passe exact pour se connecter à son portail.</p>
              </div>

              <div className="flex gap-2 pt-3 border-t border-[#94C5FF]/15">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="flex-1 py-2.5 bg-transparent border border-[#94C5FF]/30 text-blue-300 rounded-xl font-bold hover:bg-blue-500/10 transition-colors text-xs"
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 transition-colors text-xs"
                >
                  {editId ? 'Enregistrer le nouveau mot de passe' : 'Créer le compte'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
`;
fs.writeFileSync('src/components/views/UserManagementView.jsx', content);
console.log("Written UserManagementView.jsx");
