import React, { useMemo, useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Wallet,
  Pencil,
  Trash2,
  Receipt,
  Package,
} from "lucide-react";
import {
  PageHeader,
  StatCard,
  Table,
  Tabs,
  Badge,
  Button,
  Modal,
  ConfirmDeleteModal,
  Input,
  Select,
  RequiredFieldsNotice,
  SensitiveValue,
} from "../ui";
import { formatDateFR, formatMoney, getInitials } from "../../utils/format";
import {
  FEE_TYPES,
  getApplicableFeesForEleve,
  toAmountCDF,
  isConfirmedPayment,
} from "../../utils/fees";

const STATUS_BADGE_MAP = {
  paye: { label: "Payé", variant: "success", Icon: CheckCircle2 },
  valide: { label: "Payé", variant: "success", Icon: CheckCircle2 },
  en_attente: { label: "En attente", variant: "warning", Icon: Clock },
  partiel: { label: "Partiel", variant: "info", Icon: Clock },
  en_retard: { label: "En retard", variant: "error", Icon: AlertCircle },
  annule: { label: "Annulé", variant: "neutral", Icon: AlertCircle },
};

const EMPTY_FEE_FORM = {
  id: null,
  nom: "",
  type: "Frais scolaire",
  montant: "",
  devise: "USD",
  periode: "1er Trimestre",
  cible_type: "tous",
  niveau: "tous",
  classe_id: "",
  eleve_ids: [],
  date_echeance: "",
  equipement_id: "",
  quantite: 1,
  prix_unitaire: "",
};

export function FinanceView() {
  const {
    data,
    isSaving,
    addPaiement,
    deletePaiement,
    addFrais,
    updateFrais,
    deleteFrais,
    addEquipement,
    setSelectedPaiementId,
    setCurrentView,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState("frais");
  const [search, setSearch] = useState("");
  const [feeSearch, setFeeSearch] = useState("");
  const [feeTypeFilter, setFeeTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Payment modal
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState(null);
  const [formState, setFormState] = useState({
    eleve_id: "",
    frais_id: "",
    frais_nom: "",
    montant_paye: "",
    devise: "CDF",
    mode: "Espèces (Caisse)",
  });

  // Fee modal (Add / Edit)
  const [isFeeModalOpen, setIsFeeModalOpen] = useState(false);
  const [feeForm, setFeeForm] = useState(EMPTY_FEE_FORM);
  const [feeToDelete, setFeeToDelete] = useState(null);
  const [studentSearchFee, setStudentSearchFee] = useState("");

  // Quick-add equipment inline inside Fee modal
  const [showQuickEquip, setShowQuickEquip] = useState(false);
  const [quickEquip, setQuickEquip] = useState({
    nom: "",
    categorie: "Fournitures",
    prix_unitaire: "",
    devise: "USD",
  });

  const paiements = data?.paiements || [];
  const eleves = data?.eleves || [];
  const frais = data?.frais || [];
  const classes = data?.classes || [];
  const niveaux = data?.niveaux || [];
  const equipements = data?.equipements || [];
  const tauxUSD = Number(data?.ecoleConfig?.taux_change_usd) || 2800;

  // Normalize payment rows
  const normalizedPayments = useMemo(() => {
    return paiements.map((p) => {
      const eleve = eleves.find((e) => Number(e.id) === Number(p.eleve_id));
      const fullName =
        p.eleve_nom ||
        (eleve ? `${eleve.nom} ${eleve.prenom || ""}`.trim() : `Élève #${p.eleve_id || "—"}`);
      const amount = Number(p.montant_paye ?? p.montant ?? 0);
      const currency = p.devise || "CDF";
      const statusKey = p.statut || "paye";
      const dateStr = p.date_paiement || p.date || "";
      const motif = p.frais_nom || p.motif || "Frais scolaires";
      return {
        ...p,
        _fullName: fullName,
        _eleve: eleve,
        _amount: amount,
        _currency: currency,
        _statusKey: statusKey,
        _dateStr: dateStr,
        _motif: motif,
      };
    });
  }, [paiements, eleves]);

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return normalizedPayments.filter((p) => {
      const matchesSearch =
        !q ||
        p._fullName.toLowerCase().includes(q) ||
        p._motif.toLowerCase().includes(q) ||
        (p.reference || "").toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || p._statusKey === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [normalizedPayments, search, statusFilter]);

  const filteredFees = useMemo(() => {
    const q = feeSearch.trim().toLowerCase();
    return frais.filter((f) => {
      const matchesSearch =
        !q ||
        (f.nom || "").toLowerCase().includes(q) ||
        (f.type || "").toLowerCase().includes(q) ||
        (f.periode || "").toLowerCase().includes(q) ||
        (f.equipement_nom || "").toLowerCase().includes(q);
      const matchesType = feeTypeFilter === "all" || f.type === feeTypeFilter;
      return matchesSearch && matchesType;
    });
  }, [frais, feeSearch, feeTypeFilter]);

  // Real DB-computed financial summary (all figures derived from eleves, frais & paiements in Firestore)
  const summary = useMemo(() => {
    const totalEncaisseCDF = normalizedPayments
      .filter((p) => isConfirmedPayment(p))
      .reduce((sum, p) => sum + toAmountCDF(p._amount, p._currency, tauxUSD), 0);

    let totalAttenduCDF = 0;
    eleves.forEach((el) => {
      const applicable = getApplicableFeesForEleve(el, frais, classes, niveaux);
      applicable.forEach((fee) => {
        totalAttenduCDF += toAmountCDF(fee.montant, fee.devise || "CDF", tauxUSD);
      });
    });

    const totalRestantCDF = Math.max(0, totalAttenduCDF - totalEncaisseCDF);

    const todayStr = new Date().toISOString().split("T")[0];
    const overdueFeesCount = frais.filter(
      (f) => f.date_echeance && f.date_echeance < todayStr
    ).length;

    const totalEnRetardCDF = normalizedPayments
      .filter((p) => p._statusKey === "en_retard")
      .reduce((sum, p) => sum + toAmountCDF(p._amount, p._currency, tauxUSD), 0);

    return {
      totalEncaisseCDF,
      totalAttenduCDF,
      totalRestantCDF,
      totalEnRetardCDF,
      overdueFeesCount,
    };
  }, [normalizedPayments, frais, eleves, classes, niveaux, tauxUSD]);

  // --- Fee Form Handlers ---
  const handleOpenCreateFee = () => {
    setFeeForm({
      ...EMPTY_FEE_FORM,
      date_echeance: new Date().toISOString().split("T")[0],
    });
    setShowQuickEquip(false);
    setStudentSearchFee("");
    setIsFeeModalOpen(true);
  };

  const handleOpenEditFee = (fee) => {
    setFeeForm({
      id: fee.id,
      nom: fee.nom || "",
      type: fee.type || "Frais scolaire",
      montant: String(fee.montant ?? ""),
      devise: fee.devise || "USD",
      periode: fee.periode || "",
      cible_type:
        fee.cible_type ||
        (fee.classe_id
          ? "classe"
          : fee.eleve_ids?.length
          ? "eleves"
          : fee.niveau && fee.niveau !== "tous"
          ? "niveau"
          : "tous"),
      niveau: fee.niveau || "tous",
      classe_id: fee.classe_id ? String(fee.classe_id) : "",
      eleve_ids: Array.isArray(fee.eleve_ids) ? fee.eleve_ids.map(Number) : [],
      date_echeance: fee.date_echeance || "",
      equipement_id: fee.equipement_id ? String(fee.equipement_id) : "",
      quantite: Number(fee.quantite) || 1,
      prix_unitaire:
        fee.prix_unitaire !== undefined && fee.prix_unitaire !== null
          ? String(fee.prix_unitaire)
          : "",
    });
    setShowQuickEquip(false);
    setStudentSearchFee("");
    setIsFeeModalOpen(true);
  };

  const handleSelectEquipmentInFee = (eqId) => {
    const eq = equipements.find((item) => String(item.id) === String(eqId));
    if (!eq) {
      setFeeForm((prev) => ({
        ...prev,
        equipement_id: "",
        prix_unitaire: "",
      }));
      return;
    }
    const qty = Math.max(1, Number(feeForm.quantite) || 1);
    const unitPrice = Number(eq.prix_unitaire) || 0;
    const total = Number((qty * unitPrice).toFixed(2));
    setFeeForm((prev) => ({
      ...prev,
      equipement_id: String(eq.id),
      nom: prev.nom?.trim() ? prev.nom : eq.nom,
      prix_unitaire: String(unitPrice),
      devise: eq.devise || prev.devise,
      montant: String(total),
    }));
  };

  const handleEquipQtyOrUnitChange = (field, rawVal) => {
    setFeeForm((prev) => {
      const next = { ...prev, [field]: rawVal };
      const qty = Math.max(1, Number(field === "quantite" ? rawVal : next.quantite) || 0);
      const unit = Number(field === "prix_unitaire" ? rawVal : next.prix_unitaire) || 0;
      next.montant = qty > 0 && unit > 0 ? String(Number((qty * unit).toFixed(2))) : next.montant;
      return next;
    });
  };

  const handleQuickCreateEquipment = async () => {
    if (!quickEquip.nom?.trim() || Number(quickEquip.prix_unitaire) <= 0) {
      showToast("Veuillez saisir le nom et un prix unitaire positif pour l'équipement.", "error");
      return;
    }
    const created = await addEquipement(quickEquip);
    if (created) {
      const qty = Math.max(1, Number(feeForm.quantite) || 1);
      const total = Number((qty * Number(created.prix_unitaire)).toFixed(2));
      setFeeForm((prev) => ({
        ...prev,
        equipement_id: String(created.id),
        nom: prev.nom?.trim() ? prev.nom : created.nom,
        prix_unitaire: String(created.prix_unitaire),
        devise: created.devise || prev.devise,
        montant: String(total),
      }));
      setQuickEquip({ nom: "", categorie: "Fournitures", prix_unitaire: "", devise: "USD" });
      setShowQuickEquip(false);
    }
  };

  const handleToggleStudentTarget = (studentId) => {
    const idNum = Number(studentId);
    setFeeForm((prev) => {
      const exists = prev.eleve_ids.includes(idNum);
      return {
        ...prev,
        eleve_ids: exists
          ? prev.eleve_ids.filter((id) => id !== idNum)
          : [...prev.eleve_ids, idNum],
      };
    });
  };

  const handleSubmitFee = async (e) => {
    e.preventDefault();
    if (!feeForm.nom?.trim()) {
      showToast("Veuillez saisir le nom du frais.", "error");
      return;
    }
    if (!FEE_TYPES.includes(feeForm.type)) {
      showToast("Type de frais invalide.", "error");
      return;
    }

    const isEquip = feeForm.type === "Achat / Équipement";
    let computedMontant = Number(feeForm.montant);
    let selectedEq = null;
    if (isEquip) {
      if (!feeForm.equipement_id) {
        showToast("Veuillez sélectionner un équipement dans la liste.", "error");
        return;
      }
      selectedEq = equipements.find((eq) => String(eq.id) === String(feeForm.equipement_id));
      const qty = Number(feeForm.quantite);
      const unitPrice = Number(feeForm.prix_unitaire);
      if (qty <= 0 || unitPrice <= 0) {
        showToast("La quantité et le prix unitaire doivent être supérieurs à 0.", "error");
        return;
      }
      computedMontant = Number((qty * unitPrice).toFixed(2));
    } else if (!computedMontant || computedMontant <= 0) {
      showToast("Veuillez saisir un montant valide supérieur à 0.", "error");
      return;
    }

    if (feeForm.cible_type === "classe" && !feeForm.classe_id) {
      showToast("Veuillez sélectionner la classe concernée.", "error");
      return;
    }
    if (feeForm.cible_type === "eleves" && feeForm.eleve_ids.length === 0) {
      showToast("Veuillez sélectionner au moins un élève concerné.", "error");
      return;
    }

    const payload = {
      nom: feeForm.nom.trim(),
      type: feeForm.type,
      montant: computedMontant,
      devise: feeForm.devise || "USD",
      periode: feeForm.periode?.trim() || "Annuel",
      cible_type: feeForm.cible_type,
      niveau: feeForm.cible_type === "niveau" ? feeForm.niveau : "tous",
      classe_id: feeForm.cible_type === "classe" ? Number(feeForm.classe_id) : null,
      eleve_ids: feeForm.cible_type === "eleves" ? feeForm.eleve_ids : [],
      date_echeance: feeForm.date_echeance || "",
      equipement_id: isEquip && selectedEq ? Number(selectedEq.id) : null,
      equipement_nom: isEquip && selectedEq ? selectedEq.nom : "",
      quantite: isEquip ? Number(feeForm.quantite) : null,
      prix_unitaire: isEquip ? Number(feeForm.prix_unitaire) : null,
    };

    const saved = feeForm.id
      ? await updateFrais(feeForm.id, payload)
      : await addFrais(payload);

    if (saved) {
      setIsFeeModalOpen(false);
    }
  };

  const handleConfirmDeleteFee = async () => {
    if (!feeToDelete) return;
    await deleteFrais(feeToDelete.id);
    setFeeToDelete(null);
  };

  // --- Payment Modal Handlers ---
  const handleOpenPaymentModal = () => {
    const firstFee = frais[0];
    setFormState({
      eleve_id: eleves[0] ? String(eleves[0].id) : "",
      frais_id: firstFee ? String(firstFee.id) : "",
      frais_nom: firstFee?.nom || "Frais scolaires",
      montant_paye: firstFee?.montant ? String(firstFee.montant) : "",
      devise: firstFee?.devise || "CDF",
      mode: "Espèces (Caisse)",
    });
    setIsPaymentModalOpen(true);
  };

  const handleCreatePayment = async (e) => {
    e.preventDefault();
    if (!formState.eleve_id || !formState.montant_paye || Number(formState.montant_paye) <= 0) {
      showToast("Veuillez sélectionner un élève et saisir un montant positif.", "error");
      return;
    }
    const saved = await addPaiement({
      eleve_id: Number(formState.eleve_id),
      frais_id: formState.frais_id ? Number(formState.frais_id) : null,
      frais_nom: formState.frais_nom || "Frais scolaires",
      montant_paye: Number(formState.montant_paye),
      devise: formState.devise,
      mode: formState.mode,
      statut: "paye",
    });
    if (saved) {
      setIsPaymentModalOpen(false);
    }
  };

  const handleConfirmDeletePayment = async () => {
    if (!paymentToDelete) return;
    await deletePaiement(paymentToDelete.id);
    setPaymentToDelete(null);
  };

  const getCibleLabel = (fee) => {
    if (fee.cible_type === "eleves" && Array.isArray(fee.eleve_ids) && fee.eleve_ids.length > 0) {
      return `${fee.eleve_ids.length} élève(s) ciblé(s)`;
    }
    if (fee.cible_type === "classe" && fee.classe_id) {
      const cls = classes.find((c) => Number(c.id) === Number(fee.classe_id));
      return cls ? `Classe : ${cls.nom}` : `Classe #${fee.classe_id}`;
    }
    if ((fee.cible_type === "niveau" || fee.niveau) && fee.niveau && fee.niveau !== "tous") {
      const labelMap = {
        maternelle: "Maternelle",
        primaire: "Primaire",
        secondaire_general: "Éducation de Base (EB)",
        humanites: "Humanités",
      };
      return labelMap[fee.niveau] || fee.niveau;
    }
    return "Tous les élèves";
  };

  const feeColumns = [
    {
      key: "nom",
      label: "Frais",
      sortable: true,
      render: (f) => (
        <div className="min-w-0">
          <div className="text-[14px] font-medium text-[var(--text-primary)] truncate">{f.nom}</div>
          {f.type === "Achat / Équipement" && f.equipement_nom && (
            <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
              {f.equipement_nom} · Qté {f.quantite || 1} ×{" "}
              {formatMoney(f.prix_unitaire || 0, f.devise || "USD")}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      sortable: true,
      render: (f) => (
        <Badge
          variant={
            f.type === "Frais de l'État"
              ? "info"
              : f.type === "Achat / Équipement"
              ? "warning"
              : "neutral"
          }
        >
          {f.type}
        </Badge>
      ),
    },
    {
      key: "periode",
      label: "Période & Public",
      render: (f) => (
        <div>
          <div className="text-[13px] text-[var(--text-primary)]">{f.periode || "Annuel"}</div>
          <div className="text-[12px] text-[var(--text-muted)]">{getCibleLabel(f)}</div>
        </div>
      ),
    },
    {
      key: "date_echeance",
      label: "Échéance",
      sortable: true,
      render: (f) => (
        <span className="text-[13px] text-[var(--text-muted)] tabular-nums">
          {f.date_echeance ? formatDateFR(f.date_echeance) : "—"}
        </span>
      ),
    },
    {
      key: "montant",
      label: "Montant",
      align: "right",
      numeric: true,
      sortable: true,
      render: (f) => (
        <SensitiveValue
          value={formatMoney(f.montant, f.devise || "CDF")}
          type="amount"
          storageKey={`fin_fee_${f.id}`}
          label={`le montant de ${f.nom}`}
          className="text-[14px] font-semibold text-[var(--text-primary)]"
        />
      ),
    },
    {
      key: "_actions",
      label: "Actions",
      align: "right",
      render: (f) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            title="Modifier ce frais"
            aria-label={`Modifier ${f.nom}`}
            onClick={() => handleOpenEditFee(f)}
            className="w-8 h-8 rounded-[6px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--brand-text)] hover:bg-[var(--brand-tint)] transition-colors cursor-pointer"
          >
            <Pencil className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button
            type="button"
            title="Supprimer ce frais"
            aria-label={`Supprimer ${f.nom}`}
            onClick={() => setFeeToDelete(f)}
            className="w-8 h-8 rounded-[6px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] transition-colors cursor-pointer"
          >
            <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  const paymentColumns = [
    {
      key: "_fullName",
      label: "Élève",
      sortable: true,
      render: (p) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-[12px] font-semibold flex items-center justify-center shrink-0">
            {p._eleve ? getInitials(p._eleve.prenom, p._eleve.nom) : "EL"}
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-medium text-[var(--text-primary)] truncate">
              {p._fullName}
            </div>
            <div className="text-[12px] text-[var(--text-muted)] font-mono tabular-nums">
              {p.reference || `REC-${p.id}`}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "_motif",
      label: "Motif",
      sortable: true,
      render: (p) => (
        <div>
          <div className="text-[14px] text-[var(--text-primary)]">{p._motif}</div>
          <div className="text-[12px] text-[var(--text-muted)]">{p.mode || "Caisse"}</div>
        </div>
      ),
    },
    {
      key: "_dateStr",
      label: "Date",
      sortable: true,
      render: (p) => (
        <span className="text-[13px] text-[var(--text-muted)] tabular-nums">
          {formatDateFR(p._dateStr)}
        </span>
      ),
    },
    {
      key: "_amount",
      label: "Montant",
      align: "right",
      numeric: true,
      sortable: true,
      render: (p) => (
        <SensitiveValue
          value={formatMoney(p._amount, p._currency)}
          type="amount"
          storageKey={`fin_pay_${p.id}`}
          label="le montant du paiement"
          className="text-[14px] font-semibold text-[var(--text-primary)]"
        />
      ),
    },
    {
      key: "_statusKey",
      label: "Statut",
      sortable: true,
      render: (p) => {
        const cfg = STATUS_BADGE_MAP[p._statusKey] || STATUS_BADGE_MAP.paye;
        return (
          <Badge variant={cfg.variant} icon={cfg.Icon}>
            {cfg.label}
          </Badge>
        );
      },
    },
    {
      key: "_actions",
      label: "Actions",
      align: "right",
      render: (p) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            title="Voir le reçu"
            aria-label={`Voir le reçu ${p.reference || p.id}`}
            onClick={() => {
              setSelectedPaiementId(p.id);
              setCurrentView("recu");
            }}
            className="w-8 h-8 rounded-[6px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--brand-text)] hover:bg-[var(--brand-tint)] transition-colors cursor-pointer"
          >
            <FileText className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button
            type="button"
            title="Supprimer ce paiement"
            aria-label={`Supprimer paiement ${p.reference || p.id}`}
            onClick={() => setPaymentToDelete(p)}
            className="w-8 h-8 rounded-[6px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] transition-colors cursor-pointer"
          >
            <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  const filteredStudentsForFee = useMemo(() => {
    const q = studentSearchFee.trim().toLowerCase();
    return eleves.filter(
      (e) =>
        !q ||
        `${e.nom || ""} ${e.prenom || ""} ${e.matricule || ""}`
          .toLowerCase()
          .includes(q)
    );
  }, [eleves, studentSearchFee]);

  return (
    <div className="space-y-6">
      <PageHeader
        showBack={false}
        title="Finances, frais et paiements"
        subtitle="Configuration des frais scolaires, facturation d'équipements et suivi des encaissements."
        action={
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" icon={Plus} onClick={handleOpenCreateFee}>
              Ajouter un frais
            </Button>
            <Button variant="primary" icon={Receipt} onClick={handleOpenPaymentModal}>
              Enregistrer un paiement
            </Button>
          </div>
        }
      />

      {/* Computed Summary Bar in 12-column equal height grid (masked by default) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Total attendu (estimé)"
            value={formatMoney(summary.totalAttenduCDF, "CDF")}
            subvalue={`${frais.length} frais sur ${eleves.length} élève(s)`}
            icon={FileText}
            sensitive
            sensitiveType="amount"
            maskKey="fin_expected"
          />
        </div>
        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Total encaissé"
            value={formatMoney(summary.totalEncaisseCDF, "CDF")}
            subvalue={`${
              normalizedPayments.filter((p) => isConfirmedPayment(p)).length
            } paiement(s) confirmé(s)`}
            icon={Wallet}
            sensitive
            sensitiveType="amount"
            maskKey="fin_collected"
          />
        </div>
        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Solde restant à recouvrer"
            value={formatMoney(summary.totalRestantCDF, "CDF")}
            subvalue="Différence réel - attendu"
            icon={Clock}
            sensitive
            sensitiveType="amount"
            maskKey="fin_remaining"
          />
        </div>
        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Montants en retard"
            value={formatMoney(summary.totalEnRetardCDF, "CDF")}
            subvalue={`${summary.overdueFeesCount} échéance(s) dépassée(s)`}
            icon={AlertCircle}
            sensitive
            sensitiveType="amount"
            maskKey="fin_overdue"
          />
        </div>
      </div>

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: "frais", label: "Frais configurés", badge: frais.length },
          { id: "paiements", label: "Paiements & encaissements", badge: paiements.length },
        ]}
      />

      {activeTab === "frais" ? (
        <Table
          data={filteredFees}
          columns={feeColumns}
          searchValue={feeSearch}
          onSearchChange={(e) => setFeeSearch(e.target.value)}
          searchPlaceholder="Rechercher un frais, période ou équipement..."
          filters={[
            {
              key: "type",
              label: "Type de frais",
              value: feeTypeFilter,
              onChange: setFeeTypeFilter,
              options: [
                { value: "all", label: "Tous les types" },
                ...FEE_TYPES.map((t) => ({ value: t, label: t })),
              ],
            },
          ]}
          emptyTitle="Aucun frais configuré"
          emptyDescription="Ajoutez un frais scolaire, un frais de l'État ou un équipement pour commencer."
          emptyAction={
            <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenCreateFee}>
              Ajouter un frais
            </Button>
          }
        />
      ) : (
        <Table
          data={filteredPayments}
          columns={paymentColumns}
          searchValue={search}
          onSearchChange={(e) => setSearch(e.target.value)}
          searchPlaceholder="Rechercher par élève, référence ou motif..."
          filters={[
            {
              key: "status",
              label: "Statut",
              value: statusFilter,
              onChange: setStatusFilter,
              options: [
                { value: "all", label: "Tous les statuts" },
                { value: "paye", label: "Payé" },
                { value: "partiel", label: "Partiel" },
                { value: "en_attente", label: "En attente" },
                { value: "en_retard", label: "En retard" },
                { value: "annule", label: "Annulé" },
              ],
            },
          ]}
          onRowClick={(p) => {
            setSelectedPaiementId(p.id);
            setCurrentView("recu");
          }}
          emptyTitle="Aucun paiement enregistré"
          emptyDescription="Les paiements en caisse ou en ligne apparaîtront ici."
          emptyAction={
            <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenPaymentModal}>
              Enregistrer un paiement
            </Button>
          }
        />
      )}

      {/* Modal: Ajouter / Modifier un frais */}
      <Modal
        isOpen={isFeeModalOpen}
        onClose={() => setIsFeeModalOpen(false)}
        title={feeForm.id ? "Modifier le frais" : "Ajouter un frais"}
        subtitle="Définissez la nature du frais, son montant, la période et les élèves concernés."
        size="md"
      >
        <form onSubmit={handleSubmitFee} className="space-y-4">
          <RequiredFieldsNotice />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Type de frais"
              required
              value={feeForm.type}
              onChange={(e) => {
                const nextType = e.target.value;
                setFeeForm((prev) => ({ ...prev, type: nextType }));
              }}
              options={FEE_TYPES.map((t) => ({ value: t, label: t }))}
            />
            <Input
              label="Nom du frais"
              required
              value={feeForm.nom}
              onChange={(e) => setFeeForm({ ...feeForm, nom: e.target.value })}
              placeholder="Ex. Minerval 1er Trimestre"
            />
          </div>

          {feeForm.type === "Achat / Équipement" && (
            <div className="p-3.5 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--text-primary)]">
                  <Package className="w-[18px] h-[18px] text-[var(--brand-text)]" strokeWidth={1.75} aria-hidden="true" />
                  <span>Sélection de l&apos;équipement</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuickEquip((v) => !v)}
                  className="text-[12px] font-medium text-[var(--brand-text)] hover:underline cursor-pointer"
                >
                  {showQuickEquip ? "Fermer" : "+ Nouvel équipement"}
                </button>
              </div>

              {showQuickEquip && (
                <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[6px] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <Input
                      label="Nom"
                      value={quickEquip.nom}
                      onChange={(e) => setQuickEquip({ ...quickEquip, nom: e.target.value })}
                      placeholder="Ex. Cahier 200p"
                    />
                    <Input
                      label="Prix unitaire"
                      type="number"
                      min="0.5"
                      step="0.01"
                      value={quickEquip.prix_unitaire}
                      onChange={(e) =>
                        setQuickEquip({ ...quickEquip, prix_unitaire: e.target.value })
                      }
                      placeholder="Ex. 5"
                    />
                    <Select
                      label="Devise"
                      value={quickEquip.devise}
                      onChange={(e) => setQuickEquip({ ...quickEquip, devise: e.target.value })}
                      options={[
                        { value: "USD", label: "USD" },
                        { value: "CDF", label: "CDF" },
                      ]}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      loading={isSaving}
                      onClick={handleQuickCreateEquipment}
                    >
                      Ajouter au catalogue
                    </Button>
                  </div>
                </div>
              )}

              <Select
                label="Équipement du catalogue"
                required
                value={feeForm.equipement_id}
                onChange={(e) => handleSelectEquipmentInFee(e.target.value)}
                options={[
                  { value: "", label: "Choisir un équipement" },
                  ...equipements.map((eq) => ({
                    value: String(eq.id),
                    label: `${eq.nom} (${formatMoney(eq.prix_unitaire, eq.devise || "USD")})`,
                  })),
                ]}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Quantité"
                  required
                  type="number"
                  min="1"
                  value={feeForm.quantite}
                  onChange={(e) => handleEquipQtyOrUnitChange("quantite", e.target.value)}
                />
                <Input
                  label="Prix unitaire"
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={feeForm.prix_unitaire}
                  onChange={(e) => handleEquipQtyOrUnitChange("prix_unitaire", e.target.value)}
                />
                <Input
                  label="Total calculé"
                  readOnly
                  value={
                    feeForm.montant
                      ? formatMoney(feeForm.montant, feeForm.devise || "USD")
                      : "0"
                  }
                  className="bg-[var(--bg-surface)] font-semibold tabular-nums"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Montant"
              required
              type="number"
              min="0.01"
              step="0.01"
              readOnly={feeForm.type === "Achat / Équipement"}
              value={feeForm.montant}
              onChange={(e) => setFeeForm({ ...feeForm, montant: e.target.value })}
              placeholder="Ex. 50"
            />
            <Select
              label="Devise"
              value={feeForm.devise}
              onChange={(e) => setFeeForm({ ...feeForm, devise: e.target.value })}
              options={[
                { value: "USD", label: "USD ($)" },
                { value: "CDF", label: "CDF (FC)" },
              ]}
            />
            <Input
              label="Date d'échéance"
              type="date"
              value={feeForm.date_echeance}
              onChange={(e) => setFeeForm({ ...feeForm, date_echeance: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Mois ou période"
              value={feeForm.periode}
              onChange={(e) => setFeeForm({ ...feeForm, periode: e.target.value })}
              placeholder="Ex. Octobre 2025 / 1er Trimestre"
            />
            <Select
              label="Portée (concernés)"
              value={feeForm.cible_type}
              onChange={(e) => setFeeForm({ ...feeForm, cible_type: e.target.value })}
              options={[
                { value: "tous", label: "Tous les élèves" },
                { value: "niveau", label: "Par niveau scolaire" },
                { value: "classe", label: "Par classe" },
                { value: "eleves", label: "Élèves spécifiques" },
              ]}
            />
          </div>

          {feeForm.cible_type === "niveau" && (
            <Select
              label="Niveau scolaire concerné"
              value={feeForm.niveau}
              onChange={(e) => setFeeForm({ ...feeForm, niveau: e.target.value })}
              options={[
                { value: "tous", label: "Tous les niveaux" },
                { value: "maternelle", label: "Maternelle / Préscolaire" },
                { value: "primaire", label: "Enseignement Primaire" },
                { value: "secondaire_general", label: "Éducation de Base (7e - 8e EB)" },
                { value: "humanites", label: "Humanités" },
              ]}
            />
          )}

          {feeForm.cible_type === "classe" && (
            <Select
              label="Classe concernée"
              required
              value={feeForm.classe_id}
              onChange={(e) => setFeeForm({ ...feeForm, classe_id: e.target.value })}
              options={[
                { value: "", label: "Choisir une classe" },
                ...classes.map((c) => ({ value: String(c.id), label: c.nom })),
              ]}
            />
          )}

          {feeForm.cible_type === "eleves" && (
            <div className="border border-[var(--border-hairline)] rounded-[6px] p-3 space-y-2 bg-[var(--bg-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Élèves sélectionnés ({feeForm.eleve_ids.length})
                </span>
                <input
                  type="text"
                  value={studentSearchFee}
                  onChange={(e) => setStudentSearchFee(e.target.value)}
                  placeholder="Filtrer..."
                  className="h-7 px-2.5 text-[12px] bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[4px]"
                />
              </div>
              <div className="max-h-36 overflow-y-auto divide-y divide-[var(--border-hairline)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[4px]">
                {filteredStudentsForFee.map((el) => (
                  <label
                    key={el.id}
                    className="flex items-center gap-2.5 px-3 py-1.5 text-[13px] cursor-pointer hover:bg-[var(--bg-hover)]"
                  >
                    <input
                      type="checkbox"
                      checked={feeForm.eleve_ids.includes(Number(el.id))}
                      onChange={() => handleToggleStudentTarget(el.id)}
                      className="w-4 h-4 rounded border-[var(--border-strong)] accent-[var(--brand-primary)]"
                    />
                    <span className="text-[var(--text-primary)] truncate">
                      {el.nom} {el.prenom}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] font-mono ml-auto">
                      {el.matricule || el.id}
                    </span>
                  </label>
                ))}
                {filteredStudentsForFee.length === 0 && (
                  <p className="text-[12px] text-[var(--text-muted)] p-3 text-center">
                    Aucun élève trouvé.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
            <Button type="button" variant="secondary" onClick={() => setIsFeeModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" loading={isSaving} disabled={isSaving}>
              {isSaving
                ? "Enregistrement..."
                : feeForm.id
                ? "Enregistrer les modifications"
                : "Enregistrer le frais"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Enregistrer un paiement caisse */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title="Enregistrer un paiement"
        subtitle="La quittance officielle sera générée immédiatement après validation."
        size="md"
      >
        <form onSubmit={handleCreatePayment} className="space-y-4">
          <RequiredFieldsNotice />

          <Select
            label="Élève concerné"
            required
            value={formState.eleve_id}
            onChange={(e) => setFormState({ ...formState, eleve_id: e.target.value })}
            options={[
              { value: "", label: "Sélectionner un élève" },
              ...eleves.map((el) => ({
                value: String(el.id),
                label: `${el.nom} ${el.prenom || ""} (${el.matricule || el.id})`,
              })),
            ]}
          />

          {frais.length > 0 && (
            <Select
              label="Frais associé"
              value={formState.frais_id}
              onChange={(e) => {
                const selectedFee = frais.find((f) => String(f.id) === String(e.target.value));
                setFormState((prev) => ({
                  ...prev,
                  frais_id: e.target.value,
                  frais_nom: selectedFee ? selectedFee.nom : prev.frais_nom,
                  montant_paye: selectedFee ? String(selectedFee.montant) : prev.montant_paye,
                  devise: selectedFee ? selectedFee.devise || "CDF" : prev.devise,
                }));
              }}
              options={[
                { value: "", label: "Saisie libre" },
                ...frais.map((f) => ({
                  value: String(f.id),
                  label: `${f.nom} (${formatMoney(f.montant, f.devise || "CDF")})`,
                })),
              ]}
            />
          )}

          <Input
            label="Libellé du frais"
            required
            value={formState.frais_nom}
            onChange={(e) => setFormState({ ...formState, frais_nom: e.target.value })}
            placeholder="Ex. Minerval 1er trimestre"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Montant encaissé"
              required
              type="number"
              min="1"
              step="0.01"
              value={formState.montant_paye}
              onChange={(e) => setFormState({ ...formState, montant_paye: e.target.value })}
              placeholder="Ex. 50000"
            />
            <Select
              label="Devise"
              value={formState.devise}
              onChange={(e) => setFormState({ ...formState, devise: e.target.value })}
              options={[
                { value: "CDF", label: "CDF (Franc congolais)" },
                { value: "USD", label: "USD (Dollar américain)" },
              ]}
            />
          </div>

          <Select
            label="Mode de règlement"
            value={formState.mode}
            onChange={(e) => setFormState({ ...formState, mode: e.target.value })}
            options={[
              { value: "Espèces (Caisse)", label: "Espèces (Caisse)" },
              { value: "M-Pesa", label: "M-Pesa" },
              { value: "Airtel Money", label: "Airtel Money" },
              { value: "Orange Money", label: "Orange Money" },
              { value: "Carte bancaire", label: "Carte bancaire" },
              { value: "Virement bancaire", label: "Virement bancaire" },
            ]}
          />

          <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsPaymentModalOpen(false)}
            >
              Annuler
            </Button>
            <Button type="submit" variant="primary" loading={isSaving} disabled={isSaving}>
              {isSaving ? "Enregistrement..." : "Valider le paiement"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        isOpen={Boolean(feeToDelete)}
        onClose={() => setFeeToDelete(null)}
        onConfirm={handleConfirmDeleteFee}
        title="Supprimer le frais"
        objectName={feeToDelete?.nom || ""}
        description="Ce frais sera définitivement retiré de la base de données."
      />

      <ConfirmDeleteModal
        isOpen={Boolean(paymentToDelete)}
        onClose={() => setPaymentToDelete(null)}
        onConfirm={handleConfirmDeletePayment}
        title="Supprimer le paiement"
        objectName={paymentToDelete?.reference || `Paiement #${paymentToDelete?.id || ""}`}
        description="Cette écriture de paiement sera supprimée de l'historique."
      />
    </div>
  );
}
