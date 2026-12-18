import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Button } from "./Button";

export { Modal, ConfirmDeleteModal } from "./Modal";

export function PageHeader({
  title,
  subtitle,
  action,
  showBack = true,
  backLabel = "Retour",
  onBack,
  breadcrumb,
  className = "",
}) {
  const { canGoBack, goBack } = useApp();
  const shouldShowBack = showBack && (onBack || canGoBack);

  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}>
      <div className="min-w-0 space-y-1">
        {breadcrumb && (
          <div className="text-[12px] text-[var(--text-muted)] font-medium">{breadcrumb}</div>
        )}
        <div className="flex items-center gap-3 min-w-0">
          {shouldShowBack && (
            <Button
              variant="secondary"
              size="sm"
              icon={ArrowLeft}
              onClick={onBack || goBack}
              aria-label={backLabel}
              className="shrink-0"
            >
              <span className="hidden sm:inline">{backLabel}</span>
            </Button>
          )}
          <div className="min-w-0">
            <h1 className="text-[20px] sm:text-[24px] font-semibold text-[var(--text-primary)] leading-[1.2] tracking-[-0.01em] break-words">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[13px] sm:text-[14px] text-[var(--text-muted)] mt-1 leading-[1.5]">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {action && (
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto sm:shrink-0">{action}</div>
      )}
    </div>
  );
}

export function Tabs({ tabs = [], activeTab, onChange, className = "" }) {
  return (
    <div
      className={`border-b border-[var(--border-hairline)] flex items-center gap-6 overflow-x-auto no-scrollbar ${className}`}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        const badgeCount = tab.count !== undefined && tab.count !== null ? tab.count : tab.badge;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative py-3 text-[14px] font-medium inline-flex items-center gap-2 whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer focus-visible:outline-none focus-visible:text-[var(--brand-text)] ${
              isActive
                ? "border-[var(--brand-primary)] text-[var(--brand-text)]"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {Icon && <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />}
            <span>{tab.label}</span>
            {badgeCount !== undefined && badgeCount !== null && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] font-medium tabular-nums ${
                  isActive
                    ? "bg-[var(--brand-tint)] text-[var(--brand-text-strong)]"
                    : "bg-[var(--bg-muted)] text-[var(--text-muted)]"
                }`}
              >
                {badgeCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[8px] px-6 py-12 text-center flex flex-col items-center justify-center ${className}`}
    >
      {Icon && (
        <div className="w-11 h-11 rounded-[8px] bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-muted)] flex items-center justify-center mb-3">
          <Icon className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
        </div>
      )}
      <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">{title}</h3>
      {description && (
        <p className="text-[13px] text-[var(--text-muted)] mt-1 max-w-md leading-[1.5]">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ExpandableSection({ isOpen, children, className = "" }) {
  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={`overflow-hidden ${className}`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
