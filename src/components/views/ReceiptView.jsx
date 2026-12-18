import React from "react";
import { useApp } from "../../context/AppContext";
import { ArrowLeft, Printer } from "lucide-react";
import { Button, Card, SensitiveValue } from "../ui";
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
        <p className="text-[14px] text-[var(--text-muted)]">Quittance introuvable.</p>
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

  const formattedAmount = `${Number(paiement.montant_paye).toLocaleString("fr-FR")} ${
    paiement.devise || "CDF"
  }`;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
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

      <div className="bg-[var(--bg-surface)] print:bg-white border border-[var(--border-hairline)] print:border-slate-300 rounded-[8px] print:rounded-none p-4 sm:p-8 text-[var(--text-primary)] print:text-black relative overflow-hidden bulletin-page">
        <div className="text-center border-b-2 border-[var(--border-hairline)] print:border-slate-300 pb-5 mb-6 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] print:text-slate-700">
            RÉPUBLIQUE DÉMOCRATIQUE DU CONGO
          </div>
          <div className="text-[12px] text-[var(--text-muted)] print:text-slate-600">
            Ministère de l&apos;Éducation Nationale et Nouvelle Citoyenneté
          </div>
          <h1 className="text-[22px] font-semibold text-[var(--text-primary)] print:text-black uppercase tracking-tight mt-1">
            {(data?.ecoleConfig || {}).nom}
          </h1>
          <div className="text-[12px] text-[var(--brand-text)] print:text-slate-700 font-mono">
            {(data?.ecoleConfig || {}).code_ministeriel} •{" "}
            {(data?.ecoleConfig || {}).province_educationnelle}
          </div>
          <div className="inline-block mt-3 px-4 py-1 rounded-[6px] bg-[var(--brand-tint)] print:bg-slate-100 border border-[var(--brand-border)] print:border-slate-300 text-[var(--brand-text-strong)] print:text-black font-semibold text-[12px] uppercase tracking-wider">
            QUITTANCE OFFICIELLE DE PAIEMENT
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-[6px] bg-[var(--bg-subtle)] print:bg-transparent border border-[var(--border-hairline)] print:border-slate-300 mb-6 text-[13px]">
          <div>
            <span className="text-[var(--text-muted)] print:text-slate-600 text-[11px] block">
              N° DE QUITTANCE
            </span>
            <span className="font-mono font-semibold text-[var(--text-primary)] print:text-black tabular-nums">
              {paiement.reference}
            </span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] print:text-slate-600 text-[11px] block">
              DATE D&apos;ENCAISSEMENT
            </span>
            <span className="font-semibold text-[var(--text-primary)] print:text-black tabular-nums">
              {formatDateFR(paiement.date_paiement)}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="text-[var(--text-muted)] print:text-slate-600 text-[11px] block">
              MODE DE RÈGLEMENT
            </span>
            <span className="font-semibold text-[var(--brand-text)] print:text-black">
              {paiement.mode}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-[13px]">
          <div className="p-4 rounded-[6px] bg-[var(--bg-subtle)] print:bg-transparent border border-[var(--border-hairline)] print:border-slate-300 space-y-1.5">
            <span className="text-[11px] font-semibold uppercase text-[var(--text-muted)] print:text-slate-600 tracking-wider">
              IDENTIFICATION ÉLÈVE
            </span>
            <div className="text-[15px] font-semibold text-[var(--text-primary)] print:text-black">
              {eleve.nom} {eleve.prenom}
            </div>
            <div className="text-[var(--text-secondary)] print:text-black flex items-center gap-1.5 flex-wrap">
              <span>Matricule :</span>
              <strong className="font-mono text-[var(--brand-text)] print:text-black">
                <SensitiveValue
                  value={eleve.matricule}
                  type="matricule"
                  storageKey={`rec_mat_${eleve.id}`}
                  label="le matricule"
                />
              </strong>
            </div>
            <div className="text-[var(--text-secondary)] print:text-black">
              Classe :{" "}
              <strong className="font-medium text-[var(--text-primary)] print:text-black">
                {classe?.nom}
              </strong>
            </div>
          </div>

          <div className="p-4 rounded-[6px] bg-[var(--bg-subtle)] print:bg-transparent border border-[var(--border-hairline)] print:border-slate-300 space-y-1.5">
            <span className="text-[11px] font-semibold uppercase text-[var(--text-muted)] print:text-slate-600 tracking-wider">
              PARENT / PAYEUR
            </span>
            <div className="text-[14px] font-semibold text-[var(--text-primary)] print:text-black">
              {eleve.nom_parent || eleve.nom_tuteur || "Tuteur légal"}
            </div>
            <div className="text-[var(--text-secondary)] print:text-black flex items-center gap-1.5 flex-wrap">
              <span>Téléphone :</span>
              <span className="tabular-nums">
                {eleve.telephone_tuteur || eleve.telephone || "—"}
              </span>
            </div>
            <div className="text-[var(--text-muted)] print:text-slate-700">
              Adresse : {eleve.adresse || "—"}
            </div>
          </div>
        </div>

        <div className="border border-[var(--border-hairline)] print:border-slate-300 rounded-none overflow-x-auto mb-6">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead className="bg-[var(--bg-subtle)] print:bg-slate-100 text-[var(--text-secondary)] print:text-slate-800 font-semibold border-b border-[var(--border-hairline)] print:border-slate-300">
              <tr>
                <th className="p-3">Description du frais scolaire</th>
                <th className="p-3">Période / Échéance</th>
                <th className="p-3 text-right">Montant encaissé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              <tr>
                <td className="p-3 font-medium text-[var(--text-primary)] print:text-black">
                  {frais?.nom || paiement.frais_nom || "Frais de minerval / scolarité"}
                </td>
                <td className="p-3 text-[var(--text-muted)] print:text-slate-700 tabular-nums">
                  Année {(data?.ecoleConfig || {}).annee_courante}
                </td>
                <td className="p-3 text-right font-mono font-semibold text-[var(--brand-text)] print:text-black">
                  <SensitiveValue
                    value={formattedAmount}
                    type="amount"
                    storageKey={`rec_amt_${paiement.id}`}
                    label="le montant encaissé"
                  />
                </td>
              </tr>
            </tbody>
            <tfoot className="bg-[var(--brand-tint)] print:bg-slate-100 font-semibold border-t border-[var(--border-hairline)] print:border-slate-300">
              <tr>
                <td colSpan={2} className="p-3 text-right uppercase text-[var(--text-secondary)] print:text-black">
                  TOTAL PAYÉ :
                </td>
                <td className="p-3 text-right text-[15px] text-[var(--brand-text-strong)] print:text-black font-mono">
                  <SensitiveValue
                    value={formattedAmount}
                    type="amount"
                    storageKey={`rec_amt_${paiement.id}`}
                    label="le total payé"
                  />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="pt-4 border-t-2 border-[var(--border-hairline)] print:border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-6 text-[12px] text-[var(--text-muted)] print:text-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-[6px] bg-white border border-[#E5E7EB] p-1 flex items-center justify-center shrink-0">
              <div className="w-full h-full border border-[#111827] flex flex-col items-center justify-center text-[7px] text-[#111827] font-mono font-semibold leading-tight text-center">
                <span>RDC-SEC</span>
                <span>{paiement.reference}</span>
                <span>OK</span>
              </div>
            </div>
            <div className="leading-tight">
              <span className="text-[var(--text-primary)] print:text-black font-semibold block">
                Vérification de sécurité
              </span>
              <span>
                Scannez pour authentifier la quittance sur le serveur de l&apos;établissement.
              </span>
            </div>
          </div>

          <div className="text-center sm:text-right space-y-1">
            <div>Pour la Direction / Caisse Centrale</div>
            <div className="font-semibold text-[var(--text-primary)] print:text-black uppercase pt-4">
              Le Comptable de l&apos;École
            </div>
            <div className="text-[11px] text-[var(--brand-text)] print:text-slate-700 font-mono">
              SCEAU &amp; SIGNATURE NUMÉRIQUE
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
