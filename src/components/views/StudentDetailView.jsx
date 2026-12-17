import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Award,
  MapPin,
  Wallet,
  Fingerprint,
  ShieldAlert,
  Trash2,
  User,
  Key,
} from "lucide-react";
import {
  PageHeader,
  Card,
  CardHeader,
  StatCard,
  Badge,
  Button,
  Tabs,
  Table,
  ConfirmDeleteModal,
  EmptyState,
  SensitiveValue,
} from "../ui";
import { formatDateFR, formatMoney, getInitials } from "../../utils/format";

export function StudentDetailView() {
  const {
    selectedEleveId,
    setCurrentView,
    getEleveDetail,
    deleteEleve,
    setSelectedPaiementId,
    data,
  } = useApp();

  const [activeTab, setActiveTab] = useState("notes");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const eleve = getEleveDetail(selectedEleveId);

  if (!eleve) {
    return (
      <div className="space-y-6">
        <EmptyState
          icon={User}
          title="Élève introuvable"
          description="Ce dossier élève n'existe plus ou n'a pas été sélectionné."
          action={
            <Button variant="primary" onClick={() => setCurrentView("eleves")}>
              Retour à la liste des élèves
            </Button>
          }
        />
      </div>
    );
  }

  const handleConfirmDelete = async () => {
    await deleteEleve(eleve.id);
    setIsDeleteModalOpen(false);
    setCurrentView("eleves");
  };

  const classe =
    eleve.classe || (data?.classes || []).find((c) => c.id === eleve.classe_id);
  const opt = (data?.options || []).find(
    (o) => o.id === (eleve.option_id || classe?.option_id)
  );
  const studentEmail = eleve.email_eleve || eleve.email;

  const notesColumns = [
    {
      key: "cours_nom",
      label: "Matière",
      sortable: true,
      render: (res) => (
        <div>
          <div className="text-[14px] font-medium text-[var(--text-primary)]">{res.cours_nom}</div>
          <div className="text-[12px] text-[var(--text-muted)] font-mono">{res.cours_code}</div>
        </div>
      ),
    },
    {
      key: "coefficient",
      label: "Coeff",
      align: "right",
      numeric: true,
      sortable: true,
    },
    {
      key: "note",
      label: "Note / 20",
      align: "right",
      numeric: true,
      sortable: true,
      render: (res) => {
        const val = Number(res.note);
        const variant = val >= 14 ? "success" : val >= 10 ? "info" : "error";
        return (
          <Badge variant={variant} className="tabular-nums">
            {val.toFixed(1)} / 20
          </Badge>
        );
      },
    },
    {
      key: "appreciation",
      label: "Appréciation",
      render: (res) => (
        <span className="text-[13px] text-[var(--text-secondary)]">
          {res.appreciation || "Satisfaisant"}
        </span>
      ),
    },
    {
      key: "enseignant_nom",
      label: "Enseignant",
      render: (res) => (
        <span className="text-[13px] text-[var(--text-muted)]">
          {res.enseignant_nom || "Titulaire"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${eleve.nom} ${eleve.postnom || ""} ${eleve.prenom}`}
        subtitle={`${classe?.nom || "Classe non assignée"}${opt ? ` · Option ${opt.nom}` : ""}`}
        onBack={() => setCurrentView("eleves")}
        backLabel="Retour aux élèves"
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              icon={Award}
              onClick={() => setCurrentView("bulletin")}
            >
              Bulletin officiel
            </Button>
            <Button
              variant="destructiveOutline"
              icon={Trash2}
              iconOnly
              title="Supprimer cet élève"
              aria-label="Supprimer cet élève"
              onClick={() => setIsDeleteModalOpen(true)}
            />
          </div>
        }
      />

      {/* Identity Overview Card */}
      <Card className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-full bg-[var(--bg-muted)] border border-[var(--border-hairline)] text-[var(--text-secondary)] font-semibold text-[18px] flex items-center justify-center overflow-hidden shrink-0">
              {eleve.photo ? (
                <img
                  src={eleve.photo}
                  alt={`${eleve.prenom} ${eleve.nom}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                getInitials(eleve.prenom, eleve.nom)
              )}
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[16px] font-semibold text-[var(--text-primary)]">
                  {eleve.nom} {eleve.postnom || ""} {eleve.prenom}
                </span>
                <Badge variant="neutral">
                  {eleve.sexe === "M" ? "Garçon" : "Fille"}
                </Badge>
                {eleve.est_boursier && <Badge variant="success">Boursier</Badge>}
              </div>
              <div className="text-[13px] text-[var(--text-muted)] flex items-center gap-2 flex-wrap">
                <span>Matricule :</span>
                <SensitiveValue
                  value={eleve.matricule || `2025-${eleve.id}`}
                  type="matricule"
                  storageKey={`detail_mat_${eleve.id}`}
                  label="le matricule"
                  className="font-mono"
                />
                <span>· {classe?.nom || "Non affecté"}</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center gap-4 shrink-0">
            <div>
              <div className="text-[12px] font-medium text-[var(--text-muted)]">
                Moyenne générale
              </div>
              <div className="text-[24px] font-semibold text-[var(--text-primary)] tabular-nums leading-tight mt-0.5">
                {eleve.moyenne}{" "}
                <span className="text-[14px] font-normal text-[var(--text-muted)]">/ 20</span>
              </div>
              <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
                {eleve.pourcentage}% · {eleve.mention || "—"}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-4 border-t border-[var(--border-hairline)] text-[13px] text-[var(--text-secondary)]">
          <div className="md:col-span-4 flex items-center gap-2 p-2.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] min-w-0">
            <MapPin className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate">
              {eleve.adresse || "Province du Lualaba, Kolwezi, Quartier Biashara"}
            </span>
          </div>
          <div className="md:col-span-4 flex items-center gap-2 p-2.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] min-w-0">
            <User className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
              <span className="truncate">
                Tuteur : {eleve.nom_tuteur || eleve.nom_parent || "Non renseigné"}
              </span>
              <span className="tabular-nums">
                {eleve.telephone_tuteur || eleve.telephone || "—"}
              </span>
            </div>
          </div>
          <div className="md:col-span-4 flex items-center gap-2 p-2.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] min-w-0">
            <Key className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <div className="flex items-center gap-1.5 min-w-0">
              <span>Portail :</span>
              {studentEmail ? (
                <SensitiveValue
                  value={studentEmail}
                  type="email"
                  storageKey={`detail_mail_${eleve.id}`}
                  label="l'e-mail portail"
                />
              ) : (
                <span>Non configuré</span>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          {
            id: "notes",
            label: "Cotes et résultats",
            icon: Award,
            count: eleve.resultats?.length || 0,
          },
          {
            id: "presences",
            label: "Présences",
            icon: Fingerprint,
            count: eleve.pointages?.length || 0,
          },
          {
            id: "finances",
            label: "Frais scolaires",
            icon: Wallet,
            count: eleve.paiements?.length || 0,
          },
          {
            id: "discipline",
            label: "Discipline",
            icon: ShieldAlert,
            count: eleve.incidents?.length || 0,
          },
        ]}
      />

      {activeTab === "notes" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[13px] text-[var(--text-muted)]">
            <span>
              Période : {(data?.ecoleConfig || {}).periode_active || "En cours"}
            </span>
            <span className="tabular-nums font-medium text-[var(--text-primary)]">
              Total : {eleve.totalPoints} / {eleve.totalCoeff * 20}
            </span>
          </div>
          <Table
            data={eleve.resultats || []}
            columns={notesColumns}
            emptyTitle="Aucune note enregistrée"
            emptyDescription="Les cotes de cet élève apparaîtront dès qu'elles seront saisies."
          />
        </div>
      )}

      {activeTab === "presences" && (
        <Card>
          <CardHeader title="Historique des pointages" />
          {(eleve.pointages || []).length === 0 ? (
            <p className="py-8 text-center text-[13px] text-[var(--text-muted)]">
              Aucun pointage enregistré pour cet élève.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {(eleve.pointages || []).map((pt) => (
                <div
                  key={pt.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[14px] font-medium text-[var(--text-primary)] capitalize">
                      {pt.statut}
                    </div>
                    <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
                      {formatDateFR(pt.date)}
                      {pt.heure_arrivee ? ` · Arrivée à ${pt.heure_arrivee}` : ""}
                    </div>
                  </div>
                  <Badge
                    variant={
                      pt.statut === "present"
                        ? "success"
                        : pt.statut === "retard"
                        ? "warning"
                        : "error"
                    }
                  >
                    {pt.statut === "present"
                      ? "Présent"
                      : pt.statut === "retard"
                      ? "En retard"
                      : "Absent"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === "finances" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-4">
              <StatCard
                label="Total réglé"
                value={formatMoney(eleve.totalFraisPayes || 0, "CDF")}
                sensitive
                sensitiveType="amount"
                maskKey={`detail_paid_${eleve.id}`}
              />
            </div>
            <div className="md:col-span-4">
              <StatCard
                label="Frais annuels"
                value={formatMoney(eleve.totalFraisTheoriques || 0, "CDF")}
                sensitive
                sensitiveType="amount"
                maskKey={`detail_theo_${eleve.id}`}
              />
            </div>
            <div className="md:col-span-4">
              <StatCard
                label="Solde restant"
                value={formatMoney(eleve.soldeFraisDu || 0, "CDF")}
                sensitive
                sensitiveType="amount"
                maskKey={`detail_due_${eleve.id}`}
              />
            </div>
          </div>

          <Card>
            <CardHeader
              title="Quittances enregistrées"
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setCurrentView("finance")}
                >
                  Enregistrer un versement
                </Button>
              }
            />
            {(eleve.paiements || []).length === 0 ? (
              <p className="py-8 text-center text-[13px] text-[var(--text-muted)]">
                Aucun paiement enregistré pour cet élève.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {(eleve.paiements || []).map((pay) => (
                  <div
                    key={pay.id}
                    className="py-3 flex items-center justify-between gap-3 flex-wrap"
                  >
                    <div>
                      <div className="text-[14px] font-medium text-[var(--text-primary)]">
                        {pay.frais_nom || pay.motif || "Frais scolaires"}
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
                        {pay.reference} · {pay.mode} ·{" "}
                        {formatDateFR(pay.date_paiement || pay.date)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <SensitiveValue
                        value={formatMoney(pay.montant_paye ?? pay.montant ?? 0, pay.devise || "CDF")}
                        type="amount"
                        storageKey={`detail_pay_${pay.id}`}
                        label="le montant du paiement"
                        className="text-[14px] font-semibold text-[var(--status-success-text)]"
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setSelectedPaiementId(pay.id);
                          setCurrentView("recu");
                        }}
                      >
                        Voir reçu
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {activeTab === "discipline" && (
        <Card>
          <CardHeader title="Dossier disciplinaire" />
          {(eleve.incidents || []).length === 0 ? (
            <p className="py-8 text-center text-[13px] text-[var(--text-muted)]">
              Aucun avertissement ni sanction disciplinaire dans le dossier.
            </p>
          ) : (
            <div className="space-y-3">
              {(eleve.incidents || []).map((inc) => (
                <div
                  key={inc.id}
                  className="p-4 rounded-[6px] border border-[var(--status-error-border)] bg-[var(--status-error-bg)] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="error">{inc.type || inc.motif}</Badge>
                    <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                      {formatDateFR(inc.date_incident || inc.date)} ·{" "}
                      {inc.rapporte_par || "Préfecture"}
                    </span>
                  </div>
                  <p className="text-[14px] text-[var(--text-primary)]">{inc.description}</p>
                  <p className="text-[12px] text-[var(--status-warning-text)]">
                    Sanction : {inc.sanction || "Avertissement verbal"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Supprimer l'élève"
        objectName={`${eleve.nom} ${eleve.prenom} (${eleve.matricule || eleve.id})`}
        description="Cette action supprimera définitivement le dossier de l'élève ainsi que ses données associées."
      />
    </div>
  );
}
