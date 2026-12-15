import React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

const BADGE_VARIANTS = {
  success: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]",
  emerald: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]",
  warning: "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]",
  amber: "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]",
  error: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]",
  rose: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]",
  info: "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]",
  blue: "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]",
  neutral: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]",
  slate: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]",
  purple: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]",
};

export function Badge({
  children,
  variant = "neutral",
  icon: Icon,
  className = "",
}) {
  const variantClasses = BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1 h-[22px] px-2 rounded-full border text-[12px] font-medium leading-none whitespace-nowrap ${variantClasses} ${className}`}
    >
      {Icon && <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}

export function StatCard({
  label,
  value,
  subvalue,
  delta,
  deltaLabel,
  deltaPositive,
  icon: Icon,
  onClick,
  loading = false,
  className = "",
}) {
  if (loading) {
    return (
      <div
        className={`bg-white border border-[#E5E7EB] rounded-[8px] p-4 flex flex-col justify-between min-h-[112px] ${className}`}
      >
        <div className="h-3.5 w-28 bg-[#F3F4F6] rounded animate-pulse" />
        <div className="h-7 w-24 bg-[#F3F4F6] rounded animate-pulse mt-3" />
        <div className="h-3 w-36 bg-[#F3F4F6] rounded animate-pulse mt-2" />
      </div>
    );
  }

  const hasDelta = delta !== undefined && delta !== null && delta !== "";
  const numericDelta = typeof delta === "number" ? delta : parseFloat(String(delta));
  const isNeutralDelta = Number.isNaN(numericDelta) || numericDelta === 0;
  const isUp = deltaPositive !== undefined ? deltaPositive : numericDelta > 0;

  const deltaColor = isNeutralDelta
    ? "text-[#6B7280]"
    : isUp
    ? "text-[#065F46]"
    : "text-[#991B1B]";

  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`w-full text-left bg-white border border-[#E5E7EB] rounded-[8px] p-4 flex flex-col justify-between min-h-[112px] transition-colors ${
        onClick
          ? "hover:border-[#D1D5DB] hover:bg-[#F9FAFB] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          : ""
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-[#6B7280] leading-snug truncate">
          {label}
        </span>
        {Icon && <Icon className="w-4 h-4 text-[#6B7280] shrink-0" aria-hidden="true" />}
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2 flex-wrap">
        <span className="text-[24px] font-semibold text-[#111827] leading-[1.2] tabular-nums">
          {value}
        </span>
        {hasDelta && (
          <span className={`inline-flex items-center gap-0.5 text-[12px] font-medium tabular-nums ${deltaColor}`}>
            {isNeutralDelta ? (
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            ) : isUp ? (
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {typeof delta === "number" && delta > 0 ? `+${delta}%` : typeof delta === "number" ? `${delta}%` : delta}
            </span>
          </span>
        )}
      </div>

      {(subvalue || deltaLabel) && (
        <p className="mt-1.5 text-[12px] text-[#6B7280] truncate">
          {subvalue || deltaLabel}
        </p>
      )}
    </Tag>
  );
}
