import React from "react";

export function Sidebar({
  header,
  sections = [],
  activeId,
  onSelect,
  footer,
  className = "",
}) {
  return (
    <aside
      className={`w-[240px] bg-white border-r border-[#E5E7EB] flex flex-col h-full shrink-0 ${className}`}
    >
      {header && (
        <div className="h-16 px-4 border-b border-[#E5E7EB] flex items-center shrink-0">
          {header}
        </div>
      )}

      <nav
        aria-label="Navigation principale"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {sections.map((section) => {
          if (!section.items || section.items.length === 0) return null;
          return (
            <div key={section.label} className="space-y-1">
              <div className="px-2.5 pb-1 text-[12px] font-medium text-[#6B7280]">
                {section.label}
              </div>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    activeId === item.id ||
                    (item.matchIds && item.matchIds.includes(activeId));
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelect(item.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`w-full h-9 px-2.5 rounded-[6px] flex items-center justify-between gap-2 text-[14px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                        isActive
                          ? "bg-[#EFF6FF] text-[#1D4ED8]"
                          : "text-[#374151] hover:bg-[#F9FAFB] hover:text-[#111827]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {Icon && (
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? "text-[#1D4ED8]" : "text-[#6B7280]"
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {footer && (
        <div className="p-3 border-t border-[#E5E7EB] shrink-0">{footer}</div>
      )}
    </aside>
  );
}
