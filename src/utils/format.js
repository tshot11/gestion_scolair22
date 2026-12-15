/**
 * Shared formatting utilities for Gestion Scolaire RDC
 * Consistent dd/mm/yyyy dates, tabular currency formatting, initials, and password validation.
 */

export function formatDateFR(input) {
  if (!input) return "—";
  if (typeof input === "string") {
    // Already dd/mm/yyyy
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(input.trim())) {
      return input.trim();
    }
    // ISO YYYY-MM-DD
    const isoMatch = input.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    }
  }
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return String(input);
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export function formatMoney(amount, currency = "USD") {
  const num = Number(amount || 0);
  const formatted = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: currency === "CDF" ? 0 : 0,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(num) ? num : 0);
  return currency ? `${formatted} ${currency}` : formatted;
}

export function getInitials(firstName = "", lastName = "") {
  const fRaw = String(firstName || "").trim();
  const lRaw = String(lastName || "").trim();

  if (fRaw && lRaw) {
    return `${fRaw.charAt(0)}${lRaw.charAt(0)}`.toUpperCase();
  }

  const single = fRaw || lRaw;
  if (!single) return "—";

  const parts = single.split(/[\s-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return single.slice(0, 2).toUpperCase();
}

export function evaluatePasswordStrength(password = "") {
  const value = String(password || "");
  const rules = {
    minLength: value.length >= 8,
    hasUppercase: /[A-Z]/.test(value),
    hasDigit: /\d/.test(value),
  };
  const passedCount = Object.values(rules).filter(Boolean).length;
  let level = "Faible";
  let tone = "error";
  if (passedCount === 2) {
    level = "Moyen";
    tone = "warning";
  } else if (passedCount === 3) {
    level = "Fort";
    tone = "success";
  }
  return { rules, passedCount, level, tone };
}
