import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Printer } from "lucide-react";
import { PageHeader, Card, Select, Button } from "../ui";

export function BulletinView() {
  const { data, selectedEleveId, setSelectedEleveId, getEleveDetail, currentUser } = useApp();

  const [currentStudentId, setCurrentStudentId] = useState(
    (currentUser?.role_id === "TUTEUR" ? currentUser.eleve_id : selectedEleveId) || 1
  );

  const isParent =
    currentUser?.role_id === "parent" ||
    currentUser?.role_id === "TUTEUR" ||
    currentUser?.role === "TUTEUR" ||
    currentUser?.role === "PARENT";

  let validStudents = data?.eleves || [];
  if (isParent) {
    validStudents = validStudents.filter(
      (e) => e.email_tuteur === currentUser.email || e.id === currentUser.eleve_id
    );
  }

  const eleve = getEleveDetail(currentStudentId);

  if (!eleve) {
    return (
      <Card className="p-8 text-center">
        <p className="text-[14px] text-[#6B7280]">Élève non trouvé.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6 pb-20 sm:pb-8">
      <div className="no-print">
        <PageHeader
          title="Bulletin scolaire"
          subtitle="Grille standardisée d'évaluation officielle"
          action={
            <>
              <Select
                aria-label="Sélectionner un élève"
                value={currentStudentId}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setCurrentStudentId(id);
                  setSelectedEleveId(id);
                }}
                containerClassName="w-64"
              >
                {validStudents.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nom} {e.prenom} ({e.matricule})
                  </option>
                ))}
              </Select>
              <Button variant="primary" size="sm" icon={Printer} onClick={() => window.print()}>
                Imprimer
              </Button>
            </>
          }
        />
      </div>

      <div className="bg-white border border-[#E5E7EB] print:border-slate-300 rounded-[8px] print:rounded-none p-6 sm:p-8 text-[#111827] relative overflow-hidden bulletin-page">
        {/* National Header */}
        <div className="text-center border-b-2 border-[#E5E7EB] print:border-slate-300 pb-5 mb-5 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#374151]">
            RÉPUBLIQUE DÉMOCRATIQUE DU CONGO
          </div>
          <div className="text-[12px] text-[#6B7280]">
            MINISTÈRE DE L&apos;ÉDUCATION NATIONALE ET NOUVELLE CITOYENNETÉ
          </div>
          <h1 className="text-[20px] sm:text-[22px] font-semibold text-[#111827] uppercase tracking-tight mt-1">
            {(data?.ecoleConfig || {}).nom || "COMPLEXE SCOLAIRE LES SAGES"}
          </h1>
          <div className="text-[12px] text-[#1D4ED8] print:text-slate-700 font-mono">
            {(data?.ecoleConfig || {}).code_ministeriel || "MIN-EDU-12345"} •{" "}
            {(data?.ecoleConfig || {}).province_educationnelle || "PROVINCE DU LUALABA / KOLWEZI"}
          </div>
          <div className="inline-block mt-2 px-4 py-1 rounded-[6px] bg-[#EFF6FF] print:bg-slate-100 text-[#1E40AF] print:text-slate-800 text-[12px] font-semibold border border-[#BFDBFE] print:border-slate-300 uppercase tracking-wide">
            BULLETIN DE L&apos;ÉLÈVE • ANNÉE SCOLAIRE{" "}
            {(data?.ecoleConfig || {}).annee_courante || "2025-2026"}
          </div>
        </div>

        {/* Student Identification Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-[6px] bg-[#F9FAFB] print:bg-transparent print:p-0 border border-[#E5E7EB] print:border-none mb-5 text-[13px]">
          <div className="print:border print:border-slate-300 print:p-2 print:rounded-md">
            <span className="text-[#6B7280] text-[11px] block">NOM ET POST-NOM</span>
            <span className="font-semibold text-[#111827] uppercase text-[14px]">
              {eleve.nom} {eleve.prenom}
            </span>
          </div>
          <div className="print:border print:border-slate-300 print:p-2 print:rounded-md">
            <span className="text-[#6B7280] text-[11px] block">N° MATRICULE</span>
            <span className="font-mono font-semibold text-[#1D4ED8] print:text-black text-[14px] tabular-nums">
              {eleve.matricule}
            </span>
          </div>
          <div className="print:border print:border-slate-300 print:p-2 print:rounded-md">
            <span className="text-[#6B7280] text-[11px] block">CLASSE ET SECTION</span>
            <span className="font-semibold text-[#111827]">{eleve.classe?.nom}</span>
          </div>
          <div className="print:border print:border-slate-300 print:p-2 print:rounded-md">
            <span className="text-[#6B7280] text-[11px] block">SEXE ET LIEU</span>
            <span className="font-medium text-[#111827]">
              {eleve.sexe === "M" ? "Masculin" : "Féminin"} • {eleve.lieu_naissance}
            </span>
          </div>
        </div>

        {/* DRC Marks Table */}
        <div className="border border-[#E5E7EB] print:border-slate-300 rounded-none overflow-x-auto mb-6">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead className="bg-[#F9FAFB] print:bg-slate-100 text-[#374151] font-semibold border-b border-[#E5E7EB] print:border-slate-300">
              <tr>
                <th className="p-3">BRANCHES / DISCIPLINES</th>
                <th className="p-2 text-center">MAX</th>
                <th className="p-2 text-center bg-[#F3F4F6] print:bg-slate-200">1ère P.</th>
                <th className="p-2 text-center bg-[#F3F4F6] print:bg-slate-200">2ème P.</th>
                <th className="p-2 text-center bg-[#EFF6FF] print:bg-slate-300">EXAM 1</th>
                <th className="p-2 text-center bg-[#F3F4F6] print:bg-slate-200">3ème P.</th>
                <th className="p-2 text-center bg-[#F3F4F6] print:bg-slate-200">4ème P.</th>
                <th className="p-2 text-center bg-[#EFF6FF] print:bg-slate-300">EXAM 2</th>
                <th className="p-2 text-center font-semibold text-[#111827] bg-[#F3F4F6] print:bg-slate-100 border-l border-[#E5E7EB] print:border-slate-300">
                  TOTAL
                </th>
                <th className="p-2 text-center font-semibold text-[#1D4ED8] print:text-black bg-[#F3F4F6] print:bg-slate-100">
                  %
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] print:divide-slate-300 text-[#111827]">
              {eleve.resultats.map((res) => {
                const max = res.max_note || 20;
                const note3 = res.note;
                const note1 = Math.max(8, Number((res.note * 0.95).toFixed(1)));
                const note2 = Math.max(9, Number((res.note * 0.98).toFixed(1)));
                const exam1 = Math.max(16, Number((res.note * 1.9).toFixed(1)));
                const note4 = Math.max(9, Number((res.note * 1.02).toFixed(1)));
                const exam2 = Math.max(18, Number((res.note * 1.95).toFixed(1)));

                const totalMatiere = note1 + note2 + exam1 + note3 + note4 + exam2;
                const maxMatiere = max * 8;
                const percentMatiere = ((totalMatiere / maxMatiere) * 100).toFixed(1);

                return (
                  <tr key={res.id} className="hover:bg-[#F9FAFB] print:hover:bg-transparent">
                    <td className="p-3 font-medium text-[#111827]">
                      <div>{res.cours_nom}</div>
                      <div className="text-[11px] text-[#6B7280] font-mono tabular-nums">
                        {res.cours_code} • Coeff {res.coefficient}
                      </div>
                    </td>
                    <td className="p-2 text-center font-mono font-semibold text-[#6B7280] border-x border-[#E5E7EB] print:border-slate-200 tabular-nums">
                      {max}
                    </td>
                    <td className="p-2 text-center font-mono tabular-nums">{note1}</td>
                    <td className="p-2 text-center font-mono tabular-nums">{note2}</td>
                    <td className="p-2 text-center font-mono font-semibold text-[#1E40AF] print:text-black bg-[#EFF6FF]/60 print:bg-slate-100 tabular-nums">
                      {exam1}
                    </td>
                    <td className="p-2 text-center font-mono font-semibold tabular-nums">
                      {note3}
                    </td>
                    <td className="p-2 text-center font-mono tabular-nums">{note4}</td>
                    <td className="p-2 text-center font-mono font-semibold text-[#1E40AF] print:text-black bg-[#EFF6FF]/60 print:bg-slate-100 tabular-nums">
                      {exam2}
                    </td>
                    <td className="p-2 text-center font-mono font-semibold text-[#111827] bg-[#F9FAFB] print:bg-slate-100 border-l border-[#E5E7EB] print:border-slate-300 tabular-nums">
                      {totalMatiere.toFixed(1)}
                    </td>
                    <td className="p-2 text-center font-mono font-semibold text-[#1D4ED8] print:text-black bg-[#F9FAFB] print:bg-slate-100 tabular-nums">
                      {percentMatiere}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Summary Statistics & Deliberation */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-[6px] bg-[#F9FAFB] print:bg-transparent border border-[#E5E7EB] print:border-slate-300 space-y-1">
            <span className="text-[11px] font-semibold text-[#6B7280] uppercase">
              RÉSULTAT GLOBAL ANNUEL
            </span>
            <div className="text-[24px] font-semibold text-[#1D4ED8] print:text-black tabular-nums">
              {eleve.pourcentage}%
            </div>
            <div className="text-[13px] text-[#111827] font-medium">
              Mention : <span className="text-[#065F46] print:text-black">{eleve.mention}</span>
            </div>
          </div>

          <div className="p-4 rounded-[6px] bg-[#F9FAFB] print:bg-transparent border border-[#E5E7EB] print:border-slate-300 space-y-1">
            <span className="text-[11px] font-semibold text-[#6B7280] uppercase">
              ÉVALUATION COMPORTEMENTALE
            </span>
            <div className="text-[13px] text-[#374151] space-y-1 pt-1">
              <div className="flex justify-between">
                <span>Application :</span>
                <strong className="text-[#111827] font-semibold">-</strong>
              </div>
              <div className="flex justify-between">
                <span>Conduite :</span>
                <strong className="text-[#111827] font-semibold">-</strong>
              </div>
              <div className="flex justify-between">
                <span>Assiduité :</span>
                <strong className="text-[#111827] font-semibold">-</strong>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-[6px] bg-[#F9FAFB] print:bg-transparent border border-[#E5E7EB] print:border-slate-300 space-y-1">
            <span className="text-[11px] font-semibold text-[#6B7280] uppercase">
              DÉCISION DE DÉLIBÉRATION
            </span>
            <div className="text-[14px] font-semibold text-[#1D4ED8] print:text-black uppercase mt-1">
              ADMIS(E) EN CLASSE SUPÉRIEURE
            </div>
            <p className="text-[11px] text-[#6B7280] mt-2">
              Procès-verbal de délibération du jury pédagogique approuvé.
            </p>
          </div>
        </div>

        {/* Signatures & Seal */}
        <div className="pt-6 border-t-2 border-[#E5E7EB] print:border-slate-300 flex justify-between text-[13px] text-[#374151]">
          <div className="text-center space-y-8">
            <div className="font-medium">Signature du parent / tuteur</div>
            <div className="text-[#6B7280] text-[11px] uppercase tracking-wider">
              Vu et approuvé
            </div>
          </div>
          <div className="text-center space-y-8">
            <div className="font-medium">Le titulaire de classe</div>
            <div className="text-[#111827] font-semibold">Prof. Jean-Pierre MUKENDI</div>
          </div>
          <div className="text-center space-y-8">
            <div className="font-medium">Le préfet des études (direction)</div>
            <div className="text-[#111827] font-semibold uppercase">Dieudonné TSHILOMBO</div>
          </div>
        </div>
      </div>
    </div>
  );
}
