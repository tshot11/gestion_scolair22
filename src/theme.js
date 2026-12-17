/**
 * Centralized Design System Theme for TSHOT (Gestion Scolaire RDC)
 * Palettes Light & Dark alignées sur /src/theme.css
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
    textMuted: "#4B5563",
    borderHairline: "#E5E7EB",
    borderStrong: "#D1D5DB",
    brandPrimary: "#0F766E",
    brandHover: "#0D5E58",
    brandText: "#0F766E",
    chartGrid: "#E5E7EB",
    chartTick: "#4B5563",
    chartPrimaryLine: "#0F766E",
    chartSecondaryLine: "#64748B",
    chartTooltipBg: "#111827",
    chartTooltipText: "#F9FAFB",
  },
  dark: {
    canvas: "#071123",
    surface: "#0E1B2E",
    surfaceElevated: "#14243D",
    subtle: "#112036",
    muted: "#162844",
    textPrimary: "#E2E8F0",
    textSecondary: "#B8C7DA",
    textMuted: "#94A6BE",
    borderHairline: "#1E324F",
    borderStrong: "#2C466B",
    brandPrimary: "#2DD4BF",
    brandHover: "#5EEAD4",
    brandText: "#2DD4BF",
    chartGrid: "#1E324F",
    chartTick: "#94A6BE",
    chartPrimaryLine: "#2DD4BF",
    chartSecondaryLine: "#94A6BE",
    chartTooltipBg: "#14243D",
    chartTooltipText: "#E2E8F0",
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
