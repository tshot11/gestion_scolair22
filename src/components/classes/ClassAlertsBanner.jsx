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
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111827]">
          <AlertCircle className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {alerts.slice(0, 6).map((alert) => {
          const isDanger = alert.type === "danger";
          const isWarning = alert.type === "warning";

          return (
            <div
              key={alert.id}
              className={`p-3 rounded-[6px] border flex items-start justify-between gap-2.5 ${
                isDanger
                  ? "bg-[#FEF2F2] border-[#FECACA]"
                  : isWarning
                  ? "bg-[#FFFBEB] border-[#FDE68A]"
                  : "bg-[#EFF6FF] border-[#BFDBFE]"
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  className={`mt-0.5 shrink-0 ${
                    isDanger
                      ? "text-[#DC2626]"
                      : isWarning
                      ? "text-[#D97706]"
                      : "text-[#1D4ED8]"
                  }`}
                >
                  {isDanger ? (
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  ) : isWarning ? (
                    <AlertCircle className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Info className="w-4 h-4" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-[#6B7280] block">
                    {alert.category}
                  </span>
                  <h5 className="text-[13px] font-semibold text-[#111827] truncate mt-0.5">
                    {alert.title}
                  </h5>
                  <p className="text-[12px] text-[#374151] line-clamp-2 mt-0.5 leading-[1.4]">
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
                  className="shrink-0 w-7 h-7 rounded-[6px] bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] text-[#374151] flex items-center justify-center transition-colors self-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
