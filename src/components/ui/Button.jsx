import React from "react";
import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary:
    "bg-[#1D4ED8] text-white border border-transparent hover:bg-[#1E40AF] active:bg-[#1E3A8A] disabled:bg-[#1D4ED8]/50",
  secondary:
    "bg-white text-[#111827] border border-[#E5E7EB] hover:bg-[#F9FAFB] active:bg-[#F3F4F6] disabled:text-[#9CA3AF]",
  outline:
    "bg-white text-[#111827] border border-[#E5E7EB] hover:bg-[#F9FAFB] active:bg-[#F3F4F6] disabled:text-[#9CA3AF]",
  tertiary:
    "bg-transparent text-[#374151] border border-transparent hover:bg-[#F3F4F6] hover:text-[#111827] active:bg-[#E5E7EB]/60",
  ghost:
    "bg-transparent text-[#6B7280] border border-transparent hover:bg-[#F3F4F6] hover:text-[#111827] active:bg-[#E5E7EB]/60",
  destructive:
    "bg-[#DC2626] text-white border border-transparent hover:bg-[#B91C1C] active:bg-[#991B1B] disabled:bg-[#DC2626]/50",
  danger:
    "bg-[#DC2626] text-white border border-transparent hover:bg-[#B91C1C] active:bg-[#991B1B] disabled:bg-[#DC2626]/50",
  destructiveOutline:
    "bg-white text-[#DC2626] border border-[#FECACA] hover:bg-[#FEF2F2] active:bg-[#FEE2E2]",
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

  const resolvedTitle = isDisabled && disabledReason ? disabledReason : title || (iconOnly ? ariaLabel : undefined);

  return (
    <button
      type={type}
      disabled={isDisabled}
      title={resolvedTitle}
      aria-label={ariaLabel || (iconOnly && typeof children === "string" ? children : undefined)}
      aria-busy={effectiveLoading ? "true" : undefined}
      className={`inline-flex items-center justify-center rounded-[6px] font-medium transition-colors duration-150 select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
        isDisabled ? "opacity-55 cursor-not-allowed" : "cursor-pointer"
      } ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {effectiveLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : null}
      {!iconOnly && children !== undefined && children !== null && (
        <span className="truncate">{children}</span>
      )}
    </button>
  );
}
