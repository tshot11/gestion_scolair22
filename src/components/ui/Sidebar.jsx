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
      className={`w-[240px] bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] flex flex-col h-full shrink-0 ${className}`}
    >
      {header && (
        <div className="h-16 px-4 border-b border-[var(--border-hairline)] flex items-center shrink-0">
          {header}
        </div>
      )}

      <nav
        aria-label="Navigation principale"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-6"
      >
        {sections.map((section) => {
          if (!section.items || section.items.length === 0) return null;
          return (
            <div key={section.label} className="space-y-1">
              <div className="px-2.5 pb-1 text-[12px] font-medium text-[var(--text-muted)]">
                {section.label}
              </div>
              <div className="space-y-1">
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
                      className={`w-full h-9 px-2.5 rounded-[6px] flex items-center justify-between gap-2 text-[14px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                        isActive
                          ? "bg-[var(--brand-tint)] text-[var(--brand-text-strong)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {Icon && (
                          <Icon
                            className={`w-[18px] h-[18px] shrink-0 ${
                              isActive ? "text-[var(--brand-text)]" : "text-[var(--text-muted)]"
                            }`}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full text-[11px] font-medium bg-[var(--status-error-bg)] text-[var(--status-error-text)] border border-[var(--status-error-border)] tabular-nums">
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
        <div className="p-3 border-t border-[var(--border-hairline)] shrink-0">{footer}</div>
      )}
    </aside>
  );
}
