import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  MessageSquare,
  X,
  Send,
  Bot,
  User,
  Loader2,
  Minus,
  Maximize2,
  Headphones,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { Badge } from "./ui/Badge";

export function Chatbot() {
  const { data, currentUser, currentView } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeTab, setActiveTab] = useState("ai");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Bonjour ! Je suis l'assistant du système scolaire. Comment puis-je vous aider ?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const onlineStaff = [
    {
      id: 1,
      name: "Alice KABUYA",
      role: "Support Technique",
      status: "En ligne",
    },
    { id: 2, name: "M. Dieudonné", role: "Direction", status: "En ligne" },
  ];

  const systemContext = useMemo(() => {
    const ecole = data?.ecoleConfig || {};
    const role = currentUser?.role || "Visiteur (non connecté)";
    const userName = currentUser?.first_name || currentUser?.nom || "Utilisateur";
    const summaryLines = [
      `Établissement : ${ecole.nom || "Complexe Scolaire"}`,
      `Adresse : ${ecole.adresse || "Province du Lualaba, Ville de Kolwezi, Quartier Biashara"}`,
      `Téléphone : ${ecole.telephone || "+243976121286"}`,
      `Année scolaire : ${ecole.annee_courante || "En cours"}`,
      `Période active : ${ecole.periode_active || "Non définie"}`,
      `Page actuelle : ${currentView || "landing"}`,
      `Utilisateur connecté : ${userName} (Rôle : ${role})`,
      `Statistiques actuelles du système : ${(data?.eleves || []).length} élève(s), ${(data?.classes || []).length} classe(s), ${(data?.cours || []).length} cours, ${(data?.enseignants || []).length} enseignant(s), ${(data?.activeMeetings || []).length} réunion(s) en ligne active(s).`,
    ];
    return summaryLines.join("\n");
  }, [data, currentUser, currentView]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, activeTab, isOpen, isMinimized]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || activeTab === "human" || isLoading) return;

    const userMessage = input.trim();
    const recentHistory = messages.slice(-6);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          contextData: systemContext,
          history: recentHistory,
        }),
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const errMsg =
          payload?.error ||
          "Désolé, l'assistant a rencontré une erreur serveur. Veuillez réessayer.";
        setMessages((prev) => [...prev, { role: "assistant", text: errMsg }]);
        return;
      }

      const replyText =
        payload?.reply ||
        payload?.text ||
        "Je n'ai pas reçu de réponse exploitable. Veuillez réessayer.";

      setMessages((prev) => [...prev, { role: "assistant", text: replyText }]);
    } catch (error) {
      console.error("Erreur de chat:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Impossible de joindre le serveur de l'assistant. Vérifiez votre connexion et réessayez.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          setIsMinimized(false);
        }}
        aria-label="Ouvrir l'assistant"
        className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 w-12 h-12 rounded-[8px] bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] text-[var(--brand-on-primary)] shadow-lg flex items-center justify-center transition-colors cursor-pointer no-print focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2"
      >
        <MessageSquare className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
      </button>
    );
  }

  return (
    <div
      className={`fixed z-50 flex flex-col bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-xl rounded-[8px] overflow-hidden no-print ${
        isMinimized
          ? "w-72 h-12 bottom-20 lg:bottom-6 right-4 sm:right-6"
          : "w-[calc(100vw-2rem)] sm:w-96 h-[480px] max-h-[80vh] bottom-20 lg:bottom-6 right-4 sm:right-6"
      }`}
    >
      <div className="flex items-center justify-between px-4 h-12 bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shrink-0">
        <div className="flex items-center gap-2">
          {activeTab === "ai" ? (
            <Bot className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Headphones className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          )}
          <span className="font-semibold text-[14px]">Assistance système</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsMinimized(!isMinimized)}
            className="w-8 h-8 hover:bg-black/10 rounded-[6px] flex items-center justify-center transition-colors cursor-pointer"
            aria-label={isMinimized ? "Agrandir" : "Réduire"}
          >
            {isMinimized ? (
              <Maximize2 className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Minus className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-8 h-8 hover:bg-black/10 rounded-[6px] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Fermer l'assistant"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="flex border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 gap-6 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("ai")}
              className={`py-2.5 text-[13px] font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === "ai"
                  ? "border-[var(--brand-primary)] text-[var(--brand-text)]"
                  : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Assistant IA
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("human")}
              className={`py-2.5 text-[13px] font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === "human"
                  ? "border-[var(--brand-primary)] text-[var(--brand-text)]"
                  : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Administration
            </button>
          </div>

          {activeTab === "ai" ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[var(--bg-canvas)]">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-[8px] px-3.5 py-2.5 text-[13px] whitespace-pre-wrap leading-[1.5] ${
                      msg.role === "user"
                        ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                        : "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[var(--bg-surface)] rounded-[8px] px-3.5 py-2 border border-[var(--border-hairline)] flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
                    <Loader2 className="w-[18px] h-[18px] animate-spin text-[var(--brand-text)]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Réponse en cours...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[var(--bg-canvas)]">
              <p className="text-[12px] text-[var(--text-muted)]">
                Personnel administratif disponible
              </p>
              {onlineStaff.map((staff) => (
                <div
                  key={staff.id}
                  className="flex items-center justify-between p-3 bg-[var(--bg-surface)] rounded-[8px] border border-[var(--border-hairline)]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-secondary)]">
                      <User className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-[13px] font-medium text-[var(--text-primary)]">
                        {staff.name}
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)]">
                        {staff.role}
                      </div>
                    </div>
                  </div>
                  <Badge variant="success">{staff.status}</Badge>
                </div>
              ))}
            </div>
          )}

          {activeTab === "ai" && (
            <form
              onSubmit={handleSend}
              className="p-3 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] shrink-0"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Posez votre question..."
                  className="flex-1 h-10 bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-[6px] px-3 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-ring)] focus:border-[var(--brand-primary)]"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Envoyer"
                  className="w-10 h-10 bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] text-[var(--brand-on-primary)] rounded-[6px] flex items-center justify-center disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
                >
                  <Send className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
