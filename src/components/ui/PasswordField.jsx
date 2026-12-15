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
    error: "bg-[#9CA3AF]",
    warning: "bg-[#1D4ED8]",
    success: "bg-[#059669]",
  };
  const strengthTextColors = {
    error: "text-[#4B5563]",
    warning: "text-[#1E40AF]",
    success: "text-[#065F46]",
  };

  return (
    <div className={containerClassName}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[12px] font-medium text-[#374151] mb-1.5 leading-[1.4]"
        >
          {label}
          {required && (
            <span className="text-[#DC2626] ml-1" aria-hidden="true">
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
          className={`w-full h-10 bg-white border rounded-[6px] pl-3 pr-10 text-[14px] text-[#111827] placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] disabled:bg-[#F9FAFB] disabled:text-[#6B7280] ${
            error
              ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
              : "border-[#E5E7EB] hover:border-[#D1D5DB]"
          } ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setRevealed((prev) => !prev)}
          aria-label={revealed ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-pressed={revealed}
          className="absolute right-2 w-7 h-7 rounded-[4px] flex items-center justify-center text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
        >
          {revealed ? (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {error && (
        <p id={feedbackId} className="mt-1.5 flex items-start gap-1.5 text-[12px] text-[#DC2626]" role="alert">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
      {!error && helperText && (
        <p id={feedbackId} className="mt-1.5 text-[12px] text-[#6B7280]">
          {helperText}
        </p>
      )}

      {showStrength && String(value).length > 0 && (
        <div className="mt-2 space-y-1.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[#6B7280]">Robustesse du mot de passe</span>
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
                    : "bg-[#E5E7EB]"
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
              evaluation.rules.minLength ? "text-[#065F46]" : "text-[#6B7280]"
            }`}
          >
            {evaluation.rules.minLength ? (
              <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="w-3 h-3 text-[#9CA3AF] shrink-0" aria-hidden="true" />
            )}
            <span>8 caractères minimum</span>
          </li>
          <li
            className={`flex items-center gap-1.5 ${
              evaluation.rules.hasUppercase ? "text-[#065F46]" : "text-[#6B7280]"
            }`}
          >
            {evaluation.rules.hasUppercase ? (
              <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="w-3 h-3 text-[#9CA3AF] shrink-0" aria-hidden="true" />
            )}
            <span>Une lettre majuscule</span>
          </li>
          <li
            className={`flex items-center gap-1.5 ${
              evaluation.rules.hasDigit ? "text-[#065F46]" : "text-[#6B7280]"
            }`}
          >
            {evaluation.rules.hasDigit ? (
              <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="w-3 h-3 text-[#9CA3AF] shrink-0" aria-hidden="true" />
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
      // Fallback for clipboard restrictions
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
        <span className="block text-[12px] font-medium text-[#374151] mb-1.5">
          {label}
        </span>
      )}
      <div className="flex items-center gap-2">
        <input
          type="text"
          readOnly
          value={value}
          aria-label={label}
          className="flex-1 h-10 bg-[#F9FAFB] border border-[#E5E7EB] rounded-[6px] px-3 font-mono text-[13px] text-[#111827] select-all focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
        />
        <button
          type="button"
          onClick={handleCopy}
          className="h-10 px-3 rounded-[6px] bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] text-[13px] font-medium text-[#111827] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-[#059669]" aria-hidden="true" />
              <span className="text-[#065F46]">Copié</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
              <span>Copier</span>
            </>
          )}
        </button>
      </div>
      {copied && (
        <p className="mt-1 text-[12px] text-[#065F46]">
          Copié dans le presse-papiers.
        </p>
      )}
      {!copied && helperText && (
        <p className="mt-1 text-[12px] text-[#6B7280]">{helperText}</p>
      )}
    </div>
  );
}
