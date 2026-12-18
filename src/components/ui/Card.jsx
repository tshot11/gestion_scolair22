import React from "react";
import { motion } from "framer-motion";

export function Card({ children, className = "", noPadding = false, animate = true, ...props }) {
  const baseClass = `bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[8px] ${
    noPadding ? "" : "p-4 sm:p-6"
  } ${className}`;

  if (!animate) {
    return (
      <div className={baseClass} {...props}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      className={baseClass}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function CardHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={`flex flex-wrap sm:flex-nowrap items-start justify-between gap-3 sm:gap-4 mb-4 ${className}`}>
      <div className="min-w-0">
        {title && (
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)] leading-[1.2]">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="text-[12px] text-[var(--text-muted)] mt-1 leading-[1.4]">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
    </div>
  );
}
