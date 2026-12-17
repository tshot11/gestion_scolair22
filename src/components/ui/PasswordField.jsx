import React, { useState, useId } from "react";
import { Eye, EyeOff, Check, Copy, AlertCircle, Circle } from "lucide-react";
import { evaluatePasswordStrength } from "../../utils/format";

export function PasswordField({
  label,
  value = "",
  onChange,
  placeholder = "Saisir le mot de passe",
  required = false,
  error,
  helperText,
  autoComplete = "current-password",
  showStrength = false,
  showRules = false,
  className = "",
  containerClassName = "",
  id,
  name,
  disabled = false,
  ...props
}) {
  const [revealed, setRevealed] = useState(false);
  const generatedId = useId();
  const inputId = id || generatedId;
  const feedbackId = `${inputId}-feedback`;

  const evaluation = evaluatePasswordStrength(value);
  const strengthBarColors = {
    error: "bg-[var(--text-faint)]",
    warning: "bg-[var(--brand-primary)]",
    success: "bg-[var(--status-success-icon)]",
  };
  const strengthTextColors = {
    error: "text-[var(--text-muted)]",
    warning: "text-[var(--brand-text)]",
    success: "text-[var(--status-success-text)]",
  };

  return (
    <div className={containerClassName}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5 leading-[1.4]"
        >
          {label}
          {required && (
            <span className="text-[var(--status-error-icon)] ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          id={inputId}
          name={name}
          type={revealed ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error || helperText ? feedbackId : undefined}
          className={`w-full h-10 bg-[var(--bg-input)] border rounded-[6px] pl-3 pr-10 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-ring)] focus:border-[var(--brand-primary)] disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-muted)] ${
            error
              ? "border-[var(--status-error-icon)] focus:border-[var(--status-error-icon)] focus:ring-[var(--status-error-bg)]"
              : "border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
          } ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setRevealed((prev) => !prev)}
          aria-label={revealed ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-pressed={revealed}
          className="absolute right-2 w-7 h-7 rounded-[4px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          {revealed ? (
            <EyeOff className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Eye className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {error && (
        <p id={feedbackId} className="mt-1.5 flex items-start gap-1.5 text-[12px] text-[var(--status-error-text)]" role="alert">
          <AlertCircle className="w-[18px] h-[18px] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
      {!error && helperText && (
        <p id={feedbackId} className="mt-1.5 text-[12px] text-[var(--text-muted)]">
          {helperText}
        </p>
      )}

      {showStrength && String(value).length > 0 && (
        <div className="mt-2 space-y-1.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[var(--text-muted)]">Robustesse du mot de passe</span>
            <span className={`font-medium ${strengthTextColors[evaluation.tone]}`}>
              {evaluation.level}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 h-1.5">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`rounded-full transition-colors ${
                  evaluation.passedCount >= step
                    ? strengthBarColors[evaluation.tone]
                    : "bg-[var(--border-hairline)]"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {showRules && (
        <ul className="mt-2 space-y-1 text-[12px]">
          <li
            className={`flex items-center gap-1.5 ${
              evaluation.rules.minLength ? "text-[var(--status-success-text)]" : "text-[var(--text-muted)]"
            }`}
          >
            {evaluation.rules.minLength ? (
              <Check className="w-[18px] h-[18px] text-[var(--status-success-icon)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Circle className="w-[18px] h-[18px] text-[var(--text-faint)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>8 caractères minimum</span>
          </li>
          <li
            className={`flex items-center gap-1.5 ${
              evaluation.rules.hasUppercase ? "text-[var(--status-success-text)]" : "text-[var(--text-muted)]"
            }`}
          >
            {evaluation.rules.hasUppercase ? (
              <Check className="w-[18px] h-[18px] text-[var(--status-success-icon)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Circle className="w-[18px] h-[18px] text-[var(--text-faint)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>Une lettre majuscule</span>
          </li>
          <li
            className={`flex items-center gap-1.5 ${
              evaluation.rules.hasDigit ? "text-[var(--status-success-text)]" : "text-[var(--text-muted)]"
            }`}
          >
            {evaluation.rules.hasDigit ? (
              <Check className="w-[18px] h-[18px] text-[var(--status-success-icon)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Circle className="w-[18px] h-[18px] text-[var(--text-faint)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>Un chiffre</span>
          </li>
        </ul>
      )}
    </div>
  );
}

export function CopyablePassword({
  label = "Mot de passe temporaire",
  value = "",
  helperText,
  className = "",
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = String(value);
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className={className}>
      {label && (
        <span className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
          {label}
        </span>
      )}
      <div className="flex items-center gap-2">
        <input
          type="text"
          readOnly
          value={value}
          aria-label={label}
          className="flex-1 h-10 bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-[6px] px-3 font-mono text-[13px] text-[var(--text-primary)] select-all focus:outline-none focus:ring-2 focus:ring-[var(--brand-ring)] focus:border-[var(--brand-primary)]"
        />
        <button
          type="button"
          onClick={handleCopy}
          className="h-10 px-3 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] text-[13px] font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          {copied ? (
            <>
              <Check className="w-[18px] h-[18px] text-[var(--status-success-icon)]" strokeWidth={1.75} aria-hidden="true" />
              <span className="text-[var(--status-success-text)]">Copié</span>
            </>
          ) : (
            <>
              <Copy className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
              <span>Copier</span>
            </>
          )}
        </button>
      </div>
      {copied && (
        <p className="mt-1 text-[12px] text-[var(--status-success-text)]">
          Copié dans le presse-papiers.
        </p>
      )}
      {!copied && helperText && (
        <p className="mt-1 text-[12px] text-[var(--text-muted)]">{helperText}</p>
      )}
    </div>
  );
}
