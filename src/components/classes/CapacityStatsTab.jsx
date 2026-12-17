import React from "react";
import { useApp } from "../../context/AppContext";
import {
  Users,
  Building,
  CheckCircle2,
  ShieldAlert,
  Layers,
  ArrowUpRight,
  Percent,
  BookOpen,
} from "lucide-react";
import { StatCard, Card, CardHeader, Badge, Button } from "../ui";

export function CapacityStatsTab({ onSelectClass }) {
  const { data, getPedagogieAlerts, getClassStats } = useApp();

  const classes = data?.classes || [];
  const salles = data?.salles || [];
  const eleves = data?.eleves || [];
  const cycles = data?.cycles || [];
  const alerts = getPedagogieAlerts();

  const activeClasses = classes.filter((c) => c.statut === "active");
  const totalStudents = eleves.filter((e) => e.statut !== "inactif").length;
  const averageClassSize =
    activeClasses.length > 0 ? (totalStudents / activeClasses.length).toFixed(1) : "0";

  const totalSeats = salles.reduce((sum, s) => sum + Number(s.capacite_max || 40), 0);
  const globalFillRate =
    totalSeats > 0 ? Math.round((totalStudents / totalSeats) * 100) : 0;

  const operationalRooms = salles.filter(
    (s) => s.etat === "bon_etat" || s.etat === "a_surveiller"
  ).length;

  const overloadedClasses = activeClasses.filter((cls) => {
    const stats = getClassStats(cls.id);
    return stats && stats.alert_status === "surcharge";
  });

  const warningClasses = activeClasses.filter((cls) => {
    const stats = getClassStats(cls.id);
    return stats && stats.alert_status === "alerte";
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <StatCard
          className="md:col-span-4 xl:col-span-2"
          label="Classes actives"
          value={activeClasses.length}
          subvalue={`${classes.length} au total`}
          icon={BookOpen}
        />
        <StatCard
          className="md:col-span-4 xl:col-span-2"
          label="Salles physiques"
          value={salles.length}
          subvalue={`${operationalRooms} opérationnelle(s)`}
          icon={Building}
        />
        <StatCard
          className="md:col-span-4 xl:col-span-2"
          label="Élèves inscrits"
          value={totalStudents}
          subvalue="Effectif actif"
          icon={Users}
        />
        <StatCard
          className="md:col-span-4 xl:col-span-2"
          label="Moyenne / classe"
          value={averageClassSize}
          subvalue="élèves par classe"
          icon={Layers}
        />
        <StatCard
          className="md:col-span-4 xl:col-span-2"
          label="Remplissage global"
          value={`${globalFillRate}%`}
          subvalue={`sur ${totalSeats} places`}
          icon={Percent}
        />
        <StatCard
          className="md:col-span-4 xl:col-span-2"
          label="Alertes actives"
          value={alerts.length}
          subvalue={`${overloadedClasses.length} surcharge(s)`}
          icon={ShieldAlert}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        <Card className="md:col-span-6">
          <CardHeader
            title="Répartition des effectifs par cycle"
            subtitle="Distribution des élèves actifs et classes ouvertes."
          />

          <div className="space-y-3">
            {cycles.map((cycle) => {
              const cycleClasses = activeClasses.filter(
                (c) => Number(c.cycle_id) === cycle.id || c.cycle === cycle.nom
              );
              const cycleStudents = cycleClasses.reduce((sum, cls) => {
                return (
                  sum +
                  eleves.filter((e) => e.classe_id === cls.id && e.statut !== "inactif")
                    .length
                );
              }, 0);
              const percentOfTotal =
                totalStudents > 0 ? Math.round((cycleStudents / totalStudents) * 100) : 0;

              return (
                <div
                  key={cycle.id}
                  className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2"
                >
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-[var(--text-primary)]">{cycle.nom}</span>
                    <span className="text-[var(--text-muted)] tabular-nums">
                      {cycleClasses.length} classe(s) ·{" "}
                      <strong className="font-medium text-[var(--text-primary)]">
                        {cycleStudents} élèves
                      </strong>{" "}
                      ({percentOfTotal}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[var(--border-hairline)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[var(--brand-primary)] rounded-full transition-all"
                      style={{ width: `${percentOfTotal}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="md:col-span-6">
          <CardHeader
            title="Vigilance capacités et surcharges"
            subtitle="Classes ayant atteint le seuil d'alerte ou le plafond maximal."
          />

          {overloadedClasses.length === 0 && warningClasses.length === 0 ? (
            <div className="text-center py-8 rounded-[6px] bg-[var(--status-success-bg)] border border-[var(--status-success-border)] text-[var(--status-success-text)] space-y-1">
              <CheckCircle2 className="w-[28px] h-[28px] mx-auto" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-[13px] font-semibold">
                Toutes les classes respectent les plafonds réglementaires.
              </p>
              <p className="text-[12px]">Aucune surcharge d&apos;effectif détectée.</p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
              {overloadedClasses.map((cls) => {
                const stats = getClassStats(cls.id);
                return (
                  <div
                    key={cls.id}
                    className="p-3 rounded-[6px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                          {cls.nom}
                        </span>
                        <Badge variant="error">
                          Surcharge (+{stats.total_eleves - stats.capacite_max})
                        </Badge>
                      </div>
                      <p className="text-[12px] text-[var(--status-error-text)] mt-0.5 tabular-nums">
                        Effectif : {stats.total_eleves} / {stats.capacite_max} max (
                        {stats.taux_occupation}%)
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={ArrowUpRight}
                      onClick={() => onSelectClass(cls.id)}
                    >
                      Examiner
                    </Button>
                  </div>
                );
              })}

              {warningClasses.map((cls) => {
                const stats = getClassStats(cls.id);
                return (
                  <div
                    key={cls.id}
                    className="p-3 rounded-[6px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                          {cls.nom}
                        </span>
                        <Badge variant="warning">Vigilance ({stats.taux_occupation}%)</Badge>
                      </div>
                      <p className="text-[12px] text-[var(--status-warning-text)] mt-0.5 tabular-nums">
                        Effectif : {stats.total_eleves} / {stats.capacite_max} places
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={ArrowUpRight}
                      onClick={() => onSelectClass(cls.id)}
                    >
                      Examiner
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
