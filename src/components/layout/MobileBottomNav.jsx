import React from "react";
import { useApp } from "../../context/AppContext";
import {
  Home,
  Users,
  Fingerprint,
  Wallet,
  Menu,
  Award,
  BookOpen,
  Video,
} from "lucide-react";

export function MobileBottomNav({ onOpenMenu }) {
  const { currentView, setCurrentView, currentUser, hasPermission } = useApp();

  let navItems = [];
  if (
    currentUser?.role_id === "eleve" ||
    currentUser?.role === "ELEVE" ||
    currentUser?.role === "Élève"
  ) {
    navItems = [
      { id: "eleve_portal", label: "Portail", icon: Home },
      { id: "bulletin", label: "Bulletins", icon: Award },
      { id: "visio", label: "Visio", icon: Video },
      { id: "bibliotheque", label: "Livres", icon: BookOpen },
      { id: "more", label: "Menu", icon: Menu, action: onOpenMenu },
    ];
  } else if (
    currentUser?.role_id === "parent" ||
    currentUser?.role_id === "TUTEUR" ||
    currentUser?.role === "TUTEUR" ||
    currentUser?.role === "PARENT"
  ) {
    navItems = [
      { id: "parents", label: "Enfants", icon: Users },
      { id: "bulletin", label: "Résultats", icon: Award },
      { id: "finance", label: "Finances", icon: Wallet },
      { id: "more", label: "Menu", icon: Menu, action: onOpenMenu },
    ];
  } else if (currentUser?.role_id === "enseignant") {
    navItems = [
      { id: "resultats", label: "Palmarès", icon: Award },
      { id: "presences", label: "Présences", icon: Fingerprint },
      { id: "bulletin", label: "Bulletins", icon: BookOpen },
      { id: "more", label: "Menu", icon: Menu, action: onOpenMenu },
    ];
  } else if (currentUser?.role_id === "comptable") {
    navItems = [
      { id: "finance", label: "Trésorerie", icon: Wallet },
      { id: "eleves", label: "Élèves", icon: Users },
      { id: "more", label: "Menu", icon: Menu, action: onOpenMenu },
    ];
  } else {
    navItems = [
      { id: "dashboard", label: "Accueil", icon: Home },
      { id: "eleves", label: "Élèves", icon: Users },
      { id: "presences", label: "Présences", icon: Fingerprint },
      { id: "finance", label: "Finances", icon: Wallet },
      { id: "more", label: "Menu", icon: Menu, action: onOpenMenu },
    ];
  }

  const accessibleItems = navItems.filter(
    (item) => item.action || hasPermission(item.id)
  );

  const getActiveId = () => {
    if (currentView === "eleves" || currentView === "eleve-detail") return "eleves";
    if (currentView === "finance" || currentView === "recu") return "finance";
    if (currentView === "resultats" || currentView === "palmares") return "resultats";
    return currentView;
  };
  const activeId = getActiveId();

  return (
    <nav
      aria-label="Navigation mobile"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] safe-bottom no-print"
    >
      <div className="flex items-center justify-between gap-1 w-full max-w-md mx-auto px-1.5 py-1.5">
        {accessibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                if (item.action) {
                  item.action();
                } else {
                  setCurrentView(item.id);
                }
              }}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              className={`min-h-[44px] flex-1 min-w-0 px-1 py-1 rounded-[6px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive
                  ? "text-[var(--brand-text-strong)] bg-[var(--brand-tint)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="text-[11px] font-medium leading-none truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
