import React from "react";
import { useApp } from "../../context/AppContext";
import { Search, Bell, Menu, ArrowLeft, School } from "lucide-react";
import { ThemeToggle } from "../ui/ThemeToggle";

const MOBILE_TITLES = {
  dashboard: "Tableau de bord",
  eleves: "Élèves",
  "eleve-detail": "Dossier élève",
  enseignants: "Enseignants",
  classes: "Classes et salles",
  cours: "Cours",
  horaires: "Emploi du temps",
  presences: "Présences",
  discipline: "Discipline",
  resultats: "Palmarès",
  palmares: "Palmarès",
  bulletin: "Bulletins RDC",
  finance: "Trésorerie",
  recu: "Quittance",
  parents: "Espace parents",
  communication: "Messagerie",
  utilisateurs: "Utilisateurs",
  visio: "Visioconférence",
  bibliotheque: "Bibliothèque",
  parametres: "Paramètres",
  settings: "Paramètres",
  eleve_portal: "Portail élève",
};

export function MobileHeader({ onOpenMenu }) {
  const {
    currentView,
    setCurrentView,
    setIsCommandPaletteOpen,
    stats,
    data,
    currentUser,
    goBack,
    canGoBack,
  } = useApp();

  const isParentOrStudent =
    currentUser?.role_id === "parent" ||
    currentUser?.role_id === "TUTEUR" ||
    currentUser?.role === "TUTEUR" ||
    currentUser?.role === "PARENT" ||
    currentUser?.role_id === "eleve" ||
    currentUser?.role === "ELEVE" ||
    currentUser?.role === "Élève";

  const title = MOBILE_TITLES[currentView] || "Gestion Scolaire RDC";
  const userName = currentUser
    ? `${currentUser.first_name || currentUser.nom || ""} ${currentUser.last_name || ""}`.trim()
    : "";

  return (
    <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-[#E5E7EB] px-4 py-2.5 w-full max-w-full no-print">
      <div className="flex items-center justify-between gap-2 min-h-[44px]">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Ouvrir le menu de navigation"
            className="w-11 h-11 rounded-[6px] bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] flex items-center justify-center text-[#111827] shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          {canGoBack && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Retour"
              className="w-11 h-11 rounded-[6px] bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] flex items-center justify-center text-[#111827] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          <div className="flex items-center gap-2 min-w-0 flex-1">
            {data?.ecoleConfig?.logo ? (
              <img
                src={data.ecoleConfig.logo}
                alt="Logo"
                className="w-7 h-7 rounded-[6px] object-contain border border-[#E5E7EB] shrink-0"
              />
            ) : (
              <div className="w-7 h-7 rounded-[6px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <School className="w-4 h-4" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-[15px] font-semibold text-[#111827] truncate leading-tight">
                {title}
              </h1>
              {userName && (
                <p className="text-[11px] text-[#6B7280] truncate">
                  {userName} · {currentUser?.role}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle size="mobile" />
          {!isParentOrStudent && (
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              aria-label="Recherche globale"
              className="w-11 h-11 rounded-[6px] bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] flex items-center justify-center text-[#374151] cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setCurrentView("communication")}
            aria-label="Notifications et messagerie"
            className="relative w-11 h-11 rounded-[6px] bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] flex items-center justify-center text-[#374151] cursor-pointer"
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            {stats.unread_notifications > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#DC2626] rounded-full ring-2 ring-white" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
