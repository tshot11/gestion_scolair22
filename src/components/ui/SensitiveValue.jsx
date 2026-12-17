import React, { useState, useEffect, useCallback } from "react";
import { Eye, EyeOff } from "lucide-react";

const SESSION_STORAGE_PREFIX = "tshot_reveal_";

function readSessionVisibility(storageKey) {
  if (!storageKey || typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(`${SESSION_STORAGE_PREFIX}${storageKey}`) === "1";
  } catch {
    return false;
  }
}

function writeSessionVisibility(storageKey, visible) {
  if (!storageKey || typeof window === "undefined") return;
  try {
    if (visible) {
      window.sessionStorage.setItem(`${SESSION_STORAGE_PREFIX}${storageKey}`, "1");
    } else {
      window.sessionStorage.removeItem(`${SESSION_STORAGE_PREFIX}${storageKey}`);
    }
  } catch {
    // Ignore storage quota / security errors
  }
}

export function formatMaskedValue(value, type = "text") {
  const str = String(value ?? "").trim();
  if (!str || str === "—") return "—";

  if (type === "amount") {
    return "••••••";
  }

  if (type === "phone") {
    if (str.length <= 4) return "••••";
    return `${str.slice(0, 4)} ••• ••${str.slice(-2)}`;
  }

  if (type === "email") {
    const atIndex = str.indexOf("@");
    if (atIndex <= 1) return "••••@••••";
    const domain = str.slice(atIndex);
    return `${str.slice(0, 2)}••••${domain}`;
  }

  if (type === "matricule") {
    if (str.length <= 3) return "•••";
    return `••••-${str.slice(-3)}`;
  }

  return "••••••••";
}

export function useSensitiveVisibility(storageKey, defaultVisible = false) {
  const [visible, setVisible] = useState(() =>
    storageKey ? readSessionVisibility(storageKey) : defaultVisible
  );

  useEffect(() => {
    if (!storageKey) return;
    setVisible(readSessionVisibility(storageKey));
  }, [storageKey]);

  const toggle = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      setVisible((prev) => {
        const next = !prev;
        if (storageKey) writeSessionVisibility(storageKey, next);
        return next;
      });
    },
    [storageKey]
  );

  return [visible, toggle, setVisible];
}

/**
 * Affiche une donnée sensible (montant, téléphone, e-mail, matricule)
 * masquée par défaut avec bouton œil mémorisé dans sessionStorage.
 * À l'impression (`print:`), la valeur complète reste toujours lisible.
 */
export function SensitiveValue({
  value,
  displayValue,
  type = "text",
  storageKey,
  label = "donnée sensible",
  className = "",
  buttonClassName = "",
  showAtPrint = true,
}) {
  const [visible, toggle] = useSensitiveVisibility(storageKey, false);

  const rawText = displayValue !== undefined ? displayValue : value;
  const isMissing =
    rawText === undefined ||
    rawText === null ||
    String(rawText).trim() === "" ||
    String(rawText).trim() === "—";

  if (isMissing) {
    return <span className={`tabular-nums ${className}`}>—</span>;
  }

  const maskedText = formatMaskedValue(rawText, type);

  return (
    <span className={`inline-flex items-center gap-1.5 min-w-0 ${className}`}>
      <span className={`tabular-nums ${showAtPrint ? "print:hidden" : ""}`}>
        {visible ? rawText : maskedText}
      </span>
      {showAtPrint && <span className="hidden print:inline tabular-nums">{rawText}</span>}
      <button
        type="button"
        onClick={toggle}
        aria-label={visible ? `Masquer ${label}` : `Afficher ${label}`}
        aria-pressed={visible}
        title={visible ? `Masquer ${label}` : `Afficher ${label}`}
        className={`no-print inline-flex items-center justify-center w-6 h-6 rounded-[6px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${buttonClassName}`}
      >
        {visible ? (
          <EyeOff className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Eye className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>
    </span>
  );
}
