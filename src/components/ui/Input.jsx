import React, { useId } from "react";
import { AlertCircle, Search, X } from "lucide-react";

function FieldLabel({ htmlFor, label, required }) {
  if (!label) return null;
  return (
    <label
      htmlFor={htmlFor}
      className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5 leading-[1.4]"
    >
      {label}
      {required && (
        <span className="text-[var(--status-error-icon)] ml-1" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}

function FieldFeedback({ id, error, helperText }) {
  if (error) {
    return (
      <p
        id={id}
        className="mt-1.5 flex items-start gap-1.5 text-[12px] text-[var(--status-error-text)]"
        role="alert"
      >
        <AlertCircle className="w-[18px] h-[18px] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
        <span>{error}</span>
      </p>
    );
  }
  if (helperText) {
    return (
      <p id={id} className="mt-1.5 text-[12px] text-[var(--text-muted)] leading-[1.4]">
        {helperText}
      </p>
    );
  }
  return null;
}

export const Input = React.forwardRef(function Input(
  {
    label,
    error,
    helperText,
    required,
    icon: Icon,
    rightElement,
    className = "",
    containerClassName = "",
    id,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const feedbackId = `${inputId}-feedback`;

  return (
    <div className={containerClassName}>
      <FieldLabel htmlFor={inputId} label={label} required={required} />
      <div className="relative flex items-center">
        {Icon && (
          <Icon
            className="w-[18px] h-[18px] text-[var(--text-muted)] absolute left-3 pointer-events-none shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error || helperText ? feedbackId : undefined}
          className={`w-full h-10 bg-[var(--bg-input)] border rounded-[6px] text-[16px] sm:text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-ring)] focus:border-[var(--brand-primary)] disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-muted)] disabled:cursor-not-allowed ${
            error
              ? "border-[var(--status-error-icon)] focus:border-[var(--status-error-icon)] focus:ring-[var(--status-error-bg)]"
              : "border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
          } ${Icon ? "pl-10" : "px-3"} ${rightElement ? "pr-10" : Icon ? "pr-3" : ""} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2 flex items-center">{rightElement}</div>
        )}
      </div>
      <FieldFeedback id={feedbackId} error={error} helperText={helperText} />
    </div>
  );
});

export function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = "Rechercher...",
  label,
  className = "",
  containerClassName = "",
  ...props
}) {
  const hasValue = Boolean(value && String(value).length > 0);
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onChange) {
      onChange({ target: { value: "" } });
    }
  };

  return (
    <Input
      type="search"
      label={label}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      icon={Search}
      containerClassName={containerClassName}
      className={`[&::-webkit-search-cancel-button]:hidden ${className}`}
      rightElement={
        hasValue ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Effacer la recherche"
            className="w-6 h-6 rounded-[4px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null
      }
      {...props}
    />
  );
}

export const Select = React.forwardRef(function Select(
  {
    label,
    error,
    helperText,
    required,
    options = [],
    children,
    className = "",
    containerClassName = "",
    id,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const feedbackId = `${selectId}-feedback`;

  return (
    <div className={containerClassName}>
      <FieldLabel htmlFor={selectId} label={label} required={required} />
      <select
        ref={ref}
        id={selectId}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error || helperText ? feedbackId : undefined}
        className={`w-full h-10 bg-[var(--bg-input)] border rounded-[6px] px-3 text-[16px] sm:text-[14px] text-[var(--text-primary)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-ring)] focus:border-[var(--brand-primary)] disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-muted)] disabled:cursor-not-allowed ${
          error
            ? "border-[var(--status-error-icon)] focus:border-[var(--status-error-icon)] focus:ring-[var(--status-error-bg)]"
            : "border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
        } ${className}`}
        {...props}
      >
        {children
          ? children
          : options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
      </select>
      <FieldFeedback id={feedbackId} error={error} helperText={helperText} />
    </div>
  );
});

export const Textarea = React.forwardRef(function Textarea(
  {
    label,
    error,
    helperText,
    required,
    rows = 3,
    className = "",
    containerClassName = "",
    id,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const feedbackId = `${textareaId}-feedback`;

  return (
    <div className={containerClassName}>
      <FieldLabel htmlFor={textareaId} label={label} required={required} />
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error || helperText ? feedbackId : undefined}
        className={`w-full bg-[var(--bg-input)] border rounded-[6px] px-3 py-2.5 text-[16px] sm:text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-ring)] focus:border-[var(--brand-primary)] disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-muted)] ${
          error
            ? "border-[var(--status-error-icon)] focus:border-[var(--status-error-icon)] focus:ring-[var(--status-error-bg)]"
            : "border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
        } ${className}`}
        {...props}
      />
      <FieldFeedback id={feedbackId} error={error} helperText={helperText} />
    </div>
  );
});

export function RequiredFieldsNotice({ className = "" }) {
  return (
    <p className={`text-[12px] text-[var(--text-muted)] ${className}`}>
      Les champs marqués d&apos;un <span className="text-[var(--status-error-icon)] font-medium">*</span> sont obligatoires.
    </p>
  );
}
