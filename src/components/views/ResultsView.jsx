import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { Save, CheckCircle2, Users } from "lucide-react";
import {
  PageHeader,
  Card,
  Select,
  Button,
  Badge,
  EmptyState,
  SensitiveValue,
} from "../ui";
import { getInitials } from "../../utils/format";
import { findTeacherForUser } from "../../utils/teacherMatch";

export function ResultsView() {
  const { data, saveResultat, showToast, currentUser } = useApp();
  const [selectedClass, setSelectedClass] = useState(data?.classes?.[0]?.id || 1);
  const [selectedType, setSelectedType] = useState("EXAMEN");
  const [selectedTrimestre, setSelectedTrimestre] = useState(1);

  const availableCours = useMemo(() => {
    let list = data?.cours || [];
    if (currentUser?.role === "ENSEIGNANT") {
      const teacher = findTeacherForUser(data?.enseignants || [], currentUser);
      list = teacher
        ? list.filter((c) => Number(c.enseignant_id) === Number(teacher.id))
        : [];
    }
    return list;
  }, [data?.cours, data?.enseignants, currentUser]);

  const [selectedCours, setSelectedCours] = useState(availableCours[0]?.id || "");
  const [grades, setGrades] = useState({});
  const [saved, setSaved] = useState(false);

  const eleves = (data?.eleves || []).filter((e) => e.classe_id === selectedClass);

  const handleGradeChange = (eleveId, val) => {
    setGrades((prev) => ({ ...prev, [eleveId]: val }));
    setSaved(false);
  };

  const handleSave = () => {
    Object.entries(grades).forEach(([eleveId, note]) => {
      if (note !== "" && note !== null) {
        saveResultat({
          eleve_id: Number(eleveId),
          cours_id: selectedCours,
          periode_id: Number(selectedTrimestre),
          note: Number(note),
          type: selectedType,
        });
      }
    });
    setSaved(true);
    showToast("Cotes enregistrées avec succès", "success");
    setTimeout(() => setSaved(false), 3000);
  };

  const courseOptions =
    availableCours.length > 0 ? availableCours : data?.cours || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saisie des cotes"
        subtitle="Enregistrement des notes par période, matière et type d'évaluation."
        action={
          <Button variant="primary" icon={Save} onClick={handleSave}>
            Enregistrer les cotes
          </Button>
        }
      />

      {saved && (
        <div
          className="p-3.5 bg-[var(--status-success-bg)] border border-[var(--status-success-border)] text-[var(--status-success-text)] rounded-[8px] flex items-center gap-2 text-[13px] font-medium"
          role="status"
        >
          <CheckCircle2 className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Cotes enregistrées avec succès.</span>
        </div>
      )}

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6 lg:col-span-3">
            <Select
              label="Classe"
              value={selectedClass}
              onChange={(e) => setSelectedClass(Number(e.target.value))}
              options={(data?.classes || []).map((c) => ({
                value: String(c.id),
                label: c.nom,
              }))}
            />
          </div>
          <div className="md:col-span-6 lg:col-span-3">
            <Select
              label="Période"
              value={selectedTrimestre}
              onChange={(e) => setSelectedTrimestre(e.target.value)}
              options={(data?.periodes || []).map((p) => ({
                value: String(p.id),
                label: p.nom,
              }))}
            />
          </div>
          <div className="md:col-span-6 lg:col-span-3">
            <Select
              label="Cours"
              value={selectedCours}
              onChange={(e) => setSelectedCours(Number(e.target.value))}
              options={courseOptions.map((c) => ({
                value: String(c.id),
                label: c.nom,
              }))}
            />
          </div>
          <div className="md:col-span-6 lg:col-span-3">
            <Select
              label="Type d'évaluation"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              options={[
                { value: "EXERCICE", label: "Exercice journalier" },
                { value: "INTERROGATION", label: "Interrogation" },
                { value: "EXAMEN", label: "Examen" },
              ]}
            />
          </div>
        </div>
      </Card>

      {eleves.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Aucun élève dans cette classe"
          description="Sélectionnez une autre classe pour saisir les notes."
        />
      ) : (
        <>
          <div className="hidden md:block bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-none overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                <tr>
                  <th className="h-10 px-4 text-[12px] font-medium text-[var(--text-muted)] w-12">#</th>
                  <th className="h-10 px-4 text-[12px] font-medium text-[var(--text-muted)]">Matricule</th>
                  <th className="h-10 px-4 text-[12px] font-medium text-[var(--text-muted)]">Élève</th>
                  <th className="h-10 px-4 text-[12px] font-medium text-[var(--text-muted)] text-right">
                    Cote (/20)
                  </th>
                  <th className="h-10 px-4 text-[12px] font-medium text-[var(--text-muted)] text-right">
                    Appréciation
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {eleves.map((e, idx) => {
                  const val = grades[e.id];
                  const hasGrade = val !== undefined && val !== "";
                  const num = Number(val);
                  return (
                    <tr key={e.id} className="h-12 hover:bg-[var(--bg-hover)] transition-colors">
                      <td className="px-4 py-2 text-[13px] text-[var(--text-muted)] tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-2 text-[13px] font-mono text-[var(--text-secondary)]">
                        <SensitiveValue
                          value={e.matricule}
                          type="matricule"
                          storageKey={`res_mat_${e.id}`}
                          label={`le matricule de ${e.nom}`}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-[11px] font-semibold flex items-center justify-center shrink-0">
                            {getInitials(e.prenom, e.nom)}
                          </div>
                          <span className="text-[14px] font-medium text-[var(--text-primary)]">
                            {e.nom} {e.prenom}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <input
                          type="number"
                          min="0"
                          max="20"
                          step="0.5"
                          aria-label={`Cote sur 20 pour ${e.nom} ${e.prenom}`}
                          value={val ?? ""}
                          onChange={(evt) => handleGradeChange(e.id, evt.target.value)}
                          placeholder="—"
                          className="w-24 h-8 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[6px] px-2.5 text-right text-[14px] font-medium text-[var(--text-primary)] tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 focus:border-[var(--brand-primary)]"
                        />
                      </td>
                      <td className="px-4 py-2 text-right">
                        {hasGrade ? (
                          <Badge
                            variant={num >= 14 ? "success" : num >= 10 ? "info" : "error"}
                          >
                            {num >= 14
                              ? "Bien"
                              : num >= 10
                              ? "Satisfaisant"
                              : "Insuffisant"}
                          </Badge>
                        ) : (
                          <span className="text-[12px] text-[var(--text-faint)]">Non saisi</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-2.5">
            {eleves.map((e) => (
              <Card key={e.id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                    {e.nom} {e.prenom}
                  </div>
                  <div className="text-[12px] font-mono text-[var(--text-muted)]">
                    <SensitiveValue
                      value={e.matricule}
                      type="matricule"
                      storageKey={`res_m_mat_${e.id}`}
                      label={`le matricule de ${e.nom}`}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    aria-label={`Cote sur 20 pour ${e.nom} ${e.prenom}`}
                    value={grades[e.id] ?? ""}
                    onChange={(evt) => handleGradeChange(e.id, evt.target.value)}
                    placeholder="—"
                    className="w-20 h-9 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[6px] px-2.5 text-right text-[14px] font-medium text-[var(--text-primary)] tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 focus:border-[var(--brand-primary)]"
                  />
                  <span className="text-[12px] text-[var(--text-muted)]">/20</span>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
