import React, { useMemo, useState } from "react";
import {
  Users,
  GraduationCap,
  Fingerprint,
  AlertTriangle,
  Wallet,
  UserPlus,
  BookOpen,
  Receipt,
  Shield,
  Settings,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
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
} from "../ui";
import { formatDateFR, formatMoney, getInitials } from "../../utils/format";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

export function DashboardView() {
  const { setCurrentView, setSelectedEleveId, data, stats, currentUser } = useApp();
  const { resolvedTheme } = useTheme();
  const palette = THEME_PALETTES[resolvedTheme] || THEME_PALETTES.light;
  const [dateRange, setDateRange] = useState("trimestre");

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
  const paiements = data?.paiements || [];
  const depenses = data?.depenses || [];
  const incidentsActifs = (data?.incidents || []).filter((i) => !i.date_cloture);

  const recentEleves = eleves.slice(-5).reverse();
  const recentPayments = paiements.slice(-5).reverse();

  // Compute chart series dynamically from actual paiements and depenses grouped by month
  const chartModel = useMemo(() => {
    const monthsCount = dateRange === "30j" ? 4 : dateRange === "trimestre" ? 6 : 9;
    const now = new Date();
    const labels = [];
    const monthKeys = [];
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

    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(`${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`);
      monthKeys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    }

    const encaissementsMap = {};
    const depensesMap = {};
    monthKeys.forEach((k) => {
      encaissementsMap[k] = 0;
      depensesMap[k] = 0;
    });

    const extractMonthKey = (rawDate) => {
      if (!rawDate) return null;
      const str = String(rawDate).trim();
      const iso = str.match(/^(\d{4})-(\d{2})/);
      if (iso) return `${iso[1]}-${iso[2]}`;
      const fr = str.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
      if (fr) return `${fr[3]}-${fr[2]}`;
      return null;
    };

    paiements.forEach((p) => {
      const key = extractMonthKey(p.date_paiement || p.date);
      const amount = Number(p.montant_paye ?? p.montant ?? 0);
      if (key && encaissementsMap[key] !== undefined) {
        encaissementsMap[key] += amount;
      } else if (monthKeys.length > 0 && Number.isFinite(amount)) {
        // Place recent undated payments in the latest bucket
        encaissementsMap[monthKeys[monthKeys.length - 1]] += amount;
      }
    });

    depenses.forEach((d) => {
      const key = extractMonthKey(d.date);
      const amount = Number(d.montant ?? 0);
      if (key && depensesMap[key] !== undefined) {
        depensesMap[key] += amount;
      } else if (monthKeys.length > 0 && Number.isFinite(amount)) {
        depensesMap[monthKeys[monthKeys.length - 1]] += amount;
      }
    });

    const hasAnyValue =
      monthKeys.some((k) => encaissementsMap[k] > 0 || depensesMap[k] > 0);

    return {
      hasAnyValue,
      labels,
      datasets: [
        {
          label: "Encaissements",
          data: monthKeys.map((k) => encaissementsMap[k]),
          borderColor: palette.chartPrimaryLine,
          backgroundColor: palette.chartPrimaryLine,
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          tension: 0.25,
          fill: false,
        },
        {
          label: "Dépenses",
          data: monthKeys.map((k) => depensesMap[k]),
          borderColor: palette.chartSecondaryLine,
          backgroundColor: palette.chartSecondaryLine,
          borderWidth: 2,
          borderDash: [4, 4],
          pointRadius: 3,
          pointHoverRadius: 5,
          tension: 0.25,
          fill: false,
        },
      ],
    };
  }, [paiements, depenses, dateRange, palette]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          color: palette.chartTick,
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          font: { family: "Inter, sans-serif", size: 12, weight: "500" },
        },
      },
      tooltip: {
        backgroundColor: palette.chartTooltipBg,
        titleColor: palette.chartTooltipText,
        bodyColor: palette.chartTooltipText,
        titleFont: { family: "Inter, sans-serif", size: 12, weight: "600" },
        bodyFont: { family: "Inter, sans-serif", size: 12 },
        padding: 10,
        cornerRadius: 6,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: palette.chartGrid },
        ticks: {
          color: palette.chartTick,
          font: { family: "Inter, sans-serif", size: 12 },
        },
      },
      y: {
        beginAtZero: true,
        grid: { color: palette.chartGrid },
        border: { display: false },
        ticks: {
          color: palette.chartTick,
          font: { family: "Inter, sans-serif", size: 12 },
        },
      },
    },
  };

  const totalEncaisse = paiements.reduce(
    (sum, p) => sum + Number(p.montant_paye ?? p.montant ?? 0),
    0
  );

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      <PageHeader
        showBack={false}
        title="Tableau de bord"
        subtitle={`${data?.ecoleConfig?.nom || "Établissement scolaire"} · Année ${data?.ecoleConfig?.annee_courante || ""}`}
        action={
          <div className="flex items-center gap-2.5 flex-wrap">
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

      {/* Row 1: 4 Equal-Height KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Élèves inscrits"
          value={eleves.length}
          subvalue={`${eleves.filter((e) => e.sexe === "F").length} filles · ${eleves.filter((e) => e.sexe === "M").length} garçons`}
          icon={Users}
          onClick={() => setCurrentView("eleves")}
        />
        <StatCard
          label="Classes actives"
          value={classes.length}
          subvalue={`${(data?.enseignants || []).length} enseignants enregistrés`}
          icon={GraduationCap}
          onClick={() => setCurrentView("classes")}
        />
        <StatCard
          label="Taux de présence"
          value={`${stats?.presenceRate ?? 0}%`}
          subvalue="Assiduité sur les pointages enregistrés"
          icon={Fingerprint}
          onClick={() => setCurrentView("presences")}
        />
        <StatCard
          label="Encaissements cumulés"
          value={formatMoney(totalEncaisse, "CDF")}
          subvalue={`${paiements.length} quittance(s) enregistrée(s)`}
          icon={Wallet}
          onClick={() => setCurrentView("finance")}
        />
      </div>

      {/* Actions rapides (Admin / Direction) */}
      {isAdminOrStaff && (
        <Card>
          <CardHeader
            title="Actions rapides"
            subtitle="Raccourcis vers les opérations d'administration courantes"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5">
            {quickActions.map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => setCurrentView(act.view)}
                  className="group min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-[6px] flex items-center gap-2.5 text-left hover:bg-[#F9FAFB] hover:border-[#D1D5DB] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1"
                >
                  <Icon
                    className="w-5 h-5 text-[#4B5563] group-hover:text-[#1D4ED8] shrink-0 transition-colors"
                    aria-hidden="true"
                  />
                  <span className="text-[13px] font-medium text-[#111827] leading-tight">
                    {act.label}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Row 2: 1 Main Chart */}
      <Card>
        <CardHeader
          title="Évolution financière"
          subtitle="Comparaison des encaissements et des dépenses sur la période sélectionnée"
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
          <div className="h-[280px] w-full">
            <Line data={chartModel} options={chartOptions} />
          </div>
        ) : (
          <div className="h-[220px] flex flex-col items-center justify-center text-center border border-dashed border-[#E5E7EB] rounded-[6px] bg-[#F9FAFB] px-4">
            <p className="text-[14px] font-medium text-[#111827]">
              Aucune transaction enregistrée sur cette période
            </p>
            <p className="text-[13px] text-[#6B7280] mt-1">
              Les courbes d&apos;encaissements et de dépenses apparaîtront dès la première opération.
            </p>
          </div>
        )}
      </Card>

      {/* Row 3: 2 Columns (Recent Activity + Items Requiring Action) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Column 1: Activité récente */}
        <Card>
          <CardHeader
            title="Activité récente"
            subtitle="Dernières inscriptions et encaissements enregistrés"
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

          <div className="divide-y divide-[#E5E7EB]">
            {recentEleves.length === 0 && recentPayments.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-[#6B7280]">
                Aucune activité récente enregistrée.
              </p>
            ) : (
              <>
                {recentEleves.slice(0, 3).map((eleve) => {
                  const classe = classes.find((c) => c.id === eleve.classe_id);
                  return (
                    <button
                      key={`eleve-${eleve.id}`}
                      type="button"
                      onClick={() => {
                        setSelectedEleveId(eleve.id);
                        setCurrentView("eleve-detail");
                      }}
                      className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F9FAFB] px-2 -mx-2 rounded-[6px] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#374151] text-[12px] font-semibold flex items-center justify-center shrink-0">
                          {getInitials(eleve.prenom, eleve.nom)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[14px] font-medium text-[#111827] truncate">
                            {eleve.nom} {eleve.prenom}
                          </div>
                          <div className="text-[12px] text-[#6B7280] tabular-nums truncate">
                            Inscription · {classe?.nom || "Classe non assignée"} ·{" "}
                            {eleve.matricule}
                          </div>
                        </div>
                      </div>
                      <Badge variant="info">Élève</Badge>
                    </button>
                  );
                })}

                {recentPayments.slice(0, 3).map((pay) => {
                  const eleve = eleves.find((e) => e.id === pay.eleve_id);
                  const amount = pay.montant_paye ?? pay.montant ?? 0;
                  return (
                    <button
                      key={`pay-${pay.id}`}
                      type="button"
                      onClick={() => setCurrentView("finance")}
                      className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F9FAFB] px-2 -mx-2 rounded-[6px] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] flex items-center justify-center shrink-0">
                          <Wallet className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[14px] font-medium text-[#111827] truncate">
                            {eleve ? `${eleve.nom} ${eleve.prenom}` : pay.eleve_nom || "Paiement scolaire"}
                          </div>
                          <div className="text-[12px] text-[#6B7280] tabular-nums truncate">
                            {pay.frais_nom || pay.motif || "Frais scolaires"} ·{" "}
                            {formatDateFR(pay.date_paiement || pay.date)}
                          </div>
                        </div>
                      </div>
                      <span className="text-[13px] font-semibold text-[#065F46] tabular-nums shrink-0">
                        +{formatMoney(amount, pay.devise || "CDF")}
                      </span>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </Card>

        {/* Column 2: Éléments à traiter */}
        <Card>
          <CardHeader
            title="Éléments à traiter"
            subtitle="Dossiers nécessitant un suivi de la direction"
            action={
              incidentsActifs.length > 0 ? (
                <Badge variant="warning" icon={AlertTriangle}>
                  {incidentsActifs.length} ouvert(s)
                </Badge>
              ) : (
                <Badge variant="success">À jour</Badge>
              )
            }
          />

          <div className="space-y-3">
            {incidentsActifs.length > 0 ? (
              <div className="divide-y divide-[#E5E7EB]">
                {incidentsActifs.slice(0, 4).map((inc) => {
                  const eleve = eleves.find((e) => e.id === inc.eleve_id);
                  return (
                    <div
                      key={inc.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-[14px] font-medium text-[#111827] truncate">
                          {inc.type || inc.motif || "Incident disciplinaire"}
                        </div>
                        <div className="text-[12px] text-[#6B7280] tabular-nums truncate">
                          {eleve ? `${eleve.nom} ${eleve.prenom}` : "Élève"} ·{" "}
                          {formatDateFR(inc.date_incident || inc.date)}
                        </div>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setCurrentView("discipline")}
                      >
                        Traiter
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-[6px] bg-[#F9FAFB] border border-[#E5E7EB] text-[13px] text-[#6B7280]">
                Aucun dossier disciplinaire ouvert pour le moment.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
