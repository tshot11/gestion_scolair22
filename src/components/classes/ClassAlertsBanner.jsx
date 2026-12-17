import React from "react";
import { AlertTriangle, AlertCircle, Info, ChevronRight } from "lucide-react";
import { Card, Badge } from "../ui";

export function ClassAlertsBanner({ alerts = [], onSelectClass, onSelectRoom }) {
  if (!alerts || alerts.length === 0) return null;

  const dangerAlerts = alerts.filter((a) => a.type === "danger");
  const warningAlerts = alerts.filter((a) => a.type === "warning");
  const infoAlerts = alerts.filter((a) => a.type === "info");

  return (
    <Card className="p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)]">
          <AlertCircle className="w-[18px] h-[18px] text-[var(--status-warning-text)]" strokeWidth={1.75} aria-hidden="true" />
          <span>Alertes pédagogiques et capacités ({alerts.length})</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {dangerAlerts.length > 0 && (
            <Badge variant="error">{dangerAlerts.length} critique(s)</Badge>
          )}
          {warningAlerts.length > 0 && (
            <Badge variant="warning">{warningAlerts.length} attention</Badge>
          )}
          {infoAlerts.length > 0 && (
            <Badge variant="info">{infoAlerts.length} information(s)</Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
        {alerts.slice(0, 6).map((alert) => {
          const isDanger = alert.type === "danger";
          const isWarning = alert.type === "warning";

          return (
            <div
              key={alert.id}
              className={`md:col-span-6 lg:col-span-4 p-3 rounded-[6px] border flex items-start justify-between gap-2.5 ${
                isDanger
                  ? "bg-[var(--status-error-bg)] border-[var(--status-error-border)]"
                  : isWarning
                  ? "bg-[var(--status-warning-bg)] border-[var(--status-warning-border)]"
                  : "bg-[var(--status-info-bg)] border-[var(--status-info-border)]"
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  className={`mt-0.5 shrink-0 ${
                    isDanger
                      ? "text-[var(--status-error-text)]"
                      : isWarning
                      ? "text-[var(--status-warning-text)]"
                      : "text-[var(--status-info-text)]"
                  }`}
                >
                  {isDanger ? (
                    <AlertTriangle className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  ) : isWarning ? (
                    <AlertCircle className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Info className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <span className="text-[12px] font-medium text-[var(--text-muted)] block">
                    {alert.category}
                  </span>
                  <h5 className="text-[13px] font-semibold text-[var(--text-primary)] truncate mt-0.5">
                    {alert.title}
                  </h5>
                  <p className="text-[12px] text-[var(--text-secondary)] line-clamp-2 mt-0.5 leading-[1.4]">
                    {alert.message}
                  </p>
                </div>
              </div>

              {(alert.classId || alert.roomId) && (
                <button
                  type="button"
                  onClick={() => {
                    if (alert.classId && onSelectClass) onSelectClass(alert.classId);
                    if (alert.roomId && onSelectRoom) onSelectRoom(alert.roomId);
                  }}
                  aria-label="Voir les détails"
                  className="shrink-0 w-7 h-7 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] flex items-center justify-center transition-colors self-center cursor-pointer"
                >
                  <ChevronRight className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
