import React from "react";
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
          <div className="text-[12px] text-[#6B7280] font-medium">{breadcrumb}</div>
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
            <h1 className="text-[24px] font-semibold text-[#111827] leading-[1.2] tracking-[-0.01em] truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[14px] text-[#6B7280] mt-1 leading-[1.5]">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {action && (
        <div className="flex items-center gap-2.5 flex-wrap shrink-0">{action}</div>
      )}
    </div>
  );
}

export function Tabs({ tabs = [], activeTab, onChange, className = "" }) {
  return (
    <div
      className={`border-b border-[#E5E7EB] flex items-center gap-6 overflow-x-auto no-scrollbar ${className}`}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative py-3 text-[14px] font-medium inline-flex items-center gap-2 whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer focus-visible:outline-none focus-visible:text-[#1D4ED8] ${
              isActive
                ? "border-[#1D4ED8] text-[#1D4ED8]"
                : "border-transparent text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
            <span>{tab.label}</span>
            {tab.count !== undefined && tab.count !== null && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] font-medium tabular-nums ${
                  isActive
                    ? "bg-[#EFF6FF] text-[#1D4ED8]"
                    : "bg-[#F3F4F6] text-[#6B7280]"
                }`}
              >
                {tab.count}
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
      className={`bg-white border border-[#E5E7EB] rounded-[8px] px-6 py-12 text-center flex flex-col items-center justify-center ${className}`}
    >
      {Icon && (
        <div className="w-10 h-10 rounded-[8px] bg-[#F3F4F6] border border-[#E5E7EB] text-[#6B7280] flex items-center justify-center mb-3">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-[14px] font-semibold text-[#111827]">{title}</h3>
      {description && (
        <p className="text-[13px] text-[#6B7280] mt-1 max-w-md leading-[1.5]">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
