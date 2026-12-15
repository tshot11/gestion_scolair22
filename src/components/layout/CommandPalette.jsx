import React, { useState, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { Search, X, ChevronRight, ArrowRight } from "lucide-react";
import { getInitials } from "../../utils/format";

export function CommandPalette() {
  const {
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    setCurrentView,
    setSelectedEleveId,
    data,
    hasPermission,
  } = useApp();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setIsCommandPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setIsCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const q = query.trim().toLowerCase();

  const filteredStudents = (data?.eleves || [])
    .filter((e) =>
      `${e.nom} ${e.prenom} ${e.matricule}`.toLowerCase().includes(q)
    )
    .slice(0, 5);

  const filteredTeachers = (data?.enseignants || [])
    .filter((t) =>
      `${t.nom} ${t.prenom} ${t.specialite || ""}`.toLowerCase().includes(q)
    )
    .slice(0, 4);

  const navigationItems = [
    { title: "Tableau de bord", view: "dashboard" },
    { title: "Élèves et inscriptions", view: "eleves" },
    { title: "Pointage des présences", view: "presences" },
    { title: "Trésorerie et minervals", view: "finance" },
    { title: "Bulletins scolaires RDC", view: "bulletin" },
    { title: "Discipline et sanctions", view: "discipline" },
    { title: "Emploi du temps", view: "horaires" },
    { title: "Classes et salles", view: "classes" },
  ].filter(
    (item) =>
      hasPermission(item.view) &&
      item.title.toLowerCase().includes(q)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#111827]/40 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Recherche globale"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setIsCommandPaletteOpen(false);
      }}
    >
      <div className="bg-white border border-[#E5E7EB] rounded-[8px] w-full max-w-[560px] shadow-xl overflow-hidden">
        <div className="flex items-center px-4 h-12 border-b border-[#E5E7EB] gap-3">
          <Search className="w-4 h-4 text-[#6B7280] shrink-0" aria-hidden="true" />
          <input
            type="text"
            placeholder="Rechercher un élève, enseignant ou page..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-[14px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Effacer"
              className="w-7 h-7 rounded-[4px] flex items-center justify-center text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(false)}
              className="px-2 py-0.5 rounded-[4px] bg-[#F9FAFB] border border-[#E5E7EB] text-[11px] font-mono text-[#6B7280] cursor-pointer"
            >
              Échap
            </button>
          )}
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {navigationItems.length > 0 && (
            <div>
              <div className="text-[12px] font-medium text-[#6B7280] px-2 mb-1.5">
                Navigation rapide
              </div>
              <div className="space-y-0.5">
                {navigationItems.map((item) => (
                  <button
                    key={item.view}
                    type="button"
                    onClick={() => {
                      setCurrentView(item.view);
                      setIsCommandPaletteOpen(false);
                    }}
                    className="w-full h-9 px-3 rounded-[6px] flex items-center justify-between text-left text-[13px] font-medium text-[#111827] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <ArrowRight className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                      <span>{item.title}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF]" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredStudents.length > 0 && (
            <div>
              <div className="text-[12px] font-medium text-[#6B7280] px-2 mb-1.5">
                Élèves ({filteredStudents.length})
              </div>
              <div className="space-y-1">
                {filteredStudents.map((eleve) => {
                  const classe = (data?.classes || []).find(
                    (c) => c.id === eleve.classe_id
                  );
                  return (
                    <button
                      key={eleve.id}
                      type="button"
                      onClick={() => {
                        setSelectedEleveId(eleve.id);
                        setCurrentView("eleve-detail");
                        setIsCommandPaletteOpen(false);
                      }}
                      className="w-full px-3 py-2 rounded-[6px] border border-transparent hover:border-[#E5E7EB] hover:bg-[#F9FAFB] flex items-center justify-between text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#374151] flex items-center justify-center font-semibold text-[11px] shrink-0">
                          {getInitials(eleve.prenom, eleve.nom)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-[#111827] truncate">
                            {eleve.nom} {eleve.prenom}
                          </div>
                          <div className="text-[12px] text-[#6B7280] tabular-nums truncate">
                            {eleve.matricule} {classe ? `· ${classe.nom}` : ""}
                          </div>
                        </div>
                      </div>
                      <span className="text-[12px] font-medium text-[#1D4ED8] shrink-0">
                        Voir dossier
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredTeachers.length > 0 && (
            <div>
              <div className="text-[12px] font-medium text-[#6B7280] px-2 mb-1.5">
                Enseignants ({filteredTeachers.length})
              </div>
              <div className="space-y-1">
                {filteredTeachers.map((teacher) => (
                  <button
                    key={teacher.id}
                    type="button"
                    onClick={() => {
                      setCurrentView("enseignants");
                      setIsCommandPaletteOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-[6px] border border-transparent hover:border-[#E5E7EB] hover:bg-[#F9FAFB] flex items-center justify-between text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#374151] flex items-center justify-center font-semibold text-[11px] shrink-0">
                        {getInitials(teacher.prenom, teacher.nom)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-[#111827] truncate">
                          {teacher.nom} {teacher.prenom}
                        </div>
                        <div className="text-[12px] text-[#6B7280] truncate">
                          {teacher.specialite || "Enseignant"}
                        </div>
                      </div>
                    </div>
                    <span className="text-[12px] text-[#6B7280] font-mono tabular-nums">
                      {teacher.matricule}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredStudents.length === 0 &&
            filteredTeachers.length === 0 &&
            navigationItems.length === 0 && (
              <div className="py-8 text-center text-[#6B7280] text-[13px]">
                Aucun résultat pour « {query} »
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
