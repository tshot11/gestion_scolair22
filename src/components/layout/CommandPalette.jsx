import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "../../context/AppContext";
import { Search, X, ChevronRight, ArrowRight } from "lucide-react";
import { getInitials } from "../../utils/format";
import { formatMaskedValue } from "../ui/SensitiveValue";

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
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[var(--overlay-backdrop)] no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Recherche globale"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsCommandPaletteOpen(false);
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] rounded-[8px] w-full max-w-[560px] shadow-xl overflow-hidden"
          >
            <div className="flex items-center px-4 h-12 border-b border-[var(--border-hairline)] gap-3">
              <Search className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <input
                type="text"
                placeholder="Rechercher un élève, enseignant ou page..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
                className="w-full bg-transparent text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Effacer"
                  className="w-7 h-7 rounded-[4px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  <X className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCommandPaletteOpen(false)}
                  className="px-2 py-0.5 rounded-[4px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[11px] font-mono text-[var(--text-muted)] cursor-pointer"
                >
                  Échap
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto p-3 space-y-4">
              {navigationItems.length > 0 && (
                <div>
                  <div className="text-[12px] font-medium text-[var(--text-muted)] px-2 mb-1.5">
                    Navigation rapide
                  </div>
                  <div className="space-y-1">
                    {navigationItems.map((item) => (
                      <button
                        key={item.view}
                        type="button"
                        onClick={() => {
                          setCurrentView(item.view);
                          setIsCommandPaletteOpen(false);
                        }}
                        className="w-full h-9 px-3 rounded-[6px] flex items-center justify-between text-left text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-text-strong)] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <ArrowRight className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                          <span>{item.title}</span>
                        </span>
                        <ChevronRight className="w-[18px] h-[18px] text-[var(--text-faint)]" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredStudents.length > 0 && (
                <div>
                  <div className="text-[12px] font-medium text-[var(--text-muted)] px-2 mb-1.5">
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
                          className="w-full px-3 py-2 rounded-[6px] border border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] flex items-center justify-between text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-7 h-7 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] flex items-center justify-center font-semibold text-[11px] shrink-0">
                              {getInitials(eleve.prenom, eleve.nom)}
                            </div>
                            <div className="min-w-0">
                              <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                                {eleve.nom} {eleve.prenom}
                              </div>
                              <div className="text-[12px] text-[var(--text-muted)] tabular-nums truncate">
                                {formatMaskedValue(eleve.matricule, "matricule")}
                                {classe ? ` · ${classe.nom}` : ""}
                              </div>
                            </div>
                          </div>
                          <span className="text-[12px] font-medium text-[var(--brand-text)] shrink-0">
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
                  <div className="text-[12px] font-medium text-[var(--text-muted)] px-2 mb-1.5">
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
                        className="w-full px-3 py-2 rounded-[6px] border border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] flex items-center justify-between text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] flex items-center justify-center font-semibold text-[11px] shrink-0">
                            {getInitials(teacher.prenom, teacher.nom)}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                              {teacher.nom} {teacher.prenom}
                            </div>
                            <div className="text-[12px] text-[var(--text-muted)] truncate">
                              {teacher.specialite || "Enseignant"}
                            </div>
                          </div>
                        </div>
                        <span className="text-[12px] text-[var(--text-muted)] font-mono tabular-nums">
                          {formatMaskedValue(teacher.matricule, "matricule")}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredStudents.length === 0 &&
                filteredTeachers.length === 0 &&
                navigationItems.length === 0 && (
                  <div className="py-8 text-center text-[var(--text-muted)] text-[13px]">
                    Aucun résultat pour « {query} »
                  </div>
                )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
