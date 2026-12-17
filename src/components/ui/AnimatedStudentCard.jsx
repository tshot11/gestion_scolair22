import React from "react";
import { ChevronRight } from "lucide-react";
import { Badge } from "./Badge";
import { SensitiveValue } from "./SensitiveValue";
import { getInitials } from "../../utils/format";

export function AnimatedStudentCard({
  eleve,
  classeNom,
  onClick,
  soldeRestant = 0,
}) {
  const isOrder = soldeRestant <= 0;
  const initials = getInitials(eleve.prenom, eleve.nom);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.(e);
        }
      }}
      className="h-full w-full text-left bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] rounded-[8px] p-4 transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {eleve.photo ? (
            <img
              src={eleve.photo}
              alt={`${eleve.prenom} ${eleve.nom}`}
              className="w-10 h-10 rounded-full object-cover border border-[var(--border-hairline)] shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-[13px] font-semibold flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[14px] font-medium text-[var(--text-primary)] truncate">
              {eleve.prenom} {eleve.nom}
            </p>
            <div className="text-[12px] text-[var(--text-muted)] mt-0.5 flex items-center gap-1 flex-wrap">
              <span className="truncate">{classeNom || "Non affecté"} ·</span>
              <SensitiveValue
                value={eleve.matricule}
                type="matricule"
                storageKey={`student_matricule_${eleve.id}`}
                label="le matricule"
                className="font-mono"
              />
            </div>
          </div>
        </div>
        <ChevronRight
          className="w-[18px] h-[18px] text-[var(--text-faint)] shrink-0 mt-1"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </div>

      <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 text-[12px]">
        <Badge variant={isOrder ? "success" : "warning"}>
          {isOrder ? "En ordre" : "Solde en attente"}
        </Badge>
        <span className="text-[var(--text-muted)] tabular-nums">
          {isOrder ? (
            "0 USD dû"
          ) : (
            <SensitiveValue
              value={`${soldeRestant} USD dû`}
              type="amount"
              storageKey={`student_balance_${eleve.id}`}
              label="le solde dû"
            />
          )}
        </span>
      </div>
    </div>
  );
}
