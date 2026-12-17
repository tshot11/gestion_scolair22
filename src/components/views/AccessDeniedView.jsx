import React from "react";
import { useApp } from "../../context/AppContext";
import { ShieldAlert, Home, Lock, LogOut } from "lucide-react";
import { Button, Card } from "../ui";

export function AccessDeniedView({ requestedView }) {
  const { currentUser, setCurrentView, logout, systemRoles } = useApp();
  const currentRole = currentUser ? systemRoles[currentUser.role_id] : null;

  return (
    <div className="min-h-[65vh] flex items-center justify-center">
      <Card className="max-w-lg w-full p-6 sm:p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-[8px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-[var(--status-error-text)] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="text-[24px] font-semibold text-[var(--text-primary)] leading-[1.2]">
            Accès restreint
          </h1>
          <p className="text-[14px] text-[var(--text-muted)] leading-[1.5] prose-measure mx-auto">
            Votre profil actuel (
            <strong className="font-medium text-[var(--text-primary)]">
              {currentUser?.role || "Utilisateur"}
            </strong>
            ) ne dispose pas des autorisations requises pour ouvrir le module{" "}
            <span className="font-mono text-[13px] text-[var(--text-primary)]">
              {requestedView}
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          {currentRole?.defaultView && (
            <Button
              variant="primary"
              icon={Home}
              onClick={() => setCurrentView(currentRole.defaultView)}
            >
              Mon espace ({currentRole.label})
            </Button>
          )}
          <Button
            variant="secondary"
            icon={Lock}
            onClick={() => setCurrentView("login")}
          >
            Changer de compte
          </Button>
          <Button variant="tertiary" icon={LogOut} onClick={logout}>
            Déconnexion
          </Button>
        </div>
      </Card>
    </div>
  );
}
