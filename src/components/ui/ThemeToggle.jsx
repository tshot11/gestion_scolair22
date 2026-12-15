import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export function ThemeToggle({ showLabel = false, size = "md", className = "" }) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? "Passer au thème clair" : "Passer au thème sombre (bleu nuit)";

  const sizeClass =
    size === "mobile"
      ? "h-11 px-3"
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
        <Sun className="w-4 h-4 text-[var(--brand-text)] shrink-0" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
      )}
      {showLabel && (
        <span className="whitespace-nowrap">{isDark ? "Clair" : "Sombre"}</span>
      )}
    </button>
  );
}
