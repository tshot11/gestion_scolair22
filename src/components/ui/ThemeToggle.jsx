import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export function ThemeToggle({
  showLabel = false,
  responsiveLabel = false,
  size = "md",
  className = "",
}) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? "Passer au thème clair" : "Passer au thème sombre";

  const sizeClass =
    size === "mobile"
      ? "h-11 px-3"
      : responsiveLabel
      ? "h-9 w-9 sm:w-auto sm:px-3"
      : showLabel
      ? "h-9 px-3"
      : size === "sm"
      ? "h-8 w-8"
      : "h-9 w-9";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={label}
      aria-label={label}
      aria-pressed={isDark}
      className={`rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 text-[13px] font-medium transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${sizeClass} ${className}`}
    >
      {isDark ? (
        <Sun className="w-[18px] h-[18px] text-[var(--brand-text)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Moon className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
      )}
      {(showLabel || responsiveLabel) && (
        <span
          className={`${responsiveLabel ? "hidden sm:inline" : ""} whitespace-nowrap`}
        >
          {isDark ? "Clair" : "Sombre"}
        </span>
      )}
    </button>
  );
}
