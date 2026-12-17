import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "Une erreur inattendue est survenue.",
    };
  }

  componentDidCatch(error, info) {
    console.error("Application ErrorBoundary:", error, info);
  }

  render() {
    if (this.state.hasError) {
      let displayMsg = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          displayMsg = `Erreur de synchronisation Firestore (${parsed.operationType || "lecture"}) : ${parsed.error}`;
        }
      } catch {
        // Not a JSON FirestoreErrorInfo string
      }

      return (
        <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[8px] p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-[6px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-[var(--status-error-icon)] flex items-center justify-center shrink-0">
                <AlertCircle className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                  Erreur d&apos;affichage
                </h2>
                <p className="text-[13px] text-[var(--text-muted)] mt-1 leading-[1.5]">
                  {displayMsg}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-[6px] bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] text-[var(--brand-on-primary)] text-[13px] font-medium cursor-pointer transition-colors"
              >
                <RefreshCw className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                <span>Recharger la page</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
