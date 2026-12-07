import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  ArrowUpDown,
  Edit3,
  Eye,
  Layers,
  Plus,
  Search,
} from 'lucide-react';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { Pagination } from '../../components/tables/Pagination';
import { useImpact } from '../../context/ImpactContext';
import { Program, ProgramStatus } from '../../types';
import { getProgramProgress, getProgramProjects } from '../../utils/calculations';
import { formatMGA, formatShortDateFR } from '../../utils/formatters';
import { ProgramModal } from './ProgramModal';

type SortKey = 'name' | 'startDate' | 'budgetPlanned' | 'progress';

export const ProgramsListPage: React.FC = () => {
  const { data, addProgram, updateProgram, archiveProgram } = useImpact();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('tous_actifs');
  const [managerFilter, setManagerFilter] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('startDate');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Program | null>(null);

  const managers = useMemo(
    () => Array.from(new Set(data.programs.map((p) => p.manager))).sort(),
    [data.programs]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.programs
      .filter((p) => {
        if (statusFilter === 'tous_actifs' && p.status === 'Archivé') return false;
        if (statusFilter !== 'all' && statusFilter !== 'tous_actifs' && p.status !== statusFilter)
          return false;
        if (managerFilter !== 'all' && p.manager !== managerFilter) return false;
        if (q) {
          return (
            p.name.toLowerCase().includes(q) ||
            p.code.toLowerCase().includes(q) ||
            p.manager.toLowerCase().includes(q) ||
            p.sector.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .map((p) => ({
        program: p,
        projectsCount: getProgramProjects(p.id, data.projects).length,
        progress: getProgramProgress(p, data.projects),
      }))
      .sort((a, b) => {
        let cmp = 0;
        if (sortKey === 'name') cmp = a.program.name.localeCompare(b.program.name);
        else if (sortKey === 'startDate')
          cmp = a.program.startDate.localeCompare(b.program.startDate);
        else if (sortKey === 'budgetPlanned')
          cmp = a.program.budgetPlanned - b.program.budgetPlanned;
        else if (sortKey === 'progress') cmp = a.progress - b.progress;
        return sortAsc ? cmp : -cmp;
      });
  }, [data.programs, data.projects, search, statusFilter, managerFilter, sortKey, sortAsc]);

  const pageSize = 8;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Programmes
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Pilotez les cadres globaux d'intervention, leurs budgets prévisionnels et les projets rattachés.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProgram(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Nouveau programme</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 rounded-lg border border-border bg-surface p-3.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Rechercher par nom, code, secteur ou responsable..."
            className="w-full rounded-md border border-border bg-canvas py-2 pl-9 pr-3 text-sm text-ink placeholder-ink-muted focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            aria-label="Filtrer par statut"
          >
            <option value="tous_actifs">Tous sauf archivés</option>
            <option value="all">Tous les statuts</option>
            {(['En cours', 'Planifié', 'En pause', 'Terminé', 'Archivé'] as ProgramStatus[]).map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              )
            )}
          </select>

          <select
            value={managerFilter}
            onChange={(e) => {
              setManagerFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            aria-label="Filtrer par responsable"
          >
            <option value="all">Tous les responsables</option>
            {managers.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table / Empty State */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Aucun programme ne correspond aux critères"
          description="Ajustez vos filtres ou créez un nouveau programme pour structurer vos opérations."
          actionLabel="Créer un programme"
          onAction={() => {
            setEditingProgram(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold text-ink-muted">
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-ink"
                    >
                      <span>Nom du programme</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Responsable</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('startDate')}
                      className="inline-flex items-center gap-1 hover:text-ink"
                    >
                      <span>Période</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Projets</th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('budgetPlanned')}
                      className="inline-flex items-center gap-1 hover:text-ink ml-auto"
                    >
                      <span>Budget prévisionnel</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 w-36">
                    <button
                      type="button"
                      onClick={() => toggleSort('progress')}
                      className="inline-flex items-center gap-1 hover:text-ink"
                    >
                      <span>Progression</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginated.map(({ program, projectsCount, progress }) => (
                  <tr key={program.id} className="hover:bg-canvas/60 transition-colors">
                    <td className="px-4 py-3.5 max-w-xs">
                      <Link
                        to={`/programmes/${program.id}`}
                        className="font-medium text-ink hover:text-primary hover:underline block truncate"
                      >
                        {program.name}
                      </Link>
                      <div className="text-xs text-ink-muted">
                        {program.code} · {program.sector}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-ink whitespace-nowrap">
                      {program.manager}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-muted tabular-nums whitespace-nowrap">
                      <div>{formatShortDateFR(program.startDate)}</div>
                      <div>au {formatShortDateFR(program.endDate)}</div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium text-ink tabular-nums">
                      {projectsCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium text-ink tabular-nums whitespace-nowrap">
                      {formatMGA(program.budgetPlanned)}
                    </td>
                    <td className="px-4 py-3.5">
                      <ProgressBar value={progress} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusIndicator status={program.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => navigate(`/programmes/${program.id}`)}
                          className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-primary"
                          title="Consulter la fiche"
                          aria-label="Consulter la fiche"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProgram(program);
                            setModalOpen(true);
                          }}
                          className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-ink"
                          title="Modifier"
                          aria-label="Modifier"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        {program.status !== 'Archivé' && (
                          <button
                            type="button"
                            onClick={() => setArchiveTarget(program)}
                            className="rounded p-1.5 text-ink-muted hover:bg-[#B95E55]/10 hover:text-[#B95E55]"
                            title="Archiver"
                            aria-label="Archiver"
                          >
                            <Archive className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-border">
            {paginated.map(({ program, projectsCount, progress }) => (
              <div key={program.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to={`/programmes/${program.id}`}
                      className="font-medium text-ink hover:underline block"
                    >
                      {program.name}
                    </Link>
                    <div className="text-xs text-ink-muted">
                      {program.code} · {program.manager}
                    </div>
                  </div>
                  <StatusIndicator status={program.status} compact />
                </div>
                <ProgressBar value={progress} />
                <div className="flex items-center justify-between text-xs text-ink-muted tabular-nums">
                  <span>{projectsCount} projets</span>
                  <span>{formatMGA(program.budgetPlanned)}</span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Link
                    to={`/programmes/${program.id}`}
                    className="flex-1 rounded border border-border py-1.5 text-center text-xs font-medium text-ink"
                  >
                    Consulter
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProgram(program);
                      setModalOpen(true);
                    }}
                    className="flex-1 rounded border border-border py-1.5 text-xs font-medium text-ink"
                  >
                    Modifier
                  </button>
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
      )}

      <ProgramModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialProgram={editingProgram}
        onSubmit={(values) => {
          if (editingProgram) {
            updateProgram(editingProgram.id, values);
          } else {
            addProgram(values);
          }
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) archiveProgram(archiveTarget.id);
        }}
        title="Archiver ce programme ?"
        message={`Le programme « ${archiveTarget?.name ?? ''} » passera au statut Archivé. Ses projets et données associées resteront consultables dans les historiques.`}
        confirmLabel="Archiver le programme"
        variant="warning"
      />
    </div>
  );
};
