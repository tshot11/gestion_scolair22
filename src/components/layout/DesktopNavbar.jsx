import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Search,
  Bell,
  Smartphone,
  Monitor,
  Globe,
  RotateCcw,
  User,
} from "lucide-react";
import { ConfirmDeleteModal } from "../ui/Modal";
import { ThemeToggle } from "../ui/ThemeToggle";
import { getInitials } from "../../utils/format";

const VIEW_METADATA = {
  dashboard: { section: "Scolarité", title: "Tableau de bord" },
  eleves: { section: "Scolarité", title: "Élèves" },
  "eleve-detail": { section: "Scolarité", title: "Dossier de l'élève" },
  enseignants: { section: "Scolarité", title: "Enseignants" },
  classes: { section: "Scolarité", title: "Classes et salles" },
  cours: { section: "Scolarité", title: "Cours et matières" },
  horaires: { section: "Scolarité", title: "Emploi du temps" },
  presences: { section: "Vie scolaire", title: "Présences et pointage" },
  discipline: { section: "Vie scolaire", title: "Discipline et sanctions" },
  resultats: { section: "Vie scolaire", title: "Palmarès des cotes" },
  palmares: { section: "Vie scolaire", title: "Palmarès des cotes" },
  bulletin: { section: "Vie scolaire", title: "Bulletins scolaires RDC" },
  visio: { section: "Vie scolaire", title: "Visioconférence" },
  bibliotheque: { section: "Vie scolaire", title: "Bibliothèque numérique" },
  finance: { section: "Finances", title: "Trésorerie et minervals" },
  recu: { section: "Finances", title: "Reçu de paiement" },
  parents: { section: "Administration", title: "Parents et tuteurs" },
  communication: { section: "Administration", title: "Messagerie et alertes" },
  utilisateurs: { section: "Administration", title: "Comptes utilisateurs" },
  parametres: { section: "Administration", title: "Paramètres de l'établissement" },
  settings: { section: "Administration", title: "Paramètres de l'établissement" },
  eleve_portal: { section: "Portail élève", title: "Vue d'ensemble" },
};

export function DesktopNavbar() {
  const {
    currentView,
    setCurrentView,
    setIsCommandPaletteOpen,
    stats,
    isMobileSimulator,
    setIsMobileSimulator,
    data,
    currentUser,
    resetToDefaultData,
  } = useApp();

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const isParentOrStudent =
    currentUser?.role_id === "parent" ||
    currentUser?.role_id === "TUTEUR" ||
    currentUser?.role === "TUTEUR" ||
    currentUser?.role === "PARENT" ||
    currentUser?.role_id === "eleve" ||
    currentUser?.role === "ELEVE" ||
    currentUser?.role === "Élève";

  const meta = VIEW_METADATA[currentView] || {
    section: "Gestion scolaire",
    title: "Espace de travail",
  };

  const userName = currentUser
    ? `${currentUser.first_name || currentUser.nom || ""} ${currentUser.last_name || ""}`.trim()
    : "Utilisateur";
  const initials =
    currentUser?.avatar ||
    getInitials(currentUser?.first_name || currentUser?.nom, currentUser?.last_name);

  return (
    <>
      <header className="hidden lg:flex h-16 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-8 items-center justify-between gap-6 sticky top-0 z-30 no-print">
        <div className="min-w-0 flex items-center gap-2 text-[13px]">
          <span className="text-[var(--text-muted)] font-medium truncate">
            {meta.section}
          </span>
          <span className="text-[var(--border-strong)]">/</span>
          <span className="text-[var(--text-primary)] font-semibold truncate">
            {meta.title}
          </span>
          {data?.ecoleConfig?.periode_active && (
            <span className="ml-2 hidden xl:inline-flex items-center px-2 py-0.5 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[12px] font-medium text-[var(--text-secondary)] tabular-nums">
              {data.ecoleConfig.periode_active}
            </span>
          )}
        </div>

        <div className="flex-1 flex justify-center max-w-md">
          {!isParentOrStudent && (
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              className="w-full h-9 px-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-between gap-3 text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">Rechercher un élève, enseignant, page...</span>
              </span>
              <kbd className="px-1.5 py-0.5 rounded-[4px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[11px] font-mono text-[var(--text-muted)] shrink-0">
                ⌘K
              </kbd>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isParentOrStudent && (
            <button
              type="button"
              onClick={() => setIsMobileSimulator(!isMobileSimulator)}
              title="Basculer entre aperçu mobile et plein écran web"
              className={`h-9 px-3 rounded-[6px] border text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isMobileSimulator
                  ? "bg-[var(--brand-tint)] border-[var(--brand-border)] text-[var(--brand-text-strong)]"
                  : "bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
              }`}
            >
              {isMobileSimulator ? (
                <Smartphone className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Monitor className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span className="hidden xl:inline">Aperçu mobile</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCurrentView("landing")}
            title="Page d'accueil de l'école"
            className="h-9 px-3 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Globe className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden xl:inline">Vitrine</span>
          </button>

          <ThemeToggle showLabel />

          <button
            type="button"
            onClick={() => setCurrentView("communication")}
            title="Messagerie et alertes"
            aria-label="Notifications et messages"
            className="relative h-9 w-9 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            {stats.unread_notifications > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--status-error-solid)] rounded-full ring-2 ring-[var(--bg-surface)]" />
            )}
          </button>

          {currentUser?.role_id === "admin" && (
            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              title="Réinitialiser les données par défaut"
              aria-label="Réinitialiser les données par défaut"
              className="h-9 w-9 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--status-error-bg)] hover:border-[var(--status-error-border)] text-[var(--text-muted)] hover:text-[var(--status-error-text)] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}

          {currentUser && (
            <div className="ml-1 pl-3 border-l border-[var(--border-hairline)] flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-[12px] font-semibold flex items-center justify-center overflow-hidden shrink-0">
                {currentUser?.photo ? (
                  <img src={currentUser.photo} alt={userName} className="w-full h-full object-cover" />
                ) : initials ? (
                  initials
                ) : (
                  <User className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                )}
              </div>
              <div className="hidden xl:block leading-tight">
                <div className="text-[13px] font-medium text-[var(--text-primary)] max-w-[140px] truncate">
                  {userName}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] max-w-[140px] truncate">
                  {currentUser.role}
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      <ConfirmDeleteModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={() => {
          resetToDefaultData();
          setIsResetModalOpen(false);
        }}
        title="Réinitialiser les données"
        objectName="l'état actuel de l'établissement"
        description="Cette action restaure les données de base du système. Les modifications non sauvegardées localement seront remplacées."
        confirmLabel="Réinitialiser"
      />
    </>
  );
}
