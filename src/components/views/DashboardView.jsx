import React, { useMemo, useState } from "react";
import {
  Users,
  Fingerprint,
  AlertTriangle,
  Wallet,
  UserPlus,
  BookOpen,
  Receipt,
  Shield,
  Settings,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Clock,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useApp } from "../../context/AppContext";
import { useTheme } from "../../context/ThemeContext";
import { THEME_PALETTES } from "../../theme";
import {
  PageHeader,
  StatCard,
  Card,
  CardHeader,
  Select,
  Badge,
  Button,
  ExpandableSection,
  SensitiveValue,
} from "../ui";
import { formatDateFR, formatMoney, getInitials } from "../../utils/format";
import {
  getApplicableFeesForEleve,
  toAmountCDF,
  isConfirmedPayment,
} from "../../utils/fees";

function extractMonthKey(rawDate) {
  if (!rawDate) return null;
  const str = String(rawDate).trim();
  const iso = str.match(/^(\d{4})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}`;
  const fr = str.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (fr) return `${fr[3]}-${fr[2]}`;
  return null;
}

function DashboardChartTooltip({ active, payload, label, palette }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className="rounded-[6px] border px-3 py-2 text-[12px] shadow-md"
      style={{
        backgroundColor: palette.chartTooltipBg,
        color: palette.chartTooltipText,
        borderColor: palette.borderStrong,
      }}
    >
      <p className="font-semibold mb-1">{label}</p>
      <div className="space-y-0.5 tabular-nums">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="opacity-85">{entry.name}</span>
            <span className="font-semibold">
              {formatMoney(entry.value || 0, "CDF")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardView() {
  const { setCurrentView, setSelectedEleveId, data, currentUser } = useApp();
  const { resolvedTheme } = useTheme();
  const palette = THEME_PALETTES[resolvedTheme] || THEME_PALETTES.light;
  const [dateRange, setDateRange] = useState("trimestre");
  const [showDetails, setShowDetails] = useState(false);

  const userRole = String(currentUser?.role || currentUser?.role_id || "ADMIN").toUpperCase();
  const isAdminOrStaff = ["ADMIN", "PREFET", "COMPTABLE", "CAISSIER"].includes(userRole);

  const quickActions = [
    { id: "eleves", label: "Inscrire un élève", icon: UserPlus, view: "eleves" },
    { id: "frais", label: "Ajouter un frais", icon: Receipt, view: "finance" },
    { id: "paiement", label: "Encaisser un paiement", icon: Wallet, view: "finance" },
    { id: "classes", label: "Gérer les classes", icon: BookOpen, view: "classes" },
    { id: "utilisateurs", label: "Comptes utilisateurs", icon: Shield, view: "utilisateurs" },
    { id: "parametres", label: "Paramètres école", icon: Settings, view: "parametres" },
  ];

  const eleves = data?.eleves || [];
  const classes = data?.classes || [];
  const niveaux = data?.niveaux || [];
  const frais = data?.frais || [];
  const paiements = data?.paiements || [];
  const depenses = data?.depenses || [];
  const pointages = data?.pointages || [];
  const enseignants = data?.enseignants || [];
  const incidentsActifs = (data?.incidents || []).filter((i) => !i.date_cloture);
  const tauxUSD = Number(data?.ecoleConfig?.taux_change_usd) || 2800;

  const recentEleves = eleves.slice(-4).reverse();
  const recentPayments = paiements.slice(-4).reverse();

  // KPI computations (strictly read-only presentation from existing context data)
  const kpiMetrics = useMemo(() => {
    const now = new Date();
    const todayIso = now.toISOString().split("T")[0];
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    // 1. Présence du jour
    const todayPointages = pointages.filter((pt) => {
      const d = String(pt.date || pt.date_pointage || "").slice(0, 10);
      return d === todayIso;
    });
    const todayPresent = todayPointages.filter(
      (pt) => pt.statut === "PRESENT" || pt.statut === "RETARD" || pt.statut === "present"
    ).length;
    const todayRate =
      todayPointages.length > 0 ? Math.round((todayPresent / todayPointages.length) * 100) : null;

    // 2. Encaissements du mois & cumulés
    let monthRevenueCDF = 0;
    let totalRevenueCDF = 0;
    let monthCount = 0;
    paiements.forEach((p) => {
      if (!isConfirmedPayment(p)) return;
      const amountCDF = toAmountCDF(p.montant_paye ?? p.montant ?? 0, p.devise || "CDF", tauxUSD);
      totalRevenueCDF += amountCDF;
      const key = extractMonthKey(p.date_paiement || p.date);
      if (key === currentMonthKey) {
        monthRevenueCDF += amountCDF;
        monthCount += 1;
      }
    });

    // 3. Impayés estimés (attendu - encaissé confirmé)
    let totalAttenduCDF = 0;
    eleves.forEach((el) => {
      const applicable = getApplicableFeesForEleve(el, frais, classes, niveaux);
      applicable.forEach((fee) => {
        totalAttenduCDF += toAmountCDF(fee.montant, fee.devise || "CDF", tauxUSD);
      });
    });
    const totalUnpaidCDF = Math.max(0, totalAttenduCDF - totalRevenueCDF);

    // 4. Échéances dépassées
    const overdueFees = frais.filter((f) => f.date_echeance && f.date_echeance < todayIso);

    return {
      todayPointagesCount: todayPointages.length,
      todayRate,
      monthRevenueCDF,
      monthCount,
      totalRevenueCDF,
      totalUnpaidCDF,
      overdueFees,
    };
  }, [eleves, classes, niveaux, frais, paiements, pointages, tauxUSD]);

  // "À traiter" compact list (3 to 5 rows max)
  const todoItems = useMemo(() => {
    const items = [];

    incidentsActifs.slice(0, 3).forEach((inc) => {
      const eleve = eleves.find((e) => Number(e.id) === Number(inc.eleve_id));
      items.push({
        id: `inc-${inc.id}`,
        title: inc.type || inc.motif || "Incident disciplinaire ouvert",
        subtitle: `${eleve ? `${eleve.nom} ${eleve.prenom}` : "Élève"} · ${formatDateFR(
          inc.date_incident || inc.date
        )}`,
        badge: "Discipline",
        variant: "warning",
        view: "discipline",
      });
    });

    kpiMetrics.overdueFees.slice(0, 3).forEach((fee) => {
      items.push({
        id: `fee-${fee.id}`,
        title: `Échéance dépassée · ${fee.nom}`,
        subtitle: `Échéance du ${formatDateFR(fee.date_echeance)}`,
        badge: "Trésorerie",
        variant: "error",
        view: "finance",
      });
    });

    if (kpiMetrics.todayPointagesCount === 0 && eleves.length > 0 && items.length < 5) {
      items.push({
        id: "appel-jour",
        title: "Appel du jour non enregistré",
        subtitle: "Saisir les présences des classes actives",
        badge: "Présences",
        variant: "info",
        view: "presences",
      });
    }

    return items.slice(0, 5);
  }, [incidentsActifs, kpiMetrics.overdueFees, kpiMetrics.todayPointagesCount, eleves]);

  // Recharts dataset (shown inside ExpandableSection)
  const chartModel = useMemo(() => {
    const monthsCount = dateRange === "30j" ? 4 : dateRange === "trimestre" ? 6 : 9;
    const now = new Date();
    const monthNames = [
      "Jan",
      "Fév",
      "Mar",
      "Avr",
      "Mai",
      "Juin",
      "Juil",
      "Aoû",
      "Sep",
      "Oct",
      "Nov",
      "Déc",
    ];

    const buckets = [];
    const mapByKey = {};

    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const row = {
        key,
        mois: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
        encaissements: 0,
        depenses: 0,
      };
      buckets.push(row);
      mapByKey[key] = row;
    }

    paiements.forEach((p) => {
      const key = extractMonthKey(p.date_paiement || p.date);
      const amount = toAmountCDF(p.montant_paye ?? p.montant ?? 0, p.devise || "CDF", tauxUSD);
      if (key && mapByKey[key]) {
        mapByKey[key].encaissements += amount;
      } else if (buckets.length > 0 && Number.isFinite(amount)) {
        buckets[buckets.length - 1].encaissements += amount;
      }
    });

    depenses.forEach((d) => {
      const key = extractMonthKey(d.date);
      const amount = toAmountCDF(d.montant ?? 0, d.devise || "CDF", tauxUSD);
      if (key && mapByKey[key]) {
        mapByKey[key].depenses += amount;
      } else if (buckets.length > 0 && Number.isFinite(amount)) {
        buckets[buckets.length - 1].depenses += amount;
      }
    });

    const hasAnyValue = buckets.some((b) => b.encaissements > 0 || b.depenses > 0);
    return { buckets, hasAnyValue };
  }, [paiements, depenses, dateRange, tauxUSD]);

  const handleRowKeyDown = (e, action) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        showBack={false}
        title="Tableau de bord"
        subtitle={`${data?.ecoleConfig?.nom || "Établissement scolaire"} · Année ${
          data?.ecoleConfig?.annee_courante || ""
        }`}
        action={
          <div className="flex items-center gap-3 flex-wrap">
            <Select
              aria-label="Période d'analyse"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              containerClassName="w-48"
              options={[
                { value: "30j", label: "30 derniers jours" },
                { value: "trimestre", label: "Trimestre en cours" },
                { value: "annee", label: "Année scolaire" },
              ]}
            />
            <Button
              variant="primary"
              size="md"
              icon={UserPlus}
              onClick={() => setCurrentView("eleves")}
            >
              Inscrire un élève
            </Button>
          </div>
        }
      />

      {/* Row 1: 4 Essential KPIs in 12-column equal-height grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Élèves inscrits"
            value={eleves.length}
            subvalue={`${eleves.filter((e) => e.sexe === "F").length} filles · ${
              eleves.filter((e) => e.sexe === "M").length
            } garçons`}
            icon={Users}
            onClick={() => setCurrentView("eleves")}
            emptyState={
              eleves.length === 0
                ? {
                    message: "Aucun élève inscrit pour l'instant.",
                    actionLabel: "Inscrire le premier élève",
                    onAction: () => setCurrentView("eleves"),
                  }
                : undefined
            }
          />
        </div>

        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Taux de présence du jour"
            value={kpiMetrics.todayRate !== null ? `${kpiMetrics.todayRate}%` : "—"}
            subvalue={
              kpiMetrics.todayRate !== null
                ? `${kpiMetrics.todayPointagesCount} pointage(s) enregistré(s) aujourd'hui`
                : undefined
            }
            icon={Fingerprint}
            onClick={() => setCurrentView("presences")}
            emptyState={
              kpiMetrics.todayRate === null
                ? {
                    message: "Aucun appel saisi aujourd'hui.",
                    actionLabel: "Faire l'appel du jour",
                    onAction: () => setCurrentView("presences"),
                  }
                : undefined
            }
          />
        </div>

        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Encaissements du mois"
            value={formatMoney(kpiMetrics.monthRevenueCDF, "CDF")}
            subvalue={
              kpiMetrics.monthCount > 0
                ? `${kpiMetrics.monthCount} paiement(s) confirmé(s) ce mois`
                : "Aucun encaissement enregistré ce mois"
            }
            icon={Wallet}
            sensitive
            sensitiveType="amount"
            maskKey="dash_month_revenue"
            onClick={() => setCurrentView("finance")}
          />
        </div>

        <div className="md:col-span-6 xl:col-span-3">
          <StatCard
            label="Impayés"
            value={formatMoney(kpiMetrics.totalUnpaidCDF, "CDF")}
            subvalue={
              kpiMetrics.overdueFees.length > 0
                ? `${kpiMetrics.overdueFees.length} échéance(s) dépassée(s)`
                : "Solde restant sur frais applicables"
            }
            icon={AlertTriangle}
            sensitive
            sensitiveType="amount"
            maskKey="dash_unpaid"
            onClick={() => setCurrentView("finance")}
          />
        </div>
      </div>

      {/* Row 2: À traiter (3 to 5 clickable items max) */}
      <Card>
        <CardHeader
          title="À traiter"
          subtitle="Dossiers prioritaires nécessitant une action de l'équipe"
          action={
            todoItems.length > 0 ? (
              <Badge variant="warning" icon={Clock}>
                {todoItems.length} priorité(s)
              </Badge>
            ) : (
              <Badge variant="success" icon={CheckCircle2}>
                À jour
              </Badge>
            )
          }
        />

        {todoItems.length > 0 ? (
          <div className="divide-y divide-[var(--border-hairline)]">
            {todoItems.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => setCurrentView(item.view)}
                onKeyDown={(e) => handleRowKeyDown(e, () => setCurrentView(item.view))}
                className="py-3 px-2 -mx-2 rounded-[6px] flex items-center justify-between gap-3 hover:bg-[var(--bg-hover)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                    {item.title}
                  </div>
                  <div className="text-[12px] text-[var(--text-muted)] tabular-nums truncate mt-0.5">
                    {item.subtitle}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge variant={item.variant}>{item.badge}</Badge>
                  <ArrowRight
                    className="w-[18px] h-[18px] text-[var(--text-muted)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[13px] text-[var(--text-muted)]">
              Aucun dossier en attente : la discipline et les échéances sont à jour.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <Button variant="secondary" size="sm" onClick={() => setCurrentView("finance")}>
                Voir la trésorerie
              </Button>
              <Button variant="tertiary" size="sm" onClick={() => setCurrentView("discipline")}>
                Voir la discipline
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Detail Toggle (everything else hidden behind click) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
        <p className="text-[13px] text-[var(--text-muted)]">
          Graphiques financiers, raccourcis d&apos;administration et activité récente
        </p>
        <Button
          variant="secondary"
          size="md"
          icon={showDetails ? ChevronUp : ChevronDown}
          onClick={() => setShowDetails((prev) => !prev)}
          aria-expanded={showDetails}
          className="self-start sm:self-auto shrink-0"
        >
          {showDetails ? "Masquer le détail" : "Voir le détail"}
        </Button>
      </div>

      <ExpandableSection isOpen={showDetails}>
        <div className="space-y-6 pt-1">
          {/* Secondary structure summary */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-4">
              <StatCard
                label="Classes actives"
                value={classes.length}
                subvalue="Organisation pédagogique en cours"
                icon={GraduationCap}
                onClick={() => setCurrentView("classes")}
              />
            </div>
            <div className="md:col-span-4">
              <StatCard
                label="Corps enseignant"
                value={enseignants.length}
                subvalue="Enseignants et titulaires enregistrés"
                icon={BookOpen}
                onClick={() => setCurrentView("enseignants")}
              />
            </div>
            <div className="md:col-span-4">
              <StatCard
                label="Encaissements cumulés"
                value={formatMoney(kpiMetrics.totalRevenueCDF, "CDF")}
                subvalue={`${paiements.length} quittance(s) au total`}
                icon={Wallet}
                sensitive
                sensitiveType="amount"
                maskKey="dash_total_revenue"
                onClick={() => setCurrentView("finance")}
              />
            </div>
          </div>

          {/* Quick Actions */}
          {isAdminOrStaff && (
            <Card>
              <CardHeader
                title="Actions rapides"
                subtitle="Raccourcis vers les opérations d'administration courantes"
              />
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                {quickActions.map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => setCurrentView(act.view)}
                      className="md:col-span-6 lg:col-span-4 xl:col-span-2 min-h-[44px] px-3 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-[6px] flex items-center gap-2.5 text-left hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                    >
                      <Icon
                        className="w-[18px] h-[18px] text-[var(--brand-text)] shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="text-[13px] font-medium text-[var(--text-primary)] leading-tight">
                        {act.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>
          )}

          {/* Recharts Financial Evolution + Recent Activity */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            <div className="md:col-span-12 lg:col-span-7">
              <Card className="h-full flex flex-col">
                <CardHeader
                  title="Évolution financière"
                  subtitle="Comparaison mensuelle des encaissements (ligne pleine) et dépenses (pointillés)"
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setCurrentView("finance")}
                    >
                      Voir la trésorerie
                    </Button>
                  }
                />
                {chartModel.hasAnyValue ? (
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={chartModel.buckets}
                        margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
                      >
                        <CartesianGrid
                          stroke={palette.chartGrid}
                          strokeDasharray="3 3"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="mois"
                          stroke={palette.chartGrid}
                          tick={{ fill: palette.chartTick, fontSize: 12 }}
                          tickLine={false}
                        />
                        <YAxis
                          stroke={palette.chartGrid}
                          tick={{ fill: palette.chartTick, fontSize: 12 }}
                          tickLine={false}
                          axisLine={false}
                          width={56}
                          tickFormatter={(val) =>
                            val >= 1000000
                              ? `${(val / 1000000).toFixed(1)}M`
                              : val >= 1000
                              ? `${Math.round(val / 1000)}k`
                              : `${val}`
                          }
                        />
                        <Tooltip
                          content={<DashboardChartTooltip palette={palette} />}
                          cursor={{ stroke: palette.borderStrong, strokeWidth: 1 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="encaissements"
                          name="Encaissements"
                          stroke={palette.chartPrimaryLine}
                          strokeWidth={2}
                          dot={{ r: 3, fill: palette.chartPrimaryLine }}
                          activeDot={{ r: 5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="depenses"
                          name="Dépenses"
                          stroke={palette.chartSecondaryLine}
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          dot={{ r: 3, fill: palette.chartSecondaryLine }}
                          activeDot={{ r: 5 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[220px] flex flex-col items-center justify-center text-center border border-dashed border-[var(--border-hairline)] rounded-[6px] bg-[var(--bg-subtle)] px-4">
                    <p className="text-[14px] font-medium text-[var(--text-primary)]">
                      Aucune transaction enregistrée sur cette période
                    </p>
                    <p className="text-[13px] text-[var(--text-muted)] mt-1">
                      Les courbes apparaîtront dès le premier encaissement ou la première dépense.
                    </p>
                  </div>
                )}
              </Card>
            </div>

            <div className="md:col-span-12 lg:col-span-5">
              <Card className="h-full flex flex-col">
                <CardHeader
                  title="Activité récente"
                  subtitle="Dernières inscriptions et quittances"
                  action={
                    <Button
                      variant="tertiary"
                      size="sm"
                      onClick={() => setCurrentView("eleves")}
                    >
                      Tout voir
                    </Button>
                  }
                />

                <div className="divide-y divide-[var(--border-hairline)]">
                  {recentEleves.length === 0 && recentPayments.length === 0 ? (
                    <p className="py-8 text-center text-[13px] text-[var(--text-muted)]">
                      Aucune activité récente enregistrée.
                    </p>
                  ) : (
                    <>
                      {recentEleves.slice(0, 3).map((eleve) => {
                        const classe = classes.find((c) => Number(c.id) === Number(eleve.classe_id));
                        return (
                          <div
                            key={`eleve-${eleve.id}`}
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              setSelectedEleveId(eleve.id);
                              setCurrentView("eleve-detail");
                            }}
                            onKeyDown={(e) =>
                              handleRowKeyDown(e, () => {
                                setSelectedEleveId(eleve.id);
                                setCurrentView("eleve-detail");
                              })
                            }
                            className="py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-hover)] px-2 -mx-2 rounded-[6px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-[12px] font-semibold flex items-center justify-center shrink-0">
                                {getInitials(eleve.prenom, eleve.nom)}
                              </div>
                              <div className="min-w-0">
                                <div className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                                  {eleve.nom} {eleve.prenom}
                                </div>
                                <div className="text-[12px] text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
                                  <span>{classe?.nom || "Classe non assignée"}</span>
                                  <span>·</span>
                                  <SensitiveValue
                                    value={eleve.matricule}
                                    type="matricule"
                                    storageKey={`dash_mat_${eleve.id}`}
                                    label={`le matricule de ${eleve.nom}`}
                                  />
                                </div>
                              </div>
                            </div>
                            <Badge variant="info">Élève</Badge>
                          </div>
                        );
                      })}

                      {recentPayments.slice(0, 3).map((pay) => {
                        const eleve = eleves.find((e) => Number(e.id) === Number(pay.eleve_id));
                        const amount = pay.montant_paye ?? pay.montant ?? 0;
                        return (
                          <div
                            key={`pay-${pay.id}`}
                            role="button"
                            tabIndex={0}
                            onClick={() => setCurrentView("finance")}
                            onKeyDown={(e) =>
                              handleRowKeyDown(e, () => setCurrentView("finance"))
                            }
                            className="py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-hover)] px-2 -mx-2 rounded-[6px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-full bg-[var(--status-success-bg)] border border-[var(--status-success-border)] text-[var(--status-success-text)] flex items-center justify-center shrink-0">
                                <Wallet className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                                  {eleve
                                    ? `${eleve.nom} ${eleve.prenom}`
                                    : pay.eleve_nom || "Paiement scolaire"}
                                </div>
                                <div className="text-[12px] text-[var(--text-muted)] tabular-nums truncate">
                                  {pay.frais_nom || pay.motif || "Frais scolaires"} ·{" "}
                                  {formatDateFR(pay.date_paiement || pay.date)}
                                </div>
                              </div>
                            </div>
                            <SensitiveValue
                              value={`+${formatMoney(amount, pay.devise || "CDF")}`}
                              type="amount"
                              storageKey={`dash_pay_${pay.id}`}
                              label="le montant du paiement"
                              className="text-[13px] font-semibold text-[var(--status-success-text)] shrink-0"
                            />
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </ExpandableSection>
    </div>
  );
}
