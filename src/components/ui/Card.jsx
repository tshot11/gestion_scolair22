import React from "react";

export function Card({ children, className = "", noPadding = false, ...props }) {
  return (
    <div
      className={`bg-white border border-[#E5E7EB] rounded-[8px] ${
        noPadding ? "" : "p-5"
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={`flex items-start justify-between gap-4 mb-4 ${className}`}>
      <div className="min-w-0">
        {title && (
          <h3 className="text-[14px] font-semibold text-[#111827] leading-[1.2]">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="text-[12px] text-[#6B7280] mt-1 leading-[1.4]">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
    </div>
  );
}
