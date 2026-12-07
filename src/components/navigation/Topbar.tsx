import React, { useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  ChevronRight,
  FolderKanban,
  Layers,
  Menu,
  Moon,
  Search,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useImpact } from '../../context/ImpactContext';
import { PeriodFilter } from '../../types';
import { formatShortDateFR } from '../../utils/formatters';
import { UserAvatar } from './Sidebar';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

const ROUTE_LABELS: Record<string, string> = {
  '': "Vue d'ensemble",
  programmes: 'Programmes',
  projets: 'Projets',
  activites: 'Activités',
  beneficiaires: 'Bénéficiaires',
  parcours: "Parcours d'accompagnement",
  coaching: 'Coaching',
  indicateurs: 'Indicateurs',
  resultats: 'Résultats',
  rapports: 'Rapports',
  documents: 'Documents',
  taches: 'Tâches',
  parametres: 'Paramètres',
};

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: '2026', label: 'Année 2026' },
  { value: 'S1-2026', label: 'Semestre 1 · 2026' },
  { value: 'S2-2026', label: 'Semestre 2 · 2026' },
  { value: '2025-2026', label: 'Cycle 2025–2026' },
  { value: 'Tout', label: 'Toutes les périodes' },
];

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const {
    data,
    markNotificationRead,
    markAllNotificationsRead,
    setPeriodFilter,
    theme,
    toggleTheme,
  } = useImpact();
  const location = useLocation();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const unreadCount = useMemo(
    () => data.notifications.filter((n) => !n.read).length,
    [data.notifications]
  );

  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments.length === 0) {
      return [{ label: "Vue d'ensemble", to: '/' }];
    }
    const items: { label: string; to: string }[] = [];
    const rootSegment = segments[0];
    items.push({
      label: ROUTE_LABELS[rootSegment] ?? rootSegment,
      to: `/${rootSegment}`,
    });

    if (segments[1]) {
      const id = segments[1];
      let detailLabel = id;
      if (rootSegment === 'programmes') {
        detailLabel = data.programs.find((p) => p.id === id)?.name ?? id;
      } else if (rootSegment === 'projets') {
        detailLabel = data.projects.find((p) => p.id === id)?.name ?? id;
      } else if (rootSegment === 'beneficiaires') {
        detailLabel = data.beneficiaries.find((b) => b.id === id)?.name ?? id;
      }
      items.push({ label: detailLabel, to: location.pathname });
    }
    return items;
  }, [location.pathname, data.programs, data.projects, data.beneficiaries]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { programs: [], projects: [], beneficiaries: [] };
    return {
      programs: data.programs
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.code.toLowerCase().includes(q) ||
            p.manager.toLowerCase().includes(q)
        )
        .slice(0, 4),
      projects: data.projects
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.code.toLowerCase().includes(q) ||
            p.zone.toLowerCase().includes(q)
        )
        .slice(0, 4),
      beneficiaries: data.beneficiaries
        .filter(
          (b) =>
            b.name.toLowerCase().includes(q) ||
            b.code.toLowerCase().includes(q) ||
            b.sector.toLowerCase().includes(q) ||
            b.zone.toLowerCase().includes(q)
        )
        .slice(0, 5),
    };
  }, [query, data.programs, data.projects, data.beneficiaries]);

  const hasResults =
    searchResults.programs.length +
      searchResults.projects.length +
      searchResults.beneficiaries.length >
    0;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-surface px-3 sm:px-4 h-[52px]">
      {/* Left: mobile menu + dynamic breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex md:hidden items-center justify-center rounded border border-border p-1.5 text-ink hover:bg-hover"
          aria-label="Ouvrir la navigation"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
          <Link
            to="/"
            className="hidden sm:inline text-ink-muted hover:text-ink whitespace-nowrap shrink-0"
          >
            ImpactOS
          </Link>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.to}>
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-ink-muted shrink-0" />
              {idx === breadcrumbs.length - 1 ? (
                <span className="font-medium text-ink truncate max-w-[180px] sm:max-w-[300px]">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.to}
                  className="text-ink-muted hover:text-ink truncate max-w-[150px]"
                >
                  {crumb.label}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right: global search, period selector, theme switch, notifications, avatar */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Global search */}
        <div className="relative hidden sm:block w-52 lg:w-68">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Rechercher programme, projet, bénéficiaire..."
            className="w-full rounded border border-border bg-canvas py-1.5 pl-8 pr-7 text-xs text-ink placeholder-ink-muted focus:border-primary focus:bg-surface focus:outline-none transition-colors"
            aria-label="Recherche globale"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSearchOpen(false);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              aria-label="Effacer la recherche"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {searchOpen && query.trim().length > 0 && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setSearchOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 mt-1.5 w-80 sm:w-96 rounded-md border border-border bg-surface shadow-lg z-20 max-h-96 overflow-y-auto p-1.5">
                {!hasResults ? (
                  <div className="px-3 py-6 text-center text-xs text-ink-muted">
                    Aucun résultat pour « {query} »
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {searchResults.programs.length > 0 && (
                      <div>
                        <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                          Programmes
                        </div>
                        {searchResults.programs.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              navigate(`/programmes/${p.id}`);
                              setSearchOpen(false);
                              setQuery('');
                            }}
                            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-hover"
                          >
                            <Layers className="h-3.5 w-3.5 text-primary shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-medium text-ink">
                                {p.name}
                              </div>
                              <div className="truncate text-[11px] text-ink-muted">
                                {p.code} · {p.manager}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.projects.length > 0 && (
                      <div>
                        <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                          Projets
                        </div>
                        {searchResults.projects.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              navigate(`/projets/${p.id}`);
                              setSearchOpen(false);
                              setQuery('');
                            }}
                            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-hover"
                          >
                            <FolderKanban className="h-3.5 w-3.5 text-accent shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-medium text-ink">
                                {p.name}
                              </div>
                              <div className="truncate text-[11px] text-ink-muted">
                                {p.code} · {p.zone}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.beneficiaries.length > 0 && (
                      <div>
                        <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                          Bénéficiaires
                        </div>
                        {searchResults.beneficiaries.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              navigate(`/beneficiaires/${b.id}`);
                              setSearchOpen(false);
                              setQuery('');
                            }}
                            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-hover"
                          >
                            <Users className="h-3.5 w-3.5 text-info shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-medium text-ink">
                                {b.name}
                              </div>
                              <div className="truncate text-[11px] text-ink-muted">
                                {b.category} · {b.zone}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Period selector */}
        <div className="hidden lg:flex items-center gap-1.5 rounded border border-border bg-canvas px-2 py-1.5">
          <Calendar className="h-3.5 w-3.5 text-ink-muted" />
          <select
            value={data.settings.activePeriod}
            onChange={(e) => setPeriodFilter(e.target.value as PeriodFilter)}
            className="bg-transparent text-xs font-medium text-ink focus:outline-none cursor-pointer"
            aria-label="Sélecteur de période"
          >
            {PERIOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-surface text-ink">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Light / Dark Mode Switch */}
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center justify-center gap-1.5 rounded border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-hover transition-colors whitespace-nowrap"
          aria-label={theme === 'dark' ? 'Passer au mode clair' : 'Passer au mode sombre'}
          title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5 text-primary" />
              <span className="hidden xl:inline">Clair</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-ink-muted" />
              <span className="hidden xl:inline">Sombre</span>
            </>
          )}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative inline-flex items-center justify-center rounded border border-border bg-surface p-1.5 text-ink hover:bg-hover transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-sm bg-[#B95E55] px-1 text-[10px] font-semibold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setNotifOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 mt-1.5 w-80 sm:w-96 rounded-md border border-border bg-surface shadow-lg z-20">
                <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-ink">
                    Alertes opérationnelles ({unreadCount} non lues)
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-medium text-primary hover:underline"
                    >
                      Tout marquer lu
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-border">
                  {data.notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-ink-muted">
                      Aucune notification en attente.
                    </div>
                  ) : (
                    data.notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          if (n.link) navigate(n.link);
                        }}
                        className={`w-full px-3.5 py-2.5 text-left hover:bg-hover transition-colors ${
                          n.read ? 'opacity-70' : 'bg-surface-secondary/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-ink">
                            {n.title}
                          </span>
                          <span className="text-[11px] text-ink-muted tabular-nums shrink-0">
                            {formatShortDateFR(n.date)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-ink-muted leading-snug">
                          {n.message}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Avatar shortcut */}
        <button
          type="button"
          onClick={() => navigate('/parametres')}
          className="rounded focus:outline-none focus:ring-2 focus:ring-primary"
          title={`${data.settings.userName} — ${data.settings.userRole}`}
          aria-label="Accéder aux paramètres du profil"
        >
          <UserAvatar size="sm" />
        </button>
      </div>
    </header>
  );
};
