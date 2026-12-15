import React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useApp } from "../../context/AppContext";

const TOAST_STYLES = {
  success: {
    container: "bg-white border-[#A7F3D0] text-[#111827]",
    iconWrap: "bg-[#ECFDF5] text-[#059669]",
    Icon: CheckCircle2,
  },
  info: {
    container: "bg-white border-[#BFDBFE] text-[#111827]",
    iconWrap: "bg-[#EFF6FF] text-[#1D4ED8]",
    Icon: Info,
  },
  error: {
    container: "bg-white border-[#FECACA] text-[#111827]",
    iconWrap: "bg-[#FEF2F2] text-[#DC2626]",
    Icon: AlertCircle,
  },
};

export function Toast() {
  const { notificationToast, dismissToast } = useApp();

  if (!notificationToast?.message) return null;

  const type = notificationToast.type || "success";
  const style = TOAST_STYLES[type] || TOAST_STYLES.success;
  const Icon = style.Icon;

  return (
    <div
      className="fixed top-4 right-4 z-[70] max-w-sm w-[calc(100%-2rem)] sm:w-auto no-print"
      role="status"
      aria-live={type === "error" ? "assertive" : "polite"}
    >
      <div
        className={`flex items-start gap-3 p-3.5 rounded-[8px] border shadow-lg ${style.container}`}
      >
        <div
          className={`w-7 h-7 rounded-[6px] flex items-center justify-center shrink-0 ${style.iconWrap}`}
        >
          <Icon className="w-4 h-4" aria-hidden="true" />
        </div>
        <p className="text-[13px] font-medium text-[#111827] leading-snug pt-0.5 flex-1">
          {notificationToast.message}
        </p>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Fermer la notification"
          className="w-7 h-7 rounded-[4px] flex items-center justify-center text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
