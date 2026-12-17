import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { CheckCheck, Plus, Mail } from "lucide-react";
import {
  PageHeader,
  Card,
  SearchInput,
  Badge,
  Button,
  Modal,
  Select,
  Input,
  Textarea,
  EmptyState,
  RequiredFieldsNotice,
} from "../ui";
import { formatDateFR } from "../../utils/format";

export function CommunicationView() {
  const { data, addMessage } = useApp();
  const [search, setSearch] = useState("");
  const [selectedMsgId, setSelectedMsgId] = useState((data?.messages || [])[0]?.id || 1);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [form, setForm] = useState({
    destinataire: "Tous les Parents d’Élèves",
    sujet: "",
    contenu: "",
  });

  const handleSend = (e) => {
    e.preventDefault();
    if (!form.sujet || !form.contenu) return;
    const msg = addMessage({
      expediteur: "Direction des Études",
      destinataire: form.destinataire,
      sujet: form.sujet,
      contenu: form.contenu,
    });
    setIsComposeOpen(false);
    setSelectedMsgId(msg.id);
    setForm({
      destinataire: "Tous les Parents d’Élèves",
      sujet: "",
      contenu: "",
    });
  };

  const filteredMessages = (data?.messages || []).filter((m) =>
    `${m.sujet} ${m.expediteur} ${m.destinataire} ${m.contenu}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeMsg =
    (data?.messages || []).find((m) => m.id === selectedMsgId) || (data?.messages || [])[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Messagerie et alertes scolaires"
        subtitle="Circulaires officielles, convocations et communications parents-direction"
        action={
          <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsComposeOpen(true)}>
            Rédiger une circulaire
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <Card className="lg:col-span-4 space-y-3 p-4">
          <SearchInput
            placeholder="Filtrer les messages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="space-y-2 max-h-[550px] overflow-y-auto pr-1">
            {filteredMessages.length === 0 ? (
              <p className="text-[13px] text-[var(--text-muted)] text-center py-8">
                Aucun message trouvé.
              </p>
            ) : (
              filteredMessages.map((msg) => {
                const isSelected = selectedMsgId === msg.id;
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => setSelectedMsgId(msg.id)}
                    className={`w-full text-left p-3 rounded-[6px] border transition-colors space-y-1.5 cursor-pointer ${
                      isSelected
                        ? "bg-[var(--brand-tint)] border-[var(--brand-border)]"
                        : "bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                      <span className="font-medium text-[var(--brand-text)] truncate max-w-[160px]">
                        {msg.expediteur}
                      </span>
                      <span className="tabular-nums">
                        {formatDateFR((msg.date || "").split(" ")[0])}
                      </span>
                    </div>
                    <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                      {msg.sujet}
                    </div>
                    <p className="text-[12px] text-[var(--text-muted)] line-clamp-2">
                      {msg.contenu}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </Card>

        <Card className="lg:col-span-8 flex flex-col justify-between space-y-4">
          {activeMsg ? (
            <div className="space-y-4">
              <div className="pb-4 border-b border-[var(--border-hairline)] space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <Badge variant="info">Circulaire officielle</Badge>
                  <span className="text-[12px] text-[var(--text-muted)] font-mono tabular-nums">
                    {activeMsg.date}
                  </span>
                </div>
                <h3 className="text-[18px] font-semibold text-[var(--text-primary)] leading-[1.2]">
                  {activeMsg.sujet}
                </h3>
                <div className="flex flex-wrap items-center gap-4 text-[13px] text-[var(--text-muted)]">
                  <div>
                    De :{" "}
                    <strong className="font-medium text-[var(--text-primary)]">
                      {activeMsg.expediteur}
                    </strong>
                  </div>
                  <div>
                    À :{" "}
                    <strong className="font-medium text-[var(--text-primary)]">
                      {activeMsg.destinataire}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="text-[14px] text-[var(--text-primary)] leading-[1.6] whitespace-pre-line bg-[var(--bg-subtle)] p-5 rounded-[8px] border border-[var(--border-hairline)]">
                {activeMsg.contenu}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={Mail}
              title="Aucun message sélectionné"
              description="Sélectionnez un message dans la liste de gauche pour l'afficher."
            />
          )}

          <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center text-[12px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5 text-[var(--brand-text)] font-medium">
              <CheckCheck className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              Diffusé sur le portail des parents
            </span>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        title="Nouvelle circulaire aux familles"
        subtitle="Rédigez une communication officielle destinée aux parents ou enseignants"
        size="md"
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setIsComposeOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" form="compose-message-form" variant="primary">
              Diffuser le message
            </Button>
          </>
        }
      >
        <form id="compose-message-form" onSubmit={handleSend} className="space-y-4">
          <RequiredFieldsNotice />

          <Select
            label="Destinataires"
            value={form.destinataire}
            onChange={(e) => setForm({ ...form, destinataire: e.target.value })}
          >
            <option value="Tous les Parents d’Élèves">Tous les parents d’élèves</option>
            <option value="Parents 6ème Secondaire">Parents 6ème Secondaire</option>
            <option value="Parents 4ème Éducation de Base">Parents 4ème Éducation de Base</option>
            <option value="Corps Enseignant">Corps enseignant</option>
          </Select>

          <Input
            label="Objet du message"
            required
            value={form.sujet}
            onChange={(e) => setForm({ ...form, sujet: e.target.value })}
            placeholder="Ex : Calendrier des examens du 2ème semestre"
          />

          <Textarea
            label="Contenu de la circulaire"
            required
            rows={5}
            value={form.contenu}
            onChange={(e) => setForm({ ...form, contenu: e.target.value })}
            placeholder="Rédigez le communiqué officiel..."
          />
        </form>
      </Modal>
    </div>
  );
}
