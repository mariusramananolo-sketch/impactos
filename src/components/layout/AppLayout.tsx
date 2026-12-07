import React, { useState } from 'react';
import { LogIn, ShieldAlert } from 'lucide-react';
import { useImpact } from '../../context/ImpactContext';
import { ToastContainer } from '../feedback/ToastContainer';
import { Sidebar, UserAvatar } from '../navigation/Sidebar';
import { Topbar } from '../navigation/Topbar';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { data } = useImpact();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggedOutSim, setLoggedOutSim] = useState(false);

  if (loggedOutSim) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-md border border-border bg-surface p-7 text-center">
          <div className="mx-auto mb-4 flex justify-center">
            <UserAvatar />
          </div>
          <h1 className="font-display text-xl font-bold text-ink">
            Session de démonstration fermée
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Vous avez simulé la déconnexion de <strong>{data.settings.userName}</strong>. Les
            modifications effectuées restent conservées localement dans votre navigateur.
          </p>
          <button
            type="button"
            onClick={() => setLoggedOutSim(false)}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded bg-primary px-5 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover transition-colors"
          >
            <LogIn className="h-4 w-4" />
            <span>Reprendre la session de démonstration</span>
          </button>
          <p className="mt-5 text-[11px] text-ink-muted">
            Démonstration interactive — Données fictives — Environnement de présentation
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSimulatedLogout={() => setLoggedOutSim(true)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-3 sm:px-4 py-3.5 sm:py-4 w-full">
          {children}
        </main>

        <footer className="border-t border-border bg-surface/80 px-3 sm:px-4 py-2.5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
            <div className="flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-accent shrink-0" />
              <span>
                Démonstration interactive — Données fictives — Environnement de présentation
              </span>
            </div>
            <span>{data.settings.organizationName}</span>
          </div>
        </footer>
      </div>

      <ToastContainer />
    </div>
  );
};
