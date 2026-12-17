import React from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { SensitiveValue } from "./SensitiveValue";

const BADGE_VARIANTS = {
  success:
    "bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-[var(--status-success-border)]",
  emerald:
    "bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-[var(--status-success-border)]",
  warning:
    "bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]",
  amber:
    "bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]",
  error:
    "bg-[var(--status-error-bg)] text-[var(--status-error-text)] border-[var(--status-error-border)]",
  rose:
    "bg-[var(--status-error-bg)] text-[var(--status-error-text)] border-[var(--status-error-border)]",
  info:
    "bg-[var(--brand-tint)] text-[var(--brand-text-strong)] border-[var(--brand-border)]",
  blue:
    "bg-[var(--status-info-bg)] text-[var(--status-info-text)] border-[var(--status-info-border)]",
  neutral:
    "bg-[var(--status-neutral-bg)] text-[var(--status-neutral-text)] border-[var(--status-neutral-border)]",
  slate:
    "bg-[var(--status-neutral-bg)] text-[var(--status-neutral-text)] border-[var(--status-neutral-border)]",
  purple:
    "bg-[var(--status-neutral-bg)] text-[var(--status-neutral-text)] border-[var(--status-neutral-border)]",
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
      {Icon && <Icon className="w-[14px] h-[14px] shrink-0" strokeWidth={1.75} aria-hidden="true" />}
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
  sensitive = false,
  sensitiveType = "amount",
  maskKey,
  emptyState,
  className = "",
}) {
  if (loading) {
    return (
      <div
        className={`h-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[8px] p-4 flex flex-col justify-between min-h-[120px] ${className}`}
      >
        <div className="h-3.5 w-28 bg-[var(--bg-muted)] rounded" />
        <div className="h-7 w-24 bg-[var(--bg-muted)] rounded mt-3" />
        <div className="h-3 w-36 bg-[var(--bg-muted)] rounded mt-2" />
      </div>
    );
  }

  const hasDelta = delta !== undefined && delta !== null && delta !== "";
  const numericDelta = typeof delta === "number" ? delta : parseFloat(String(delta));
  const isNeutralDelta = Number.isNaN(numericDelta) || numericDelta === 0;
  const isUp = deltaPositive !== undefined ? deltaPositive : numericDelta > 0;

  const deltaColor = isNeutralDelta
    ? "text-[var(--text-muted)]"
    : isUp
    ? "text-[var(--status-success-text)]"
    : "text-[var(--status-error-text)]";

  const Wrapper = motion.div;

  return (
    <Wrapper
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      className={`h-full w-full text-left bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[8px] p-4 flex flex-col justify-between min-h-[120px] transition-colors duration-150 ${
        onClick
          ? "hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          : ""
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-[var(--text-muted)] leading-snug truncate">
          {label}
        </span>
        {Icon && (
          <Icon
            className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
      </div>

      {emptyState ? (
        <div className="mt-3 space-y-2">
          <p className="text-[13px] text-[var(--text-secondary)] leading-snug">
            {emptyState.message}
          </p>
          {emptyState.actionLabel && emptyState.onAction && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                emptyState.onAction();
              }}
              className="text-[12px] font-medium text-[var(--brand-text)] hover:text-[var(--brand-text-strong)] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-[4px]"
            >
              {emptyState.actionLabel}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-2 flex items-baseline justify-between gap-2 flex-wrap">
            <span className="text-[24px] font-semibold text-[var(--text-primary)] leading-[1.2] tabular-nums">
              {sensitive ? (
                <SensitiveValue
                  value={value}
                  type={sensitiveType}
                  storageKey={maskKey}
                  label={label}
                />
              ) : (
                value
              )}
            </span>
            {hasDelta && (
              <span
                className={`inline-flex items-center gap-0.5 text-[12px] font-medium tabular-nums ${deltaColor}`}
              >
                {isNeutralDelta ? (
                  <Minus className="w-[14px] h-[14px]" strokeWidth={1.75} aria-hidden="true" />
                ) : isUp ? (
                  <ArrowUpRight className="w-[14px] h-[14px]" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="w-[14px] h-[14px]" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>
                  {typeof delta === "number" && delta > 0
                    ? `+${delta}%`
                    : typeof delta === "number"
                    ? `${delta}%`
                    : delta}
                </span>
              </span>
            )}
          </div>

          {(subvalue || deltaLabel) && (
            <p className="mt-2 text-[12px] text-[var(--text-muted)] truncate">
              {subvalue || deltaLabel}
            </p>
          )}
        </>
      )}
    </Wrapper>
  );
}
