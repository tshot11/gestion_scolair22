import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, AlertTriangle } from "lucide-react";
import { Button } from "./Button";

const MODAL_WIDTHS = {
  sm: "max-w-[480px]",
  md: "max-w-[560px]",
  lg: "max-w-[640px]",
  xl: "max-w-[760px]",
};

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
  maxWidth,
}) {
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;
    const dialog = dialogRef.current;

    const getFocusable = () => {
      if (!dialog) return [];
      return Array.from(
        dialog.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const focusTimer = setTimeout(() => {
      if (!dialog) return;
      // Ne pas voler le focus si l'utilisateur est déjà dans un champ du modal
      if (dialog.contains(document.activeElement) && document.activeElement !== dialog) {
        return;
      }
      const firstInput = dialog.querySelector(
        'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])'
      );
      const focusable = getFocusable();
      if (firstInput) {
        firstInput.focus();
      } else if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        dialog.focus();
      }
    }, 10);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }
      if (e.key === "Tab") {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialog?.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !dialog?.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  const widthClass = maxWidth || MODAL_WIDTHS[size] || MODAL_WIDTHS.md;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[var(--overlay-backdrop)] overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onCloseRef.current?.();
          }}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={`w-full ${widthClass} bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] rounded-[8px] shadow-lg overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[90vh] focus:outline-none`}
          >
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[var(--border-hairline)] flex items-start justify-between gap-3 sm:gap-4 shrink-0">
              <div className="min-w-0">
                <h2
                  id="modal-title"
                  className="text-[16px] sm:text-[18px] font-semibold text-[var(--text-primary)] leading-[1.2]"
                >
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-[13px] text-[var(--text-muted)] mt-1">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onCloseRef.current?.()}
                aria-label="Fermer la fenêtre"
                className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <X className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1">{children}</div>

            {footer && (
              <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] flex flex-wrap items-center justify-end sm:justify-between gap-2.5 sm:gap-3 shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirmer la suppression",
  objectName,
  description,
  confirmLabel = "Supprimer",
  isLoading = false,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Annuler
          </Button>
          <Button variant="destructive" onClick={onConfirm} isLoading={isLoading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-[6px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-[var(--status-error-icon)] flex items-center justify-center shrink-0">
          <AlertTriangle className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="space-y-1.5 text-[14px] text-[var(--text-secondary)] prose-measure">
          <p>
            Voulez-vous vraiment supprimer{" "}
            {objectName ? (
              <strong className="font-semibold text-[var(--text-primary)]">{objectName}</strong>
            ) : (
              "cet élément"
            )}{" "}
            ?
          </p>
          <p className="text-[13px] text-[var(--text-muted)]">
            {description || "Cette action est définitive et ne pourra pas être annulée."}
          </p>
        </div>
      </div>
    </Modal>
  );
}
