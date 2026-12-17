import React, { useEffect, useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  School,
  GraduationCap,
  Users,
  MapPin,
  Phone,
  Lock,
  ArrowRight,
  ShieldCheck,
  Trophy,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button, Card, Badge, Modal, ThemeToggle } from "../ui";

export function LandingPageView() {
  const { data, setCurrentView } = useApp();
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [showAvatarPreview, setShowAvatarPreview] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const landingAvatar =
    data?.ecoleConfig?.landingProfilePhoto || "/assets/landing_profile_avatar.jpg";

  useEffect(() => {
    setAvatarLoadError(false);
  }, [landingAvatar]);

  const slides = data?.ecoleConfig?.landingSlides || [
    {
      title: "Rentrée scolaire",
      desc: "Préparez la rentrée en toute sérénité. Découvrez les dates clés, les modalités d'inscription et les réunions d'information.",
      image:
        "https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1200&auto=format&fit=crop",
      badge: "Information",
      action: "Voir le calendrier",
    },
    {
      title: "Inscriptions ouvertes",
      desc: "Les inscriptions sont ouvertes. Retrouvez les documents nécessaires, les tarifs et les informations par section.",
      image:
        "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?q=80&w=1200&auto=format&fit=crop",
      badge: "Admission",
      action: "Dossier d'inscription",
    },
    {
      title: "Excellence académique",
      desc: "Découvrez les résultats et les informations importantes concernant la réussite de nos élèves.",
      image:
        "https://images.unsplash.com/photo-1522661067900-ab828854a284?q=80&w=1200&auto=format&fit=crop",
      badge: "Palmarès",
      action: "Voir les résultats",
    },
  ];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const currentSlide = slides[currentIndex] || slides[0];

  const stats = [
    { label: "Élèves inscrits", value: "1 250+", icon: Users },
    { label: "Taux de réussite", value: "98%", icon: Trophy },
    { label: "Enseignants qualifiés", value: "85", icon: GraduationCap },
    { label: "Années d'expérience", value: "25", icon: ShieldCheck },
  ];

  const defaultCycles = [
    {
      titre: "École maternelle",
      badge: "3 à 5 ans",
      desc: "Un environnement structuré et bienveillant pour les premiers apprentissages, l'éveil social et la motricité.",
      image:
        "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?q=80&w=1000&auto=format&fit=crop",
    },
    {
      titre: "École primaire",
      badge: "6 à 11 ans",
      desc: "Acquisition solide des savoirs fondamentaux, apprentissage de la méthode et développement du raisonnement.",
      image:
        "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1000&auto=format&fit=crop",
    },
    {
      titre: "Humanités et secondaire",
      badge: "12 à 18 ans",
      desc: "Préparation rigoureuse aux examens d'État selon le programme officiel avec suivi pédagogique continu.",
      image:
        "https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1000&auto=format&fit=crop",
    },
  ];

  const cycles =
    Array.isArray(data?.ecoleConfig?.landingCycles) && data.ecoleConfig.landingCycles.length === 3
      ? data.ecoleConfig.landingCycles
      : defaultCycles;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 min-h-16 py-2 sm:py-0 sm:h-16 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6 sm:gap-10">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setShowAvatarPreview(true)}
              title="Voir la photo de profil"
              aria-label="Voir la photo de profil"
              className="w-10 h-10 rounded-full border-2 border-[var(--brand-primary)] bg-[var(--bg-muted)] overflow-hidden flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-ring)] focus-visible:ring-offset-2"
            >
              {!avatarLoadError && landingAvatar ? (
                <img
                  src={landingAvatar}
                  alt={data?.ecoleConfig?.nom || "Profil"}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarLoadError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <School className="w-[18px] h-[18px] text-[var(--brand-text)]" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-[var(--text-primary)] truncate">
                {data?.ecoleConfig?.nom || "Établissement scolaire"}
              </div>
              <div className="text-[12px] text-[var(--text-muted)] truncate hidden sm:block">
                {data?.ecoleConfig?.adresse ||
                  "Province du Lualaba, Ville de Kolwezi, Quartier Biashara"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 pl-2 sm:pl-4">
            <ThemeToggle responsiveLabel />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCurrentView("login")}
              className="hidden sm:inline-flex"
            >
              Espace Parent
            </Button>
            <Button
              variant="primary"
              size="md"
              icon={Lock}
              onClick={() => setCurrentView("login")}
            >
              Se connecter
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Overview */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
          <div className="max-w-2xl space-y-4">
            <Badge variant="info">Plateforme scolaire officielle</Badge>
            <h1 className="text-[28px] sm:text-[36px] font-semibold text-[var(--text-primary)] leading-[1.2] tracking-[-0.015em]">
              {data?.ecoleConfig?.nom || "Complexe Scolaire"} — Portail académique et administratif
            </h1>
            <p className="text-[15px] text-[var(--text-muted)] leading-[1.6] prose-measure">
              Suivi des inscriptions, présences quotidiennes, bulletins officiels RDC,
              trésorerie scolaire et communication directe entre direction, enseignants,
              parents et élèves.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                variant="primary"
                size="lg"
                icon={ArrowRight}
                onClick={() => setCurrentView("login")}
              >
                Accéder au portail
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => setShowAvatarPreview(true)}
              >
                Informations de l&apos;établissement
              </Button>
            </div>
          </div>

          {/* Announcements Carousel Card */}
          {currentSlide && (
            <Card noPadding className="overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-6 h-60 md:h-[320px] relative bg-[var(--bg-muted)] overflow-hidden">
                  <img
                    src={currentSlide.image}
                    alt={currentSlide.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4">
                    <Badge variant="info">{currentSlide.badge}</Badge>
                  </div>
                </div>
                <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <h2 className="text-[18px] font-semibold text-[var(--text-primary)] leading-[1.2]">
                      {currentSlide.title}
                    </h2>
                    <p className="text-[14px] text-[var(--text-muted)] leading-[1.6] prose-measure">
                      {currentSlide.desc}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-4 border-t border-[var(--border-hairline)]">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setCurrentView("login")}
                    >
                      {currentSlide.action || "En savoir plus"}
                    </Button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentIndex(
                            (prev) => (prev - 1 + slides.length) % slides.length
                          )
                        }
                        aria-label="Diapositive précédente"
                        className="w-8 h-8 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer transition-colors"
                      >
                        <ChevronLeft className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <span className="text-[12px] text-[var(--text-muted)] tabular-nums px-1.5">
                        {currentIndex + 1} / {slides.length}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentIndex((prev) => (prev + 1) % slides.length)
                        }
                        aria-label="Diapositive suivante"
                        className="w-8 h-8 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer transition-colors"
                      >
                        <ChevronRight className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Key Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} className="md:col-span-3 p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-[var(--text-muted)]">
                      {stat.label}
                    </span>
                    <Icon className="w-[18px] h-[18px] text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="mt-2 text-[24px] font-semibold text-[var(--text-primary)] tabular-nums">
                    {stat.value}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Academic Cycles */}
          <div className="space-y-4">
            <div>
              <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">
                Cycles d&apos;enseignement
              </h2>
              <p className="text-[14px] text-[var(--text-muted)] mt-1">
                Un parcours structuré de la maternelle aux humanités.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              {cycles.map((cycle) => (
                <Card key={cycle.titre} noPadding className="md:col-span-4 overflow-hidden flex flex-col">
                  <div className="h-44 bg-[var(--bg-muted)] overflow-hidden border-b border-[var(--border-hairline)]">
                    <img
                      src={cycle.image}
                      alt={cycle.titre}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                          {cycle.titre}
                        </h3>
                        <Badge variant="neutral">{cycle.badge}</Badge>
                      </div>
                      <p className="text-[13px] text-[var(--text-muted)] leading-[1.5]">
                        {cycle.desc}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] py-8 px-4 sm:px-6 lg:px-8 mt-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowAvatarPreview(true)}
              aria-label="Voir la photo de profil"
              className="w-10 h-10 rounded-full border-2 border-[var(--brand-primary)] bg-[var(--bg-muted)] overflow-hidden flex items-center justify-center shrink-0 cursor-pointer"
            >
              {!avatarLoadError && landingAvatar ? (
                <img
                  src={landingAvatar}
                  alt={data?.ecoleConfig?.nom || "Profil"}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarLoadError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <School className="w-[18px] h-[18px] text-[var(--brand-text)]" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
            <div>
              <div className="text-[14px] font-semibold text-[var(--text-primary)]">
                {data?.ecoleConfig?.nom || "Complexe Scolaire"}
              </div>
              <div className="text-[12px] text-[var(--text-muted)]">
                Gestion scolaire et suivi pédagogique en RDC
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-[13px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {data?.ecoleConfig?.adresse ||
                  "Province du Lualaba, Ville de Kolwezi, Quartier Biashara"}
              </span>
            </span>
            <span className="inline-flex items-center gap-2 tabular-nums text-[var(--text-primary)] font-medium">
              <Phone className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{data?.ecoleConfig?.telephone || "+243976121286"}</span>
            </span>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-6 mt-6 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            © {new Date().getFullYear()} John Tshot — {data?.ecoleConfig?.nom || "Complexe Scolaire TSHOT"}. Tous droits réservés.
          </span>
          <span>Province du Lualaba · Ville de Kolwezi</span>
        </div>
      </footer>

      <Modal
        isOpen={showAvatarPreview}
        onClose={() => setShowAvatarPreview(false)}
        title={data?.ecoleConfig?.nom || "Établissement scolaire"}
        subtitle="Coordonnées et profil de l'établissement"
        size="sm"
      >
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-36 h-36 rounded-full border-2 border-[var(--brand-primary)] bg-[var(--bg-muted)] overflow-hidden flex items-center justify-center">
            {!avatarLoadError && landingAvatar ? (
              <img
                src={landingAvatar}
                alt={data?.ecoleConfig?.nom || "Photo de profil"}
                referrerPolicy="no-referrer"
                onError={() => setAvatarLoadError(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <School className="w-[28px] h-[28px] text-[var(--brand-text)]" strokeWidth={1.75} aria-hidden="true" />
            )}
          </div>
          <div className="space-y-1.5 text-[13px] text-[var(--text-muted)]">
            <p className="font-medium text-[var(--text-primary)]">
              {data?.ecoleConfig?.adresse ||
                "Province du Lualaba, Ville de Kolwezi, Quartier Biashara"}
            </p>
            <p className="tabular-nums">
              Téléphone :{" "}
              <span className="font-medium text-[var(--text-primary)]">
                {data?.ecoleConfig?.telephone || "+243976121286"}
              </span>
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
