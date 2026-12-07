import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Plus,
  Search,
  Table as TableIcon,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { Modal } from '../../components/forms/Modal';
import { Pagination } from '../../components/tables/Pagination';
import { useImpact } from '../../context/ImpactContext';
import { Activity, ActivityStatus, ActivityType } from '../../types';
import { formatDateFR, formatShortDateFR } from '../../utils/formatters';
import { ActivityModal } from './ActivityModal';

type ViewMode = 'table' | 'calendar';

export const ActivitiesPage: React.FC = () => {
  const { data, addActivity, updateActivity, updateActivityStatus, deleteActivity } =
    useImpact();

  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [programFilter, setProgramFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  // Calendar month state (defaults to December 2026 matching seed context)
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // 0-indexed: 11 = December

  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [detailActivity, setDetailActivity] = useState<Activity | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Activity | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.activities]
      .filter((a) => {
        if (typeFilter !== 'all' && a.type !== typeFilter) return false;
        if (programFilter !== 'all' && a.programId !== programFilter) return false;
        if (statusFilter !== 'all' && a.status !== statusFilter) return false;
        if (q) {
          return (
            a.title.toLowerCase().includes(q) ||
            a.location.toLowerCase().includes(q) ||
            a.manager.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [data.activities, search, typeFilter, programFilter, statusFilter]);

  const pageSize = 10;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: { day: number | null; iso?: string; items: Activity[] }[] = [];

    for (let i = 0; i < startWeekday; i++) {
      cells.push({ day: null, items: [] });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(calMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const iso = `${calYear}-${mm}-${dd}`;
      const items = filtered.filter((a) => a.date === iso);
      cells.push({ day: d, iso, items });
    }
    return cells;
  }, [calYear, calMonth, filtered]);

  const monthTitle = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(calYear, calMonth, 1));

  const shiftMonth = (delta: number) => {
    const next = new Date(calYear, calMonth + delta, 1);
    setCalYear(next.getFullYear());
    setCalMonth(next.getMonth());
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Activités
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Planifiez et suivez les ateliers, visites de terrain, coachings et actions opérationnelles.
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
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'calendar'
                  ? 'bg-primary text-primary-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              <span>Calendrier</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingActivity(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Nouvelle activité</span>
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
            placeholder="Rechercher par intitulé, lieu ou responsable..."
            className="w-full rounded-md border border-border bg-canvas py-2 pl-9 pr-3 text-sm focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            aria-label="Filtrer par type"
          >
            <option value="all">Tous les types</option>
            {(
              [
                'Atelier de formation',
                'Séance de coaching',
                'Visite de terrain',
                'Réunion de coordination',
                'Campagne de sensibilisation',
                'Accompagnement individuel',
              ] as ActivityType[]
            ).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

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
            {(['Planifiée', 'En cours', 'Réalisée', 'Annulée'] as ActivityStatus[]).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table or Calendar */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title="Aucune activité trouvée"
          description="Aucun enregistrement ne correspond à votre sélection."
          actionLabel="Planifier une activité"
          onAction={() => {
            setEditingActivity(null);
            setModalOpen(true);
          }}
        />
      ) : viewMode === 'table' ? (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold text-ink-muted">
                  <th className="px-4 py-3">Activité & type</th>
                  <th className="px-4 py-3">Projet / Programme</th>
                  <th className="px-4 py-3">Date & lieu</th>
                  <th className="px-4 py-3 text-right">Participants</th>
                  <th className="px-4 py-3">Statut rapide</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginated.map((act) => {
                  const prog = data.programs.find((p) => p.id === act.programId);
                  const proj = data.projects.find((p) => p.id === act.projectId);
                  return (
                    <tr key={act.id} className="hover:bg-canvas/60 transition-colors">
                      <td className="px-4 py-3.5 max-w-xs">
                        <button
                          type="button"
                          onClick={() => setDetailActivity(act)}
                          className="text-left font-medium text-ink hover:text-primary hover:underline block truncate max-w-full"
                        >
                          {act.title}
                        </button>
                        <div className="text-xs text-ink-muted">
                          {act.type} · {act.manager}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 max-w-[220px]">
                        <div className="text-xs font-medium text-ink truncate">
                          {proj?.name ?? '—'}
                        </div>
                        <div className="text-[11px] text-ink-muted truncate">
                          {prog?.name ?? '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted">
                        <div className="font-medium text-ink tabular-nums">
                          {formatShortDateFR(act.date)}
                        </div>
                        <div>{act.location}</div>
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs font-medium text-ink tabular-nums">
                        {act.beneficiaryIds.length}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={act.status}
                          onChange={(e) =>
                            updateActivityStatus(act.id, e.target.value as ActivityStatus)
                          }
                          aria-label={`Changer le statut de ${act.title}`}
                          className="rounded border border-border bg-surface px-2 py-1 text-xs font-medium text-ink focus:border-primary focus:outline-none"
                        >
                          {(['Planifiée', 'En cours', 'Réalisée', 'Annulée'] as ActivityStatus[]).map(
                            (s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailActivity(act)}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-primary"
                            title="Détails"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingActivity(act);
                              setModalOpen(true);
                            }}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-ink"
                            title="Modifier"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(act)}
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

          <div className="md:hidden divide-y divide-border">
            {paginated.map((act) => (
              <div key={act.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailActivity(act)}
                    className="text-left font-medium text-ink"
                  >
                    {act.title}
                  </button>
                  <StatusIndicator status={act.status} compact />
                </div>
                <div className="text-xs text-ink-muted">
                  {act.type} · {formatShortDateFR(act.date)} · {act.location}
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
      ) : (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
            <h2 className="font-display text-base font-semibold text-ink capitalize">
              {monthTitle}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="rounded border border-border p-1.5 hover:bg-surface-secondary"
                aria-label="Mois précédent"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setCalYear(2026);
                  setCalMonth(11);
                }}
                className="rounded border border-border px-2.5 py-1 text-xs font-medium hover:bg-surface-secondary"
              >
                Déc. 2026
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="rounded border border-border p-1.5 hover:bg-surface-secondary"
                aria-label="Mois suivant"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-border bg-surface-secondary/60 text-center text-[11px] font-semibold text-ink-muted">
            {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-border">
            {calendarDays.map((cell, idx) => (
              <div
                key={idx}
                className={`min-h-[96px] p-1.5 ${
                  cell.day === null ? 'bg-canvas/60' : 'bg-surface'
                }`}
              >
                {cell.day !== null && (
                  <>
                    <div className="text-[11px] font-medium text-ink-muted tabular-nums mb-1">
                      {cell.day}
                    </div>
                    <div className="space-y-1">
                      {cell.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setDetailActivity(item)}
                          className="w-full text-left rounded bg-primary/10 border border-primary/20 px-1.5 py-1 text-[11px] font-medium text-primary hover:bg-primary hover:text-primary-ink transition-colors truncate"
                          title={item.title}
                        >
                          {item.title}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={Boolean(detailActivity)}
        onClose={() => setDetailActivity(null)}
        title={detailActivity?.title ?? ''}
        subtitle={
          detailActivity
            ? `${detailActivity.type} · ${formatDateFR(detailActivity.date)} · ${detailActivity.location}`
            : undefined
        }
        size="md"
        footer={
          detailActivity && (
            <>
              <button
                type="button"
                onClick={() => {
                  const target = detailActivity;
                  setDetailActivity(null);
                  setEditingActivity(target);
                  setModalOpen(true);
                }}
                className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-secondary"
              >
                Modifier
              </button>
              <button
                type="button"
                onClick={() => setDetailActivity(null)}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
              >
                Fermer
              </button>
            </>
          )
        }
      >
        {detailActivity && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink-muted">
                Responsable : <strong className="text-ink">{detailActivity.manager}</strong>
              </span>
              <StatusIndicator status={detailActivity.status} />
            </div>
            <p className="text-ink leading-relaxed">
              {detailActivity.description || 'Aucune description complémentaire.'}
            </p>
            {detailActivity.observedResults && (
              <div className="rounded-md border border-primary/25 bg-primary/5 p-3">
                <div className="text-xs font-semibold text-primary">Résultats observés</div>
                <p className="mt-1 text-xs text-ink">{detailActivity.observedResults}</p>
              </div>
            )}
            <div>
              <div className="text-xs font-semibold text-ink-muted mb-1.5">
                Bénéficiaires associés ({detailActivity.beneficiaryIds.length})
              </div>
              {detailActivity.beneficiaryIds.length === 0 ? (
                <p className="text-xs text-ink-muted">Aucun bénéficiaire rattaché.</p>
              ) : (
                <ul className="divide-y divide-border border border-border rounded-md">
                  {detailActivity.beneficiaryIds.map((bid) => {
                    const ben = data.beneficiaries.find((b) => b.id === bid);
                    if (!ben) return null;
                    return (
                      <li key={bid} className="px-3 py-2 flex items-center justify-between text-xs">
                        <Link
                          to={`/beneficiaires/${ben.id}`}
                          onClick={() => setDetailActivity(null)}
                          className="font-medium text-primary hover:underline"
                        >
                          {ben.name}
                        </Link>
                        <span className="text-ink-muted">{ben.category}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            {detailActivity.evidenceRef && (
              <div className="text-xs text-ink-muted">
                Pièce justificative : <span className="font-mono">{detailActivity.evidenceRef}</span>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ActivityModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialActivity={editingActivity}
        onSubmit={(values) => {
          if (editingActivity) updateActivity(editingActivity.id, values);
          else addActivity(values);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteActivity(deleteTarget.id);
        }}
        title="Supprimer cette activité ?"
        message={`Confirmez-vous la suppression de l'activité « ${deleteTarget?.title ?? ''} » ?`}
        confirmLabel="Supprimer"
      />
    </div>
  );
};
