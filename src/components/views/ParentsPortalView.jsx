import React, { useMemo, useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Award,
  Fingerprint,
  Wallet,
  AlertTriangle,
  Video,
  Users,
  CreditCard,
  Smartphone,
  CheckCircle2,
  FileText,
  Clock,
  ShieldCheck,
} from "lucide-react";
import {
  PageHeader,
  Card,
  CardHeader,
  StatCard,
  Select,
  Input,
  Button,
  Modal,
  AnimatedStudentCard,
  EmptyState,
  Badge,
  RequiredFieldsNotice,
  SensitiveValue,
} from "../ui";
import { formatDateFR, formatMoney } from "../../utils/format";
import { isConfirmedPayment } from "../../utils/fees";

export function ParentsPortalView() {
  const {
    data,
    getEleveDetail,
    addPaiement,
    setCurrentView,
    setSelectedEleveId,
    setSelectedPaiementId,
    currentUser,
    showToast,
  } = useApp();

  const activeMeetings = data?.activeMeetings || [];
  const eleves = data?.eleves || [];

  const parentChildren = useMemo(() => {
    const emailLower = String(currentUser?.email || "").toLowerCase();
    const matched = eleves.filter(
      (e) =>
        (emailLower && String(e.email_tuteur || "").toLowerCase() === emailLower) ||
        (currentUser?.eleve_id && Number(e.id) === Number(currentUser.eleve_id))
    );
    return matched.length > 0 ? matched : eleves.slice(0, 1);
  }, [eleves, currentUser]);

  const defaultChildId =
    parentChildren.length > 0 ? parentChildren[0].id : currentUser?.eleve_id || "";
  const [selectedChildId, setSelectedChildId] = useState(defaultChildId);

  const activeChildId = selectedChildId || defaultChildId;
  const eleve = eleves.find((e) => Number(e.id) === Number(activeChildId));

  // Online Payment Modal state
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [paymentStep, setPaymentStep] = useState("form"); // form | pending_confirm | done
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [initiatedTx, setInitiatedTx] = useState(null);
  const [payForm, setPayForm] = useState({
    frais_id: "",
    frais_nom: "",
    montant: "",
    devise: "USD",
    method: "mobile_money",
    operator: "M-Pesa",
    phone: "",
  });

  if (!eleve) {
    return (
      <div className="space-y-6">
        <PageHeader title="Mes enfants" subtitle="Suivi de la scolarité et paiements en ligne" />
        <EmptyState
          icon={Users}
          title="Profil introuvable"
          description="Aucun profil élève n'est rattaché à votre compte. Veuillez contacter l'administration."
        />
      </div>
    );
  }

  const classe = (data?.classes || []).find((c) => Number(c.id) === Number(eleve.classe_id));
  const detail = getEleveDetail ? getEleveDetail(eleve.id) : null;
  const totalFraisTheoriques = detail?.totalFraisTheoriques ?? 0;
  const totalFraisPayes = detail?.totalFraisPayes ?? 0;
  const soldeRestant = detail?.soldeFraisDu ?? 0;
  const applicableFees = detail?.applicableFees || [];
  const childPayments = detail?.paiements || [];

  const handleOpenPayModal = (fee = null) => {
    const firstFee = fee || applicableFees[0] || null;
    setPayForm({
      frais_id: firstFee ? String(firstFee.id) : "",
      frais_nom: firstFee?.nom || "Frais scolaires",
      montant: firstFee?.montant ? String(firstFee.montant) : "",
      devise: firstFee?.devise || "USD",
      method: "mobile_money",
      operator: "M-Pesa",
      phone: eleve.telephone_tuteur || "",
    });
    setInitiatedTx(null);
    setPaymentStep("form");
    setIsPayModalOpen(true);
  };

  const handleInitiateOnlinePayment = async (e) => {
    e.preventDefault();
    const amountNum = Number(payForm.montant);
    if (!amountNum || amountNum <= 0) {
      showToast("Veuillez saisir un montant valide supérieur à 0.", "error");
      return;
    }
    if (payForm.method === "mobile_money" && String(payForm.phone || "").trim().length < 9) {
      showToast("Veuillez saisir un numéro Mobile Money valide (ex: +243...).", "error");
      return;
    }

    setPaymentSubmitting(true);
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          eleve_id: eleve.id,
          frais_id: payForm.frais_id ? Number(payForm.frais_id) : null,
          frais_nom: payForm.frais_nom || "Frais scolaires",
          montant: amountNum,
          devise: payForm.devise,
          method: payForm.method,
          operator: payForm.operator,
          phone: payForm.phone,
          payer_email: currentUser?.email || eleve.email_tuteur || "",
          payer_name: currentUser?.first_name || eleve.nom_tuteur || "Tuteur",
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || "Impossible d'initialiser le paiement en ligne.");
      }

      setInitiatedTx(result);
      setPaymentStep("pending_confirm");
      showToast("Transaction initialisée. Veuillez confirmer le règlement.", "info");
    } catch (error) {
      console.error("Erreur paiement en ligne:", error);
      showToast(error.message || "Erreur lors de l'initiation du paiement.", "error");
    } finally {
      setPaymentSubmitting(false);
    }
  };

  const handleConfirmOnlinePayment = async () => {
    if (!initiatedTx?.paymentId) return;
    setPaymentSubmitting(true);
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch("/api/payments/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          eleve_id: eleve.id,
          paymentId: initiatedTx.paymentId,
          transactionId: initiatedTx.transactionId,
          sessionId: initiatedTx.sessionId || null,
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.success || !result.payment) {
        throw new Error(result.error || "Confirmation du paiement refusée.");
      }

      await addPaiement(result.payment);
      setPaymentStep("done");
      showToast("Paiement confirmé et enregistré ! Le solde de l'élève a été mis à jour.");
    } catch (error) {
      console.error("Erreur confirmation paiement:", error);
      showToast(error.message || "Erreur lors de la validation du paiement.", "error");
    } finally {
      setPaymentSubmitting(false);
    }
  };

  const shortcuts = [
    {
      label: "Notes et bulletins",
      desc: "Consulter les relevés",
      icon: Award,
      view: "bulletin",
    },
    {
      label: "Discipline",
      desc: "Historique de conduite",
      icon: AlertTriangle,
      view: "discipline",
    },
    {
      label: "Présences et horaires",
      desc: "Assiduité et emploi du temps",
      icon: Fingerprint,
      view: "presences",
    },
    {
      label: "Communication",
      desc: "Messages de l'école",
      icon: FileText,
      view: "communication",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Espace Tuteurs & Parents"
        subtitle="Consultez la situation scolaire, le solde des frais et effectuez vos paiements en ligne."
        action={
          <div className="flex flex-wrap items-center gap-3">
            {parentChildren.length > 1 && (
              <Select
                aria-label="Sélectionner un enfant"
                value={activeChildId}
                onChange={(e) => setSelectedChildId(Number(e.target.value))}
                options={parentChildren.map((c) => ({
                  value: String(c.id),
                  label: `${c.nom} ${c.prenom}`,
                }))}
                containerClassName="w-full sm:w-56"
              />
            )}
            <Button variant="primary" icon={CreditCard} onClick={() => handleOpenPayModal(null)}>
              Payer les frais en ligne
            </Button>
          </div>
        }
      />

      {activeMeetings.length > 0 && (
        <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-[var(--brand-border)] bg-[var(--brand-tint)]">
          <div className="flex items-center gap-3">
            <Video className="w-[22px] h-[22px] text-[var(--brand-text)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <div className="text-[14px] font-semibold text-[var(--text-primary)]">
                Réunion ou cours en direct disponible
              </div>
              <div className="text-[13px] text-[var(--text-secondary)]">{activeMeetings[0].title}</div>
            </div>
          </div>
          <Button variant="primary" size="sm" onClick={() => setCurrentView("visio")}>
            Accéder à la visioconférence
          </Button>
        </Card>
      )}

      {/* Financial summary KPIs in 12-col equal height grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <div className="md:col-span-4">
          <StatCard
            label="Total des frais dus"
            value={formatMoney(totalFraisTheoriques, "CDF")}
            subvalue={`${applicableFees.length} frais applicable(s)`}
            icon={FileText}
            sensitive
            sensitiveType="amount"
            maskKey={`par_due_${eleve.id}`}
          />
        </div>
        <div className="md:col-span-4">
          <StatCard
            label="Total payé"
            value={formatMoney(totalFraisPayes, "CDF")}
            subvalue={`${
              childPayments.filter((p) => isConfirmedPayment(p)).length
            } paiement(s) validé(s)`}
            icon={CheckCircle2}
            sensitive
            sensitiveType="amount"
            maskKey={`par_paid_${eleve.id}`}
          />
        </div>
        <div className="md:col-span-4">
          <StatCard
            label="Solde restant"
            value={formatMoney(soldeRestant, "CDF")}
            subvalue={soldeRestant === 0 ? "Compte soldé" : "À régler"}
            icon={Wallet}
            sensitive
            sensitiveType="amount"
            maskKey={`par_bal_${eleve.id}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader
              title="Fiche élève"
              subtitle="Cliquez sur la fiche pour ouvrir le dossier complet."
              action={<Badge variant="neutral">{classe?.nom || "Non assigné"}</Badge>}
            />
            <AnimatedStudentCard
              eleve={eleve}
              classeNom={classe?.nom}
              soldeRestant={soldeRestant}
              onClick={() => {
                setSelectedEleveId(eleve.id);
                setCurrentView("eleve-detail");
              }}
            />
          </Card>

          <Card>
            <CardHeader title="Accès rapides" subtitle="Rubriques de suivi de l'élève." />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {shortcuts.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.view}
                    type="button"
                    onClick={() => {
                      setSelectedEleveId(eleve.id);
                      setCurrentView(item.view);
                    }}
                    className="text-left p-3.5 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer space-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  >
                    <div className="w-8 h-8 rounded-[6px] bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] flex items-center justify-center">
                      <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-[13px] font-medium text-[var(--text-primary)]">
                        {item.label}
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)]">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {/* Applicable fees */}
          <Card>
            <CardHeader
              title="Frais scolaires applicables"
              subtitle="Cliquez sur Payer pour régler un frais par carte bancaire ou Mobile Money."
            />
            {applicableFees.length === 0 ? (
              <p className="text-[13px] text-[var(--text-muted)] py-4 text-center">
                Aucun frais assigné à cet élève pour le moment.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)]">
                {applicableFees.map((fee) => (
                  <div
                    key={fee.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[14px] font-medium text-[var(--text-primary)]">
                          {fee.nom}
                        </span>
                        <Badge variant="neutral">{fee.type}</Badge>
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                        {fee.periode || "Annuel"}
                        {fee.date_echeance ? ` · Échéance : ${formatDateFR(fee.date_echeance)}` : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <SensitiveValue
                        value={formatMoney(fee.montant, fee.devise || "CDF")}
                        type="amount"
                        storageKey={`par_fee_${fee.id}`}
                        label={`le montant de ${fee.nom}`}
                        className="text-[14px] font-semibold text-[var(--text-primary)]"
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={CreditCard}
                        onClick={() => handleOpenPayModal(fee)}
                      >
                        Payer
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Payment history */}
          <Card>
            <CardHeader
              title="Historique des paiements"
              subtitle="Paiements effectués en caisse ou en ligne avec quittances."
            />
            {childPayments.length === 0 ? (
              <p className="text-[13px] text-[var(--text-muted)] py-4 text-center">
                Aucun paiement enregistré pour cet élève.
              </p>
            ) : (
              <div className="border border-[var(--border-hairline)] overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead className="bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                    <tr>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">
                        Référence
                      </th>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">
                        Frais / Mode
                      </th>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)] text-right">
                        Montant
                      </th>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)]">
                        Statut
                      </th>
                      <th className="h-9 px-3 text-[12px] font-medium text-[var(--text-muted)] text-right">
                        Reçu
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {childPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                        <td className="px-3 py-2.5 text-[12px] font-mono text-[var(--text-primary)] tabular-nums">
                          {p.reference || `REC-${p.id}`}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="text-[13px] font-medium text-[var(--text-primary)]">
                            {p.frais_nom}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            {p.mode} · {formatDateFR(p.date_paiement)}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <SensitiveValue
                            value={formatMoney(p.montant_paye, p.devise || "CDF")}
                            type="amount"
                            storageKey={`par_pay_${p.id}`}
                            label="le montant payé"
                            className="text-[13px] font-semibold text-[var(--text-primary)]"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge variant={isConfirmedPayment(p) ? "success" : "warning"}>
                            {isConfirmedPayment(p) ? "Payé" : "En attente"}
                          </Badge>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            title="Afficher le reçu"
                            aria-label={`Voir le reçu ${p.reference || p.id}`}
                            onClick={() => {
                              setSelectedPaiementId(p.id);
                              setCurrentView("recu");
                            }}
                            className="w-8 h-8 rounded-[6px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--brand-text)] hover:bg-[var(--brand-tint)] cursor-pointer transition-colors"
                          >
                            <FileText className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Modal: Paiement en ligne sécurisé */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="Paiement scolaire en ligne"
        subtitle={`Élève : ${eleve.nom} ${eleve.prenom}`}
        size="md"
      >
        {paymentStep === "form" && (
          <form onSubmit={handleInitiateOnlinePayment} className="space-y-4">
            <RequiredFieldsNotice />

            {applicableFees.length > 0 && (
              <Select
                label="Frais à régler"
                value={payForm.frais_id}
                onChange={(e) => {
                  const f = applicableFees.find(
                    (item) => String(item.id) === String(e.target.value)
                  );
                  setPayForm((prev) => ({
                    ...prev,
                    frais_id: e.target.value,
                    frais_nom: f ? f.nom : prev.frais_nom,
                    montant: f ? String(f.montant) : prev.montant,
                    devise: f ? f.devise || "USD" : prev.devise,
                  }));
                }}
                options={[
                  { value: "", label: "Autre montant / libre" },
                  ...applicableFees.map((f) => ({
                    value: String(f.id),
                    label: `${f.nom} (${formatMoney(f.montant, f.devise || "CDF")})`,
                  })),
                ]}
              />
            )}

            <Input
              label="Libellé du paiement"
              required
              value={payForm.frais_nom}
              onChange={(e) => setPayForm({ ...payForm, frais_nom: e.target.value })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Montant à payer"
                required
                type="number"
                min="1"
                step="0.01"
                value={payForm.montant}
                onChange={(e) => setPayForm({ ...payForm, montant: e.target.value })}
                placeholder="Ex. 50"
              />
              <Select
                label="Devise"
                value={payForm.devise}
                onChange={(e) => setPayForm({ ...payForm, devise: e.target.value })}
                options={[
                  { value: "USD", label: "USD ($)" },
                  { value: "CDF", label: "CDF (FC)" },
                ]}
              />
            </div>

            <div className="space-y-2">
              <span className="block text-[12px] font-medium text-[var(--text-secondary)]">
                Choisissez votre moyen de paiement{" "}
                <span className="text-[var(--status-error-text)]">*</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPayForm({ ...payForm, method: "mobile_money" })}
                  className={`p-3 rounded-[8px] border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                    payForm.method === "mobile_money"
                      ? "border-[var(--brand-primary)] bg-[var(--brand-tint)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)]"
                  }`}
                >
                  <Smartphone
                    className={`w-[22px] h-[22px] shrink-0 ${
                      payForm.method === "mobile_money"
                        ? "text-[var(--brand-text)]"
                        : "text-[var(--text-muted)]"
                    }`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Mobile Money
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">M-Pesa, Airtel, Orange</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPayForm({ ...payForm, method: "card" })}
                  className={`p-3 rounded-[8px] border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                    payForm.method === "card"
                      ? "border-[var(--brand-primary)] bg-[var(--brand-tint)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)]"
                  }`}
                >
                  <CreditCard
                    className={`w-[22px] h-[22px] shrink-0 ${
                      payForm.method === "card"
                        ? "text-[var(--brand-text)]"
                        : "text-[var(--text-muted)]"
                    }`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Carte bancaire
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Visa / Mastercard (Stripe)
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {payForm.method === "mobile_money" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                <Select
                  label="Opérateur"
                  value={payForm.operator}
                  onChange={(e) => setPayForm({ ...payForm, operator: e.target.value })}
                  options={[
                    { value: "M-Pesa", label: "M-Pesa (Vodacom)" },
                    { value: "Airtel Money", label: "Airtel Money" },
                    { value: "Orange Money", label: "Orange Money" },
                    { value: "Afrimoney", label: "Afrimoney" },
                  ]}
                />
                <Input
                  label="Numéro Mobile Money"
                  required
                  type="tel"
                  value={payForm.phone}
                  onChange={(e) => setPayForm({ ...payForm, phone: e.target.value })}
                  placeholder="+243 976 121 286"
                />
              </div>
            )}

            <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)] bg-[var(--bg-subtle)] px-3 py-2 rounded-[6px] border border-[var(--border-hairline)]">
              <ShieldCheck
                className="w-[18px] h-[18px] text-[var(--status-success-text)] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Transaction sécurisée traitée exclusivement côté serveur.</span>
            </div>

            <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
              <Button type="button" variant="secondary" onClick={() => setIsPayModalOpen(false)}>
                Annuler
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={paymentSubmitting}
                disabled={paymentSubmitting}
              >
                {paymentSubmitting ? "Connexion sécurisée..." : "Continuer vers le paiement"}
              </Button>
            </div>
          </form>
        )}

        {paymentStep === "pending_confirm" && initiatedTx && (
          <div className="space-y-4">
            <div className="p-4 rounded-[8px] bg-[var(--brand-tint)] border border-[var(--brand-border)] space-y-2">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--brand-text-strong)]">
                <Clock className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Transaction en attente de validation</span>
              </div>
              <p className="text-[13px] text-[var(--text-primary)]">
                Référence : <strong className="font-mono">{initiatedTx.reference}</strong> ·{" "}
                {initiatedTx.provider}
              </p>
              <p className="text-[13px] text-[var(--text-primary)] tabular-nums">
                Montant : <strong>{formatMoney(payForm.montant, payForm.devise)}</strong>
              </p>
            </div>

            {initiatedTx.checkoutUrl ? (
              <div className="space-y-2">
                <p className="text-[13px] text-[var(--text-secondary)]">
                  Ouvrez le portail de paiement du prestataire, puis cliquez sur « Vérifier et
                  finaliser ».
                </p>
                <a
                  href={initiatedTx.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-full h-10 px-4 rounded-[6px] bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] text-[var(--brand-on-primary)] text-[14px] font-medium transition-colors"
                >
                  Ouvrir la page de paiement ({initiatedTx.provider})
                </a>
              </div>
            ) : (
              <p className="text-[13px] text-[var(--text-secondary)]">
                {payForm.method === "mobile_money"
                  ? `Une demande de débit a été préparée sur ${payForm.operator} (${payForm.phone}). Confirmez la validation serveur ci-dessous pour enregistrer le paiement et mettre à jour le solde.`
                  : "Session carte bancaire prête côté serveur. Confirmez la validation pour enregistrer le règlement et générer votre quittance."}
              </p>
            )}

            <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPaymentStep("form")}
                disabled={paymentSubmitting}
              >
                Retour
              </Button>
              <Button
                type="button"
                variant="primary"
                icon={CheckCircle2}
                loading={paymentSubmitting}
                disabled={paymentSubmitting}
                onClick={handleConfirmOnlinePayment}
              >
                {paymentSubmitting
                  ? "Validation en cours..."
                  : "Confirmer et valider le paiement"}
              </Button>
            </div>
          </div>
        )}

        {paymentStep === "done" && (
          <div className="space-y-4 text-center py-4">
            <div className="w-12 h-12 rounded-full bg-[var(--status-success-bg)] border border-[var(--status-success-border)] text-[var(--status-success-text)] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <h4 className="text-[16px] font-semibold text-[var(--text-primary)]">
                Paiement confirmé avec succès
              </h4>
              <p className="text-[13px] text-[var(--text-muted)] mt-1">
                Le règlement de{" "}
                <strong className="text-[var(--text-primary)]">
                  {formatMoney(payForm.montant, payForm.devise)}
                </strong>{" "}
                a été enregistré dans la base et le solde de l&apos;élève est à jour.
              </p>
            </div>
            <div className="pt-3 flex items-center justify-center gap-2.5">
              <Button variant="secondary" onClick={() => setIsPayModalOpen(false)}>
                Fermer
              </Button>
              <Button
                variant="primary"
                icon={FileText}
                onClick={() => {
                  setIsPayModalOpen(false);
                  if (initiatedTx?.paymentId) {
                    setSelectedPaiementId(initiatedTx.paymentId);
                  }
                  setCurrentView("recu");
                }}
              >
                Voir le reçu
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
