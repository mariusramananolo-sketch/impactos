import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Edit3,
  Eye,
  FolderKanban,
  LayoutGrid,
  MapPin,
  Plus,
  Search,
  Table as TableIcon,
  Trash2,
} from 'lucide-react';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { Pagination } from '../../components/tables/Pagination';
import { useImpact } from '../../context/ImpactContext';
import { Project, ProjectStatus } from '../../types';
import { formatCompactMGA, formatMGA, formatShortDateFR } from '../../utils/formatters';
import { ProjectModal } from './ProjectModal';

type ViewMode = 'table' | 'cards' | 'calendar';

export const ProjectsListPage: React.FC = () => {
  const { data, addProject, updateProject, deleteProject } = useImpact();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const zones = useMemo(
    () => Array.from(new Set(data.projects.map((p) => p.zone))).sort(),
    [data.projects]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.projects.filter((p) => {
      if (programFilter !== 'all' && p.programId !== programFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (zoneFilter !== 'all' && p.zone !== zoneFilter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.manager.toLowerCase().includes(q) ||
          p.zone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data.projects, search, programFilter, statusFilter, zoneFilter]);

  const pageSize = 8;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const calendarGroups = useMemo(() => {
    const map = new Map<string, Project[]>();
    [...filtered]
      .sort((a, b) => a.endDate.localeCompare(b.endDate))
      .forEach((p) => {
        const d = new Date(p.endDate);
        const label = Number.isNaN(d.getTime())
          ? 'Sans date'
          : new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(d);
        const capLabel = label.charAt(0).toUpperCase() + label.slice(1);
        const list = map.get(capLabel) ?? [];
        list.push(p);
        map.set(capLabel, list);
      });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Projets
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Suivez l'exécution terrain, les zones d'intervention et la consommation opérationnelle des budgets.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center rounded-md border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-primary text-primary-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" />
              <span>Tableau</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'cards'
                  ? 'bg-primary text-primary-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Cartes</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'calendar'
                  ? 'bg-primary text-primary-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Échéancier</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Nouveau projet</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 rounded-lg border border-border bg-surface p-3.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Rechercher un projet, un code, une zone ou un responsable..."
            className="w-full rounded-md border border-border bg-canvas py-2 pl-9 pr-3 text-sm focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={programFilter}
            onChange={(e) => {
              setProgramFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            aria-label="Filtrer par programme"
          >
            <option value="all">Tous les programmes</option>
            {data.programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            aria-label="Filtrer par statut"
          >
            <option value="all">Tous les statuts</option>
            {(['En cours', 'Planifié', 'En retard', 'Suspendu', 'Terminé'] as ProjectStatus[]).map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              )
            )}
          </select>

          <select
            value={zoneFilter}
            onChange={(e) => {
              setZoneFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            aria-label="Filtrer par zone"
          >
            <option value="all">Toutes les zones</option>
            {zones.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Views */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Aucun projet trouvé"
          description="Modifiez vos filtres ou ajoutez un nouveau projet opérationnel."
          actionLabel="Nouveau projet"
          onAction={() => {
            setEditingProject(null);
            setModalOpen(true);
          }}
        />
      ) : viewMode === 'table' ? (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold text-ink-muted">
                  <th className="px-4 py-3">Projet & programme</th>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Responsable</th>
                  <th className="px-4 py-3">Échéance</th>
                  <th className="px-4 py-3 text-right">Budget suivi / Prévu</th>
                  <th className="px-4 py-3 w-36">Avancement</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginated.map((proj) => {
                  const prog = data.programs.find((p) => p.id === proj.programId);
                  return (
                    <tr key={proj.id} className="hover:bg-canvas/60 transition-colors">
                      <td className="px-4 py-3.5 max-w-xs">
                        <Link
                          to={`/projets/${proj.id}`}
                          className="font-medium text-ink hover:text-primary hover:underline block truncate"
                        >
                          {proj.name}
                        </Link>
                        <div className="text-xs text-ink-muted truncate">
                          {proj.code} · {prog?.name ?? 'Programme'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted">{proj.zone}</td>
                      <td className="px-4 py-3.5 text-xs text-ink whitespace-nowrap">
                        {proj.manager}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted tabular-nums whitespace-nowrap">
                        {formatShortDateFR(proj.endDate)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs tabular-nums whitespace-nowrap">
                        <div className="font-medium text-ink">
                          {formatCompactMGA(proj.budgetSpent)}
                        </div>
                        <div className="text-ink-muted">
                          sur {formatCompactMGA(proj.budgetPlanned)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <ProgressBar
                          value={proj.progress}
                          tone={proj.status === 'En retard' ? 'warning' : 'primary'}
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusIndicator status={proj.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/projets/${proj.id}`)}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-primary"
                            title="Consulter"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProject(proj);
                              setModalOpen(true);
                            }}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-ink"
                            title="Modifier"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(proj)}
                            className="rounded p-1.5 text-ink-muted hover:bg-[#B95E55]/10 hover:text-[#B95E55]"
                            title="Supprimer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards fallback inside table view */}
          <div className="md:hidden divide-y divide-border">
            {paginated.map((proj) => (
              <div key={proj.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      to={`/projets/${proj.id}`}
                      className="font-medium text-ink hover:underline"
                    >
                      {proj.name}
                    </Link>
                    <div className="text-xs text-ink-muted">
                      {proj.code} · {proj.zone}
                    </div>
                  </div>
                  <StatusIndicator status={proj.status} compact />
                </div>
                <ProgressBar value={proj.progress} />
                <div className="flex items-center justify-between text-xs text-ink-muted tabular-nums">
                  <span>{proj.manager}</span>
                  <span>Éch. {formatShortDateFR(proj.endDate)}</span>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((proj) => {
            const prog = data.programs.find((p) => p.id === proj.programId);
            return (
              <div
                key={proj.id}
                className="rounded-lg border border-border bg-surface p-4 flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs text-ink-muted">{proj.code}</span>
                    <StatusIndicator status={proj.status} compact />
                  </div>
                  <Link
                    to={`/projets/${proj.id}`}
                    className="block font-display text-base font-semibold text-ink hover:text-primary hover:underline"
                  >
                    {proj.name}
                  </Link>
                  <p className="text-xs text-ink-muted line-clamp-2">{proj.description}</p>
                </div>

                <div className="space-y-3 border-t border-border pt-3">
                  <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{proj.zone}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{prog?.name}</span>
                  </div>
                  <ProgressBar
                    value={proj.progress}
                    tone={proj.status === 'En retard' ? 'warning' : 'primary'}
                  />
                  <div className="flex items-center justify-between text-xs text-ink-muted tabular-nums">
                    <span>Dépensé : {formatMGA(proj.budgetSpent)}</span>
                    <span>Fin : {formatShortDateFR(proj.endDate)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {calendarGroups.map(([monthLabel, items]) => (
            <div
              key={monthLabel}
              className="rounded-lg border border-border bg-surface overflow-hidden"
            >
              <div className="border-b border-border bg-surface-secondary/60 px-4 py-2.5 text-xs font-semibold text-ink">
                Échéances — {monthLabel}
              </div>
              <div className="divide-y divide-border">
                {items.map((proj) => (
                  <div
                    key={proj.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3.5 hover:bg-canvas/60"
                  >
                    <div>
                      <Link
                        to={`/projets/${proj.id}`}
                        className="text-sm font-medium text-ink hover:text-primary hover:underline"
                      >
                        {proj.name}
                      </Link>
                      <div className="text-xs text-ink-muted">
                        {proj.zone} · {proj.manager} · Avancement {proj.progress} %
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-ink-muted tabular-nums">
                        {formatShortDateFR(proj.startDate)} → {formatShortDateFR(proj.endDate)}
                      </span>
                      <StatusIndicator status={proj.status} compact />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <ProjectModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialProject={editingProject}
        onSubmit={(values) => {
          if (editingProject) updateProject(editingProject.id, values);
          else addProject(values);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteProject(deleteTarget.id);
        }}
        title="Supprimer ce projet ?"
        message={`Êtes-vous sûr de vouloir supprimer le projet « ${deleteTarget?.name ?? ''} » ? Ses activités et tâches rattachées seront également retirées.`}
        confirmLabel="Supprimer définitivement"
      />
    </div>
  );
};
