import React, { useState } from "react";
import { MotionConfig } from "framer-motion";
import { useApp } from "./context/AppContext";
import { DesktopSidebar } from "./components/layout/DesktopSidebar";
import { DesktopNavbar } from "./components/layout/DesktopNavbar";
import { MobileHeader } from "./components/layout/MobileHeader";
import { MobileBottomNav } from "./components/layout/MobileBottomNav";
import { MobileDrawerMenu } from "./components/layout/MobileDrawerMenu";
import { CommandPalette } from "./components/layout/CommandPalette";
import { LandingPageView } from "./components/views/LandingPageView";
import { LoginView } from "./components/views/LoginView";
import { AccessDeniedView } from "./components/views/AccessDeniedView";
import { DashboardView } from "./components/views/DashboardView";
import { StudentsView } from "./components/views/StudentsView";
import { StudentDetailView } from "./components/views/StudentDetailView";
import { AttendanceView } from "./components/views/AttendanceView";
import { FinanceView } from "./components/views/FinanceView";
import { ReceiptView } from "./components/views/ReceiptView";
import { BulletinView } from "./components/views/BulletinView";
import { ResultsView } from "./components/views/ResultsView";
import { TeachersView } from "./components/views/TeachersView";
import { ClassesView } from "./components/views/ClassesView";
import { CoursesView } from "./components/views/CoursesView";
import { TimetableView } from "./components/views/TimetableView";
import { DisciplineView } from "./components/views/DisciplineView";
import { ParentsPortalView } from "./components/views/ParentsPortalView";
import { StudentPortalView } from "./components/views/StudentPortalView";
import { CommunicationView } from "./components/views/CommunicationView";
import { SettingsView } from "./components/views/SettingsView";
import { UserManagementView } from "./components/views/UserManagementView";
import { LibraryView } from "./components/views/LibraryView";
import { VideoConferenceView } from "./components/views/VideoConferenceView";
import { Smartphone } from "lucide-react";
import { Chatbot } from "./components/Chatbot";
import { Toast, Button } from "./components/ui";

export function App() {
  const {
    currentView,
    isMobileSimulator,
    setIsMobileSimulator,
    isAuthenticated,
    hasPermission,
  } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (currentView === "landing") {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col antialiased">
          <Toast />
          <LandingPageView />
          <Chatbot />
        </div>
      </MotionConfig>
    );
  }

  if (currentView === "login") {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col antialiased">
          <Toast />
          <LoginView />
          <Chatbot />
        </div>
      </MotionConfig>
    );
  }

  const renderView = () => {
    if (!hasPermission(currentView)) {
      if (!isAuthenticated) {
        return <LoginView />;
      }
      return <AccessDeniedView requestedView={currentView} />;
    }
    switch (currentView) {
      case "dashboard":
        return <DashboardView />;
      case "eleves":
        return <StudentsView />;
      case "eleve-detail":
        return <StudentDetailView />;
      case "presences":
        return <AttendanceView />;
      case "finance":
        return <FinanceView />;
      case "recu":
        return <ReceiptView />;
      case "bulletin":
        return <BulletinView />;
      case "palmares":
      case "resultats":
        return <ResultsView />;
      case "enseignants":
        return <TeachersView />;
      case "classes":
        return <ClassesView />;
      case "cours":
        return <CoursesView />;
      case "horaires":
        return <TimetableView />;
      case "discipline":
        return <DisciplineView />;
      case "parents":
        return <ParentsPortalView />;
      case "eleve_portal":
        return <StudentPortalView />;
      case "communication":
        return <CommunicationView />;
      case "utilisateurs":
        return <UserManagementView />;
      case "visio":
        return <VideoConferenceView />;
      case "bibliotheque":
        return <LibraryView />;
      case "settings":
      case "parametres":
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col antialiased">
        <Toast />
        <CommandPalette />
        <MobileDrawerMenu
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />

        {isMobileSimulator ? (
          <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 bg-[var(--bg-canvas)]">
            <div className="mb-3 flex items-center gap-3 bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-4 py-2 rounded-[8px]">
              <span className="text-[13px] text-[var(--text-secondary)] font-medium flex items-center gap-2">
                <Smartphone className="w-[18px] h-[18px] text-[var(--brand-text)]" strokeWidth={1.75} aria-hidden="true" />
                Aperçu mobile
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsMobileSimulator(false)}
              >
                Passer en plein écran web
              </Button>
            </div>
            <div className="w-full max-w-[420px] h-[860px] max-h-[92vh] bg-[var(--bg-canvas)] border-[8px] border-[var(--device-frame-border)] rounded-[36px] shadow-xl flex flex-col overflow-hidden relative">
              <div className="w-24 h-4 bg-[var(--device-frame-border)] rounded-full mx-auto mt-2 shrink-0" />
              <MobileHeader onOpenMenu={() => setIsMobileMenuOpen(true)} />
              <main className="flex-1 overflow-y-auto px-4 py-4 pb-24">
                {renderView()}
              </main>
              <MobileBottomNav onOpenMenu={() => setIsMobileMenuOpen(true)} />
              <div className="w-28 h-1 bg-[var(--border-strong)] rounded-full mx-auto my-1.5 shrink-0" />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-row min-h-screen w-full max-w-full overflow-x-hidden">
            <div className="hidden lg:flex h-screen sticky top-0 z-30 no-print">
              <DesktopSidebar />
            </div>

            <div className="flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-hidden">
              <DesktopNavbar onOpenMenu={() => setIsMobileMenuOpen(true)} />
              <MobileHeader onOpenMenu={() => setIsMobileMenuOpen(true)} />
              <main className="flex-1 overflow-y-auto w-full max-w-full overflow-x-hidden pb-24 lg:pb-8">
                <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
                  {renderView()}
                </div>
              </main>
              <MobileBottomNav onOpenMenu={() => setIsMobileMenuOpen(true)} />
            </div>
          </div>
        )}

        <Chatbot />
      </div>
    </MotionConfig>
  );
}
