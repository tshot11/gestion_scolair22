import React, { useEffect } from "react";
import { useApp } from "../../context/AppContext";
import {
  Video,
  X,
  Home,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  Fingerprint,
  ShieldAlert,
  Award,
  Wallet,
  HeartHandshake,
  MessageSquare,
  Settings,
  LogOut,
  Lock,
  Globe,
  School,
  LayoutDashboard,
} from "lucide-react";
import { getInitials } from "../../utils/format";

export function MobileDrawerMenu({ isOpen, onClose }) {
  const {
    currentView,
    setCurrentView,
    stats,
    data,
    currentUser,
    logout,
    hasPermission,
  } = useApp();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isStudent =
    currentUser?.role_id === "eleve" ||
    currentUser?.role === "ELEVE" ||
    currentUser?.role === "Élève";

  const isParent =
    currentUser?.role_id === "parent" ||
    currentUser?.role_id === "TUTEUR" ||
    currentUser?.role === "TUTEUR" ||
    currentUser?.role === "PARENT";

  const studentMenuSections = [
    {
      label: "Portail élève",
      items: [
        { id: "eleve_portal", label: "Vue d'ensemble", icon: LayoutDashboard },
        { id: "bulletin", label: "Notes et bulletins", icon: Award },
        { id: "visio", label: "Visioconférence", icon: Video },
        { id: "bibliotheque", label: "Bibliothèque", icon: BookOpen },
        { id: "discipline", label: "Discipline", icon: ShieldAlert },
        { id: "communication", label: "Messagerie", icon: MessageSquare },
      ],
    },
  ];

  const parentMenuSections = [
    {
      label: "Scolarité",
      items: [
        { id: "parents", label: "Mes enfants", icon: Users },
        { id: "bulletin", label: "Résultats", icon: Award },
      ],
    },
    {
      label: "Vie scolaire",
      items: [
        { id: "presences", label: "Présences", icon: Fingerprint },
        { id: "discipline", label: "Discipline", icon: ShieldAlert },
        { id: "visio", label: "Visioconférence", icon: Video },
      ],
    },
    {
      label: "Finances",
      items: [{ id: "finance", label: "Frais et paiements", icon: Wallet }],
    },
    {
      label: "Administration",
      items: [{ id: "communication", label: "Messagerie", icon: MessageSquare }],
    },
  ];

  const staffMenuSections = [
    {
      label: "Scolarité",
      items: [
        { id: "dashboard", label: "Tableau de bord", icon: Home },
        { id: "eleves", label: "Élèves", icon: Users, matchIds: ["eleve-detail"] },
        { id: "enseignants", label: "Enseignants", icon: GraduationCap },
        { id: "classes", label: "Classes et salles", icon: BookOpen },
        { id: "cours", label: "Cours", icon: School },
        { id: "horaires", label: "Emploi du temps", icon: Calendar },
      ],
    },
    {
      label: "Vie scolaire",
      items: [
        { id: "presences", label: "Présences", icon: Fingerprint },
        {
          id: "discipline",
          label: "Discipline",
          icon: ShieldAlert,
          badge: stats.total_incidents_actifs > 0 ? stats.total_incidents_actifs : undefined,
        },
        { id: "resultats", label: "Palmarès des cotes", icon: Award, matchIds: ["palmares"] },
        { id: "bulletin", label: "Bulletins RDC", icon: Award },
        { id: "visio", label: "Visioconférence", icon: Video },
        { id: "bibliotheque", label: "Bibliothèque", icon: BookOpen },
      ],
    },
    {
      label: "Finances",
      items: [{ id: "finance", label: "Trésorerie", icon: Wallet, matchIds: ["recu"] }],
    },
    {
      label: "Administration",
      items: [
        { id: "parents", label: "Parents et tuteurs", icon: HeartHandshake },
        {
          id: "communication",
          label: "Messagerie",
          icon: MessageSquare,
          badge: stats.unread_messages > 0 ? stats.unread_messages : undefined,
        },
        { id: "utilisateurs", label: "Utilisateurs", icon: Lock },
        { id: "parametres", label: "Paramètres", icon: Settings, matchIds: ["settings"] },
      ],
    },
  ];

  const rawSections = isStudent
    ? studentMenuSections
    : isParent
    ? parentMenuSections
    : staffMenuSections;

  const filteredSections = rawSections
    .map((sec) => ({
      ...sec,
      items: sec.items.filter((item) => hasPermission(item.id)),
    }))
    .filter((sec) => sec.items.length > 0);

  const handleNavigate = (viewId) => {
    setCurrentView(viewId);
    onClose();
  };

  const userName = currentUser
    ? `${currentUser.first_name || currentUser.nom || ""} ${currentUser.last_name || ""}`.trim()
    : "Utilisateur";
  const initials = currentUser?.avatar || getInitials(currentUser?.first_name || currentUser?.nom, currentUser?.last_name);

  return (
    <div className="fixed inset-0 z-50 flex no-print" role="dialog" aria-modal="true" aria-label="Menu principal">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#111827]/40 transition-opacity"
        aria-hidden="true"
      />

      <div className="relative z-50 w-[85%] max-w-[300px] bg-white border-r border-[#E5E7EB] shadow-xl flex flex-col justify-between h-full overflow-hidden">
        <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {data?.ecoleConfig?.logo ? (
              <img
                src={data.ecoleConfig.logo}
                alt="Logo"
                className="w-9 h-9 rounded-[6px] object-contain border border-[#E5E7EB] shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-[6px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <School className="w-4 h-4" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-[#111827] truncate">
                {(data?.ecoleConfig || {}).nom}
              </div>
              <div className="text-[12px] text-[#6B7280] tabular-nums truncate">
                {(data?.ecoleConfig || {}).annee_courante}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            className="w-11 h-11 rounded-[6px] flex items-center justify-center text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleNavigate("landing")}
              className="h-11 px-3 rounded-[6px] bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] text-[13px] font-medium text-[#374151] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
              <span>Vitrine</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("login")}
              className="h-11 px-3 rounded-[6px] bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] text-[13px] font-medium text-[#374151] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
              <span>Comptes</span>
            </button>
          </div>

          {filteredSections.map((sec) => (
            <div key={sec.label} className="space-y-1">
              <div className="px-2.5 text-[12px] font-medium text-[#6B7280]">
                {sec.label}
              </div>
              <div className="space-y-0.5">
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    currentView === item.id ||
                    (item.matchIds && item.matchIds.includes(currentView));
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => handleNavigate(item.id)}
                      className={`w-full min-h-[44px] px-3 rounded-[6px] flex items-center justify-between gap-2 text-[14px] font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#EFF6FF] text-[#1D4ED8]"
                          : "text-[#374151] hover:bg-[#F9FAFB] hover:text-[#111827]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? "text-[#1D4ED8]" : "text-[#6B7280]"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-[#E5E7EB] bg-[#F9FAFB] shrink-0 safe-bottom">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#374151] text-[12px] font-semibold flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[#111827] truncate">
                  {userName}
                </div>
                <div className="text-[12px] text-[#6B7280] truncate">
                  {currentUser?.role}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                onClose();
              }}
              className="h-11 px-3 rounded-[6px] bg-white border border-[#FECACA] text-[#DC2626] hover:bg-[#FEF2F2] text-[13px] font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Quitter</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
