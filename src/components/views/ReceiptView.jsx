import React from "react";
import { useApp } from "../../context/AppContext";
import { ArrowLeft, Printer } from "lucide-react";
import { Button, Card } from "../ui";
import { formatDateFR } from "../../utils/format";

export function ReceiptView() {
  const { selectedPaiementId, setCurrentView, data, currentUser } = useApp();
  const isParentOrStudent =
    currentUser?.role_id === "parent" ||
    currentUser?.role_id === "TUTEUR" ||
    currentUser?.role === "TUTEUR" ||
    currentUser?.role === "PARENT" ||
    currentUser?.role_id === "eleve" ||
    currentUser?.role === "ELEVE" ||
    currentUser?.role === "Élève";

  const paiement =
    (data?.paiements || []).find((p) => p.id === Number(selectedPaiementId)) ||
    (data?.paiements || [])[0];
  const eleve = paiement ? (data?.eleves || []).find((e) => e.id === paiement.eleve_id) : null;
  const classe = eleve ? (data?.classes || []).find((c) => c.id === eleve.classe_id) : null;
  const frais = paiement ? (data?.frais || []).find((f) => f.id === paiement.frais_id) : null;

  if (!paiement || !eleve) {
    return (
      <Card className="p-8 text-center max-w-md mx-auto">
        <p className="text-[14px] text-[#6B7280]">Quittance introuvable.</p>
        <Button
          variant="primary"
          size="sm"
          icon={ArrowLeft}
          onClick={() => setCurrentView(isParentOrStudent ? "parents" : "finance")}
          className="mt-4"
        >
          Retour
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-20 sm:pb-8">
      <div className="flex items-center justify-between no-print">
        <Button
          variant="secondary"
          size="sm"
          icon={ArrowLeft}
          onClick={() => setCurrentView(isParentOrStudent ? "parents" : "finance")}
        >
          Retour
        </Button>
        <Button variant="primary" size="sm" icon={Printer} onClick={() => window.print()}>
          Imprimer la quittance
        </Button>
      </div>

      <div className="bg-white border border-[#E5E7EB] print:border-slate-300 rounded-[8px] print:rounded-none p-6 sm:p-8 text-[#111827] relative overflow-hidden bulletin-page">
        <div className="text-center border-b-2 border-[#E5E7EB] print:border-slate-300 pb-5 mb-6 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#374151]">
            RÉPUBLIQUE DÉMOCRATIQUE DU CONGO
          </div>
          <div className="text-[12px] text-[#6B7280]">
            Ministère de l&apos;Éducation Nationale et Nouvelle Citoyenneté
          </div>
          <h2 className="text-[20px] sm:text-[22px] font-semibold text-[#111827] uppercase tracking-tight mt-1">
            {(data?.ecoleConfig || {}).nom}
          </h2>
          <div className="text-[12px] text-[#1D4ED8] print:text-slate-700 font-mono">
            {(data?.ecoleConfig || {}).code_ministeriel} •{" "}
            {(data?.ecoleConfig || {}).province_educationnelle}
          </div>
          <div className="inline-block mt-3 px-4 py-1 rounded-[6px] bg-[#EFF6FF] print:bg-slate-100 border border-[#BFDBFE] print:border-slate-300 text-[#1E40AF] print:text-black font-semibold text-[12px] uppercase tracking-wider">
            QUITTANCE OFFICIELLE DE PAIEMENT
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-[6px] bg-[#F9FAFB] print:bg-transparent border border-[#E5E7EB] print:border-slate-300 mb-6 text-[13px]">
          <div>
            <span className="text-[#6B7280] text-[11px] block">N° DE QUITTANCE</span>
            <span className="font-mono font-semibold text-[#111827] tabular-nums">
              {paiement.reference}
            </span>
          </div>
          <div>
            <span className="text-[#6B7280] text-[11px] block">DATE D&apos;ENCAISSEMENT</span>
            <span className="font-semibold text-[#111827] tabular-nums">
              {formatDateFR(paiement.date_paiement)}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="text-[#6B7280] text-[11px] block">MODE DE RÈGLEMENT</span>
            <span className="font-semibold text-[#1D4ED8] print:text-black">{paiement.mode}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-[13px]">
          <div className="p-4 rounded-[6px] bg-[#F9FAFB] print:bg-transparent border border-[#E5E7EB] print:border-slate-300 space-y-1.5">
            <span className="text-[11px] font-semibold uppercase text-[#6B7280] tracking-wider">
              IDENTIFICATION ÉLÈVE
            </span>
            <div className="text-[15px] font-semibold text-[#111827]">
              {eleve.nom} {eleve.prenom}
            </div>
            <div className="text-[#374151]">
              Matricule :{" "}
              <strong className="font-mono text-[#1D4ED8] print:text-black tabular-nums">
                {eleve.matricule}
              </strong>
            </div>
            <div className="text-[#374151]">
              Classe : <strong className="font-medium text-[#111827]">{classe?.nom}</strong>
            </div>
          </div>

          <div className="p-4 rounded-[6px] bg-[#F9FAFB] print:bg-transparent border border-[#E5E7EB] print:border-slate-300 space-y-1.5">
            <span className="text-[11px] font-semibold uppercase text-[#6B7280] tracking-wider">
              PARENT / PAYEUR
            </span>
            <div className="text-[14px] font-semibold text-[#111827]">
              {eleve.nom_parent || "Tuteur légal"}
            </div>
            <div className="text-[#374151] tabular-nums">Téléphone : {eleve.telephone}</div>
            <div className="text-[#6B7280]">Adresse : {eleve.adresse}</div>
          </div>
        </div>

        <div className="border border-[#E5E7EB] print:border-slate-300 rounded-none overflow-hidden mb-6">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead className="bg-[#F9FAFB] print:bg-slate-100 text-[#374151] font-semibold border-b border-[#E5E7EB] print:border-slate-300">
              <tr>
                <th className="p-3">Description du frais scolaire</th>
                <th className="p-3">Période / Échéance</th>
                <th className="p-3 text-right">Montant encaissé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              <tr>
                <td className="p-3 font-medium text-[#111827]">
                  {frais?.nom || "Frais de minerval / scolarité"}
                </td>
                <td className="p-3 text-[#6B7280] tabular-nums">
                  Année {(data?.ecoleConfig || {}).annee_courante}
                </td>
                <td className="p-3 text-right font-mono font-semibold text-[#1D4ED8] print:text-black tabular-nums">
                  {Number(paiement.montant_paye).toLocaleString("fr-FR")} CDF
                </td>
              </tr>
            </tbody>
            <tfoot className="bg-[#EFF6FF] print:bg-slate-100 font-semibold border-t border-[#E5E7EB] print:border-slate-300">
              <tr>
                <td colSpan={2} className="p-3 text-right uppercase text-[#374151]">
                  TOTAL PAYÉ :
                </td>
                <td className="p-3 text-right text-[15px] text-[#1D4ED8] print:text-black font-mono tabular-nums">
                  {Number(paiement.montant_paye).toLocaleString("fr-FR")} CDF
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="pt-4 border-t-2 border-[#E5E7EB] print:border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-6 text-[12px] text-[#6B7280]">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-[6px] bg-white border border-[#E5E7EB] p-1 flex items-center justify-center">
              <div className="w-full h-full border border-[#111827] flex flex-col items-center justify-center text-[7px] text-[#111827] font-mono font-bold leading-tight text-center">
                <span>RDC-SEC</span>
                <span>{paiement.reference}</span>
                <span>OK</span>
              </div>
            </div>
            <div className="leading-tight">
              <span className="text-[#111827] font-semibold block">
                Vérification de sécurité
              </span>
              <span>
                Scannez pour authentifier la quittance sur le serveur de l&apos;établissement.
              </span>
            </div>
          </div>

          <div className="text-center sm:text-right space-y-1">
            <div>Pour la Direction / Caisse Centrale</div>
            <div className="font-semibold text-[#111827] uppercase pt-4">
              Le Comptable de l&apos;École
            </div>
            <div className="text-[11px] text-[#1D4ED8] print:text-slate-700 font-mono">
              SCEAU & SIGNATURE NUMÉRIQUE
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
