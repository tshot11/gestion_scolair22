/**
 * Centralized Design System Theme for Gestion Scolaire RDC
 * Palettes Light & Dark (Bleu nuit profond) alignées sur /src/theme.css
 */
export const THEME_PALETTES = {
  light: {
    canvas: "#F6F7F9",
    surface: "#FFFFFF",
    surfaceElevated: "#FFFFFF",
    subtle: "#F9FAFB",
    muted: "#F3F4F6",
    textPrimary: "#111827",
    textSecondary: "#374151",
    textMuted: "#6B7280",
    borderHairline: "#E5E7EB",
    borderStrong: "#D1D5DB",
    brandPrimary: "#1D4ED8",
    brandHover: "#1E40AF",
    brandText: "#1D4ED8",
    chartGrid: "#E5E7EB",
    chartTick: "#6B7280",
    chartPrimaryLine: "#1D4ED8",
    chartSecondaryLine: "#9CA3AF",
    chartTooltipBg: "#111827",
    chartTooltipText: "#F9FAFB",
  },
  dark: {
    canvas: "#071123",
    surface: "#0E1C36",
    surfaceElevated: "#132444",
    subtle: "#11213E",
    muted: "#172A4D",
    textPrimary: "#DCE5F2",
    textSecondary: "#B4C3DA",
    textMuted: "#889CB9",
    borderHairline: "#1E345C",
    borderStrong: "#2B4778",
    brandPrimary: "#2563EB",
    brandHover: "#1D4ED8",
    brandText: "#93C5FD",
    chartGrid: "#1E345C",
    chartTick: "#889CB9",
    chartPrimaryLine: "#60A5FA",
    chartSecondaryLine: "#64748B",
    chartTooltipBg: "#132444",
    chartTooltipText: "#DCE5F2",
  },
};

export const THEME = {
  colors: {
    canvas: "var(--bg-canvas)",
    surface: "var(--bg-surface)",
    subtle: "var(--bg-subtle)",
    muted: "var(--bg-muted)",
    textPrimary: "var(--text-primary)",
    textSecondary: "var(--text-muted)",
    textTertiary: "var(--text-faint)",
    borderHairline: "var(--border-hairline)",
    borderStrong: "var(--border-strong)",

    brand: {
      primary: "var(--brand-primary)",
      hover: "var(--brand-hover)",
      active: "var(--brand-active)",
      tint: "var(--brand-tint)",
      border: "var(--brand-border)",
      text: "var(--brand-text)",
    },
  },
  palettes: THEME_PALETTES,
  radii: {
    control: "6px",
    card: "8px",
    table: "0px",
  },
};

export default THEME;
