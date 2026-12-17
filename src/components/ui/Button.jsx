import React from "react";
import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary:
    "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] border border-transparent hover:bg-[var(--brand-hover)] active:bg-[var(--brand-active)]",
  secondary:
    "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] active:bg-[var(--bg-muted)]",
  outline:
    "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] active:bg-[var(--bg-muted)]",
  tertiary:
    "bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] active:bg-[var(--bg-muted)]",
  ghost:
    "bg-transparent text-[var(--text-muted)] border border-transparent hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] active:bg-[var(--bg-muted)]",
  destructive:
    "bg-[var(--status-error-solid)] text-white border border-transparent hover:bg-[var(--status-error-hover)] active:bg-[var(--status-error-active)]",
  danger:
    "bg-[var(--status-error-solid)] text-white border border-transparent hover:bg-[var(--status-error-hover)] active:bg-[var(--status-error-active)]",
  destructiveOutline:
    "bg-[var(--bg-surface)] text-[var(--status-error-text)] border border-[var(--status-error-border)] hover:bg-[var(--status-error-bg)]",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-[13px] gap-1.5",
  md: "h-10 px-4 text-[14px] gap-2",
  lg: "h-11 px-4 text-[14px] gap-2",
};

const ICON_ONLY_SIZE_CLASSES = {
  sm: "h-8 w-8 p-0",
  md: "h-10 w-10 p-0",
  lg: "h-11 w-11 p-0",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  isLoading = false,
  loading = false,
  disabled = false,
  disabledReason,
  icon: Icon,
  iconOnly = false,
  fullWidth = false,
  title,
  "aria-label": ariaLabel,
  type = "button",
  ...props
}) {
  const effectiveLoading = Boolean(isLoading || loading);
  const isDisabled = disabled || effectiveLoading;
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = iconOnly
    ? ICON_ONLY_SIZE_CLASSES[size] || ICON_ONLY_SIZE_CLASSES.md
    : SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const resolvedTitle =
    isDisabled && disabledReason
      ? disabledReason
      : title || (iconOnly ? ariaLabel : undefined);

  return (
    <button
      type={type}
      disabled={isDisabled}
      title={resolvedTitle}
      aria-label={ariaLabel || (iconOnly && typeof children === "string" ? children : undefined)}
      aria-busy={effectiveLoading ? "true" : undefined}
      className={`inline-flex items-center justify-center rounded-[6px] font-medium transition-colors duration-150 select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)] ${
        fullWidth ? "w-full" : ""
      } ${isDisabled ? "opacity-55 cursor-not-allowed" : "cursor-pointer"} ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {effectiveLoading ? (
        <Loader2 className="w-[18px] h-[18px] animate-spin shrink-0" strokeWidth={1.75} aria-hidden="true" />
      ) : Icon ? (
        <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
      ) : null}
      {!iconOnly && children !== undefined && children !== null && (
        <span className="truncate">{children}</span>
      )}
    </button>
  );
}
