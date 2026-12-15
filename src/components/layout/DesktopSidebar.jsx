import React from "react";
import { useApp } from "../../context/AppContext";
import {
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
  School,
  LogOut,
  Globe,
  Lock,
  Video,
  LayoutDashboard,
} from "lucide-react";
import { Sidebar } from "../ui/Sidebar";
import { getInitials } from "../../utils/format";

export function DesktopSidebar() {
  const {
    currentView,
    setCurrentView,
    stats,
    data,
    currentUser,
    logout,
    hasPermission,
  } = useApp();

  const isStudent =
    currentUser?.role_id === "eleve" ||
    currentUser?.role === "ELEVE" ||
    currentUser?.role === "Élève";

  const isParent =
    currentUser?.role_id === "parent" ||
    currentUser?.role_id === "TUTEUR" ||
    currentUser?.role === "TUTEUR" ||
    currentUser?.role === "PARENT";

  const studentSections = [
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

  const parentSections = [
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

  const adminStaffSections = [
    {
      label: "Scolarité",
      items: [
        { id: "dashboard", label: "Tableau de bord", icon: Home },
        {
          id: "eleves",
          label: "Élèves",
          icon: Users,
          matchIds: ["eleve-detail"],
        },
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
        {
          id: "resultats",
          label: "Palmarès des cotes",
          icon: Award,
          matchIds: ["palmares"],
        },
        { id: "bulletin", label: "Bulletins RDC", icon: Award },
        { id: "visio", label: "Visioconférence", icon: Video },
        { id: "bibliotheque", label: "Bibliothèque", icon: BookOpen },
      ],
    },
    {
      label: "Finances",
      items: [
        {
          id: "finance",
          label: "Trésorerie",
          icon: Wallet,
          matchIds: ["recu"],
        },
      ],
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
        {
          id: "parametres",
          label: "Paramètres",
          icon: Settings,
          matchIds: ["settings"],
        },
      ],
    },
  ];

  const rawSections = isStudent
    ? studentSections
    : isParent
    ? parentSections
    : adminStaffSections;

  const filteredSections = rawSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => hasPermission(item.id)),
    }))
    .filter((section) => section.items.length > 0);

  const userName = currentUser
    ? `${currentUser.first_name || currentUser.nom || ""} ${currentUser.last_name || ""}`.trim()
    : "Utilisateur";
  const initials = currentUser?.avatar || getInitials(currentUser?.first_name || currentUser?.nom, currentUser?.last_name);

  return (
    <Sidebar
      sections={filteredSections}
      activeId={currentView}
      onSelect={(id) => setCurrentView(id)}
      header={
        <div className="flex items-center justify-between gap-2 w-full min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {data?.ecoleConfig?.logo ? (
              <img
                src={data.ecoleConfig.logo}
                alt="Logo établissement"
                className="w-8 h-8 rounded-[6px] object-contain border border-[#E5E7EB] bg-white shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-[6px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <School className="w-4 h-4" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-[#111827] truncate leading-tight">
                {(data?.ecoleConfig || {}).nom || "Gestion Scolaire"}
              </div>
              <div className="text-[11px] text-[#6B7280] tabular-nums truncate">
                {(data?.ecoleConfig || {}).annee_courante}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView("landing")}
            title="Vitrine de l'école"
            aria-label="Ouvrir la page d'accueil de l'école"
            className="w-7 h-7 rounded-[6px] flex items-center justify-center text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors shrink-0 cursor-pointer"
          >
            <Globe className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      }
      footer={
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#374151] text-[12px] font-semibold flex items-center justify-center shrink-0 overflow-hidden">
              {currentUser?.photo ? (
                <img src={currentUser.photo} alt={userName} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-medium text-[#111827] truncate">
                {userName}
              </div>
              <div className="text-[12px] text-[#6B7280] truncate">
                {currentUser?.role || "Session active"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 pt-2 border-t border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setCurrentView("login")}
              className="flex-1 h-8 px-2.5 rounded-[6px] bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] text-[12px] font-medium text-[#374151] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
              <span>Changer de compte</span>
            </button>
            <button
              type="button"
              onClick={logout}
              title="Se déconnecter"
              aria-label="Se déconnecter"
              className="h-8 w-8 rounded-[6px] bg-white border border-[#E5E7EB] hover:bg-[#FEF2F2] hover:border-[#FECACA] text-[#6B7280] hover:text-[#DC2626] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      }
    />
  );
}
