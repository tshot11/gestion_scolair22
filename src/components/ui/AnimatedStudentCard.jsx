import React from "react";
import { ChevronRight } from "lucide-react";
import { Badge } from "./Badge";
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
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F9FAFB] rounded-[8px] p-4 transition-colors cursor-pointer flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {eleve.photo ? (
            <img
              src={eleve.photo}
              alt={`${eleve.prenom} ${eleve.nom}`}
              className="w-10 h-10 rounded-full object-cover border border-[#E5E7EB] shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#374151] text-[13px] font-semibold flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[14px] font-medium text-[#111827] truncate">
              {eleve.prenom} {eleve.nom}
            </p>
            <p className="text-[12px] text-[#6B7280] mt-0.5 truncate">
              {classeNom || "Non affecté"} ·{" "}
              <span className="font-mono tabular-nums">{eleve.matricule}</span>
            </p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0 mt-1" aria-hidden="true" />
      </div>

      <div className="pt-2.5 border-t border-[#E5E7EB] flex items-center justify-between gap-2 text-[12px]">
        <Badge variant={isOrder ? "success" : "warning"}>
          {isOrder ? "En ordre" : "Solde en attente"}
        </Badge>
        <span className="text-[#6B7280] tabular-nums">
          {isOrder ? "0 USD dû" : `${soldeRestant} USD dû`}
        </span>
      </div>
    </button>
  );
}
