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
    <header className="lg:hidden sticky top-0 z-40 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] px-3 sm:px-4 py-2 w-full max-w-full no-print">
      <div className="flex items-center justify-between gap-2 min-h-[44px]">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Ouvrir le menu de navigation"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-primary)] shrink-0 cursor-pointer"
          >
            <Menu className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>

          {canGoBack && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Retour"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-primary)] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}

          <div className="flex items-center gap-2 min-w-0 flex-1">
            {data?.ecoleConfig?.logo ? (
              <img
                src={data.ecoleConfig.logo}
                alt="Logo"
                className={`${canGoBack ? "hidden sm:block" : "block"} w-7 h-7 rounded-[6px] object-contain border border-[var(--border-hairline)] bg-[var(--bg-surface)] shrink-0`}
              />
            ) : (
              <div
                className={`${canGoBack ? "hidden sm:flex" : "flex"} w-7 h-7 rounded-[6px] bg-[var(--brand-tint)] border border-[var(--brand-border)] text-[var(--brand-text)] items-center justify-center shrink-0`}
              >
                <School className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-[14px] sm:text-[15px] font-semibold text-[var(--text-primary)] truncate leading-tight">
                {title}
              </div>
              {userName && (
                <p className="text-[11px] text-[var(--text-muted)] truncate">
                  {userName} · {currentUser?.role}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <ThemeToggle className="w-10 h-10 sm:w-11 sm:h-11" />
          {!isParentOrStudent && (
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              aria-label="Recherche globale"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setCurrentView("communication")}
            aria-label="Notifications et messagerie"
            className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            {stats.unread_notifications > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-[var(--status-error-solid)] rounded-full ring-2 ring-[var(--bg-surface)]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
