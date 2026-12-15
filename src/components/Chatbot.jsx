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
        className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 w-12 h-12 rounded-[8px] bg-[#1D4ED8] hover:bg-[#1E40AF] text-white shadow-lg flex items-center justify-center transition-colors cursor-pointer no-print focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
      >
        <MessageSquare className="w-5 h-5" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div
      className={`fixed z-50 flex flex-col bg-white border border-[#E5E7EB] shadow-xl rounded-[8px] overflow-hidden no-print ${
        isMinimized
          ? "w-72 h-12 bottom-20 lg:bottom-6 right-4 sm:right-6"
          : "w-[calc(100vw-2rem)] sm:w-96 h-[480px] max-h-[80vh] bottom-20 lg:bottom-6 right-4 sm:right-6"
      }`}
    >
      <div className="flex items-center justify-between px-4 h-12 bg-[#1D4ED8] text-white shrink-0">
        <div className="flex items-center gap-2">
          {activeTab === "ai" ? (
            <Bot className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Headphones className="w-4 h-4" aria-hidden="true" />
          )}
          <span className="font-semibold text-[14px]">Assistance système</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsMinimized(!isMinimized)}
            className="w-8 h-8 hover:bg-white/15 rounded-[6px] flex items-center justify-center transition-colors cursor-pointer"
            aria-label={isMinimized ? "Agrandir" : "Réduire"}
          >
            {isMinimized ? (
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Minus className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-8 h-8 hover:bg-white/15 rounded-[6px] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Fermer l'assistant"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="flex border-b border-[#E5E7EB] bg-[#F9FAFB] px-4 gap-6 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("ai")}
              className={`py-2.5 text-[13px] font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === "ai"
                  ? "border-[#1D4ED8] text-[#1D4ED8]"
                  : "border-transparent text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              Assistant IA
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("human")}
              className={`py-2.5 text-[13px] font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === "human"
                  ? "border-[#1D4ED8] text-[#1D4ED8]"
                  : "border-transparent text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              Administration
            </button>
          </div>

          {activeTab === "ai" ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F6F7F9]">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-[8px] px-3.5 py-2.5 text-[13px] whitespace-pre-wrap leading-[1.5] ${
                      msg.role === "user"
                        ? "bg-[#1D4ED8] text-white"
                        : "bg-white text-[#111827] border border-[#E5E7EB]"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white rounded-[8px] px-3.5 py-2 border border-[#E5E7EB] flex items-center gap-2 text-[12px] text-[#6B7280]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1D4ED8]" aria-hidden="true" />
                    <span>Réponse en cours...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#F6F7F9]">
              <p className="text-[12px] text-[#6B7280]">
                Personnel administratif disponible
              </p>
              {onlineStaff.map((staff) => (
                <div
                  key={staff.id}
                  className="flex items-center justify-between p-3 bg-white rounded-[8px] border border-[#E5E7EB]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] flex items-center justify-center text-[#374151]">
                      <User className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-[13px] font-medium text-[#111827]">
                        {staff.name}
                      </div>
                      <div className="text-[12px] text-[#6B7280]">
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
              className="p-3 bg-white border-t border-[#E5E7EB] shrink-0"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Posez votre question..."
                  className="flex-1 h-10 bg-white border border-[#E5E7EB] rounded-[6px] px-3 text-[13px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Envoyer"
                  className="w-10 h-10 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[6px] flex items-center justify-center disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
