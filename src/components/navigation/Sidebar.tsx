import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarCheck2,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileBarChart2,
  FolderKanban,
  FolderOpen,
  Layers,
  LayoutDashboard,
  LogOut,
  MessageSquareMore,
  RotateCcw,
  Route as RouteIcon,
  Settings,
  Target,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useImpact } from '../../context/ImpactContext';

export const CLAIRE_AVATAR_URL =
  '/src/assets/images/avatar_claire_razafindrakoto_1796408960204.jpg';

interface NavGroup {
  id: string;
  label: string;
  items: {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'workspace',
    label: 'Espace de travail',
    items: [
      { to: '/', label: "Vue d'ensemble", icon: LayoutDashboard },
      { to: '/programmes', label: 'Programmes', icon: Layers },
      { to: '/projets', label: 'Projets', icon: FolderKanban },
      { to: '/activites', label: 'Activités', icon: CalendarCheck2 },
    ],
  },
  {
    id: 'support',
    label: 'Accompagnement',
    items: [
      { to: '/beneficiaires', label: 'Bénéficiaires', icon: Users },
      { to: '/parcours', label: "Parcours d'accompagnement", icon: RouteIcon },
      { to: '/coaching', label: 'Coaching', icon: MessageSquareMore },
    ],
  },
  {
    id: 'performance',
    label: 'Suivi & performance',
    items: [
      { to: '/indicateurs', label: 'Indicateurs', icon: Target },
      { to: '/resultats', label: 'Résultats', icon: TrendingUp },
      { to: '/rapports', label: 'Rapports', icon: FileBarChart2 },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    items: [
      { to: '/documents', label: 'Documents', icon: FolderOpen },
      { to: '/taches', label: 'Tâches', icon: CheckSquare },
      { to: '/parametres', label: 'Paramètres', icon: Settings },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSimulatedLogout: () => void;
}

export const UserAvatar: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => {
  const [imgError, setImgError] = useState(false);
  const dim = size === 'sm' ? 'h-7 w-7 text-xs' : 'h-8 w-8 text-xs';

  if (imgError) {
    return (
      <div
        className={`${dim} flex items-center justify-center rounded bg-primary font-semibold text-primary-ink shrink-0`}
      >
        CR
      </div>
    );
  }

  return (
    <img
      src={CLAIRE_AVATAR_URL}
      alt="Claire RAZAFINDRAKOTO"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${dim} rounded object-cover border border-border shrink-0`}
    />
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onSimulatedLogout,
}) => {
  const { data, resetDemo } = useImpact();
  const navigate = useNavigate();
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const toggleGroup = (id: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderContent = (isMobile: boolean) => {
    const isMini = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-surface border-r border-border select-none">
        {/* Top brand block */}
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 h-[52px]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-primary text-primary-ink shrink-0">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 19V5a1 1 0 0 1 1-1h6v16H5a1 1 0 0 1-1-1Z" />
                <path d="M14 10h5a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-5V10Z" />
                <path d="M14 4h6" />
              </svg>
            </div>
            {!isMini && (
              <div className="min-w-0">
                <div className="font-display text-sm font-bold tracking-tight text-ink leading-tight">
                  ImpactOS
                </div>
                <div className="text-[10px] text-ink-muted truncate">
                  Programme & Impact Management
                </div>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded p-1 text-ink-muted hover:bg-hover hover:text-ink"
              aria-label="Fermer le menu"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden lg:inline-flex rounded p-1 text-ink-muted hover:bg-hover hover:text-ink transition-colors"
              aria-label={isMini ? 'Déplier la barre latérale' : 'Réduire la barre latérale'}
              title={isMini ? 'Déplier' : 'Réduire'}
            >
              {isMini ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2 py-2.5 space-y-3" aria-label="Navigation principale">
          {NAV_GROUPS.map((group) => {
            const isGroupCollapsed = collapsedGroups[group.id] && !isMini;
            return (
              <div key={group.id}>
                {!isMini ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="mb-1 flex w-full items-center justify-between px-2 py-0.5 text-[10px] font-semibold tracking-wider text-ink-muted uppercase hover:text-ink transition-colors"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-150 ${
                        isGroupCollapsed ? '-rotate-90' : ''
                      }`}
                    />
                  </button>
                ) : (
                  <div className="my-1.5 border-t border-border" />
                )}

                {!isGroupCollapsed && (
                  <ul className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.to}>
                          <NavLink
                            to={item.to}
                            end={item.to === '/'}
                            onClick={() => {
                              if (isMobile) onCloseMobile();
                            }}
                            title={isMini ? item.label : undefined}
                            className={({ isActive }) =>
                              `flex items-center gap-2 rounded px-2 py-1.5 text-[13px] font-medium transition-colors ${
                                isMini ? 'justify-center' : ''
                              } ${
                                isActive
                                  ? 'bg-primary text-primary-ink'
                                  : 'text-ink hover:bg-hover hover:text-primary'
                              }`
                            }
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            {!isMini && <span className="truncate">{item.label}</span>}
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>

        {/* User profile bottom */}
        <div className="relative border-t border-border p-2">
          {profileMenuOpen && (
            <div
              className={`absolute bottom-full mb-1.5 rounded-md border border-border bg-surface p-1 shadow-md z-30 ${
                isMini ? 'left-2 w-60' : 'left-2 right-2'
              }`}
            >
              <div className="px-2 py-1.5 border-b border-border mb-1">
                <p className="text-xs font-medium text-ink">{data.settings.userName}</p>
                <p className="text-[11px] text-ink-muted">
                  Vue simulée : {data.settings.simulatedRoleView}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  navigate('/parametres');
                  if (isMobile) onCloseMobile();
                }}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-ink hover:bg-hover"
              >
                <UserCheck className="h-3.5 w-3.5 text-ink-muted" />
                <span>Profil & préférences</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  resetDemo();
                }}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-ink hover:bg-hover"
              >
                <RotateCcw className="h-3.5 w-3.5 text-ink-muted" />
                <span>Réinitialiser les données</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  onSimulatedLogout();
                }}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-[#B95E55] hover:bg-[#B95E55]/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Déconnexion simulée</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setProfileMenuOpen((v) => !v)}
            className={`flex w-full items-center gap-2 rounded p-1.5 text-left hover:bg-hover transition-colors ${
              isMini ? 'justify-center' : ''
            }`}
            aria-expanded={profileMenuOpen}
            aria-label="Menu utilisateur"
          >
            <UserAvatar />
            {!isMini && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-ink">
                  {data.settings.userName}
                </div>
                <div className="truncate text-[11px] text-ink-muted">
                  {data.settings.userRole}
                </div>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden md:block shrink-0 transition-all duration-150 ${
          collapsed ? 'w-[62px]' : 'w-[232px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[256px] max-w-[85vw] h-full">
            {renderContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
