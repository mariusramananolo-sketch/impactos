import React, { useMemo, useState } from 'react';
import {
  Edit3,
  Plus,
  PlusCircle,
  Search,
  Target,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { useImpact } from '../../context/ImpactContext';
import { Indicator } from '../../types';
import {
  getGlobalObjectiveAttainment,
  getIndicatorAttainment,
  getIndicatorLatestValue,
} from '../../utils/calculations';
import { formatNumberFR } from '../../utils/formatters';
import { IndicatorModal, MeasurementModal } from './IndicatorModal';

export const IndicatorsPage: React.FC = () => {
  const {
    data,
    addIndicator,
    updateIndicator,
    addIndicatorMeasurement,
    deleteIndicator,
  } = useImpact();

  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('all');
  const [selectedChartIndicatorId, setSelectedChartIndicatorId] = useState<string>(
    data.indicators[0]?.id ?? ''
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Indicator | null>(null);
  const [measureTarget, setMeasureTarget] = useState<Indicator | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Indicator | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.indicators.filter((ind) => {
      if (programFilter !== 'all' && ind.programId !== programFilter) return false;
      if (q) {
        return (
          ind.name.toLowerCase().includes(q) ||
          ind.code.toLowerCase().includes(q) ||
          ind.collector.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data.indicators, search, programFilter]);

  const targetVsActualData = useMemo(
    () =>
      filtered.map((ind) => ({
        code: ind.code,
        name: ind.name,
        Initial: ind.initialValue,
        Actuel: getIndicatorLatestValue(ind),
        Objectif: ind.targetValue,
      })),
    [filtered]
  );

  const activeChartIndicator = useMemo(
    () =>
      data.indicators.find((i) => i.id === selectedChartIndicatorId) ??
      filtered[0] ??
      data.indicators[0],
    [data.indicators, filtered, selectedChartIndicatorId]
  );

  const timeSeriesData = useMemo(() => {
    if (!activeChartIndicator) return [];
    const sorted = [...activeChartIndicator.measurements].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    return sorted.map((m) => ({
      period: m.period,
      valeur: m.value,
      cible: activeChartIndicator.targetValue,
    }));
  }, [activeChartIndicator]);

  const globalAttainment = useMemo(
    () => getGlobalObjectiveAttainment(filtered),
    [filtered]
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Indicateurs et suivi des résultats
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Comparez les objectifs définis aux résultats réellement mesurés et enregistrez de nouvelles valeurs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Nouvel indicateur</span>
        </button>
      </div>

      {/* Filters & Summary Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center rounded-lg border border-border bg-surface p-3.5">
        <div className="lg:col-span-5 relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un indicateur, un code ou un responsable..."
            className="w-full rounded-md border border-border bg-canvas py-2 pl-9 pr-3 text-sm focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>
        <div className="lg:col-span-4">
          <select
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            aria-label="Filtrer par programme"
          >
            <option value="all">Tous les programmes</option>
            {data.programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-3 text-xs border-t lg:border-t-0 pt-2 lg:pt-0 border-border">
          <span className="text-ink-muted">Taux moyen d'atteinte :</span>
          <span className="font-display text-base font-bold text-primary tabular-nums">
            {globalAttainment} %
          </span>
        </div>
      </div>

      {/* Charts: Objectif vs Résultat & Évolution temporelle */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <section className="lg:col-span-7 rounded-lg border border-border bg-surface p-4">
            <h2 className="font-display text-base font-semibold text-ink">
              Objectif versus résultat actuel
            </h2>
            <p className="text-xs text-ink-muted mb-4">
              Comparaison directe des valeurs mesurées face aux cibles par indicateur
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={targetVsActualData} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="code"
                    tick={{ fill: 'var(--text-ink)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--chart-grid)' }}
                    tickLine={false}
                  />
                  <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--chart-tooltip-bg)',
                      borderColor: 'var(--border-edge)',
                      color: 'var(--text-ink)',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Actuel" fill="var(--brand)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Objectif" fill="#C18A55" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-5 rounded-lg border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-base font-semibold text-ink">
                  Évolution temporelle
                </h2>
                <p className="text-xs text-ink-muted">
                  Historique des relevés enregistrés
                </p>
              </div>
              <select
                value={activeChartIndicator?.id ?? ''}
                onChange={(e) => setSelectedChartIndicatorId(e.target.value)}
                className="max-w-[170px] rounded border border-border bg-canvas px-2 py-1 text-xs font-medium text-ink focus:outline-none"
                aria-label="Choisir l'indicateur à tracer"
              >
                {data.indicators.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.code} · {ind.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeSeriesData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="period"
                    tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--chart-grid)' }}
                  />
                  <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--chart-tooltip-bg)',
                      borderColor: 'var(--border-edge)',
                      color: 'var(--text-ink)',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="valeur"
                    name="Résultat mesuré"
                    stroke="var(--brand)"
                    strokeWidth={2.2}
                    dot={{ r: 3.5, fill: 'var(--brand)' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="cible"
                    name="Objectif cible"
                    stroke="#C18A55"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}

      {/* Indicators Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Aucun indicateur trouvé"
          description="Ajoutez un indicateur pour suivre l'atteinte de vos objectifs."
          actionLabel="Nouvel indicateur"
          onAction={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold text-ink-muted">
                  <th className="px-4 py-3">Indicateur</th>
                  <th className="px-4 py-3">Programme / Projet</th>
                  <th className="px-4 py-3 text-right">Initiale</th>
                  <th className="px-4 py-3 text-right">Actuelle</th>
                  <th className="px-4 py-3 text-right">Objectif</th>
                  <th className="px-4 py-3 w-36">Atteinte</th>
                  <th className="px-4 py-3">Période / Collecte</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filtered.map((ind) => {
                  const prog = data.programs.find((p) => p.id === ind.programId);
                  const proj = data.projects.find((p) => p.id === ind.projectId);
                  const latest = getIndicatorLatestValue(ind);
                  const rate = getIndicatorAttainment(ind);
                  const lastPeriod =
                    ind.measurements[ind.measurements.length - 1]?.period ?? 'Initiale';
                  return (
                    <tr key={ind.id} className="hover:bg-canvas/60 transition-colors">
                      <td className="px-4 py-3.5 max-w-xs">
                        <div className="font-medium text-ink">
                          <span className="font-mono text-xs text-ink-muted mr-1.5">
                            {ind.code}
                          </span>
                          {ind.name}
                        </div>
                        <div className="text-xs text-ink-muted line-clamp-1">
                          {ind.definition}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 max-w-[200px]">
                        <div className="text-xs font-medium text-ink truncate">
                          {prog?.name ?? '—'}
                        </div>
                        <div className="text-[11px] text-ink-muted truncate">
                          {proj ? proj.name : 'Niveau programme'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs text-ink-muted tabular-nums">
                        {formatNumberFR(ind.initialValue)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-ink tabular-nums">
                        {formatNumberFR(latest)}{' '}
                        <span className="text-[11px] font-normal text-ink-muted">
                          {ind.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs text-ink tabular-nums">
                        {formatNumberFR(ind.targetValue)}
                      </td>
                      <td className="px-4 py-3.5">
                        <ProgressBar
                          value={rate}
                          tone={rate >= 80 ? 'success' : rate >= 50 ? 'primary' : 'warning'}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted">
                        <div className="font-medium text-ink">
                          {lastPeriod} · {ind.frequency}
                        </div>
                        <div className="truncate max-w-[140px]">{ind.collector}</div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setMeasureTarget(ind)}
                            className="inline-flex items-center gap-1 rounded border border-primary/30 bg-primary/5 px-2 py-1 text-xs font-medium text-primary hover:bg-primary hover:text-primary-ink transition-colors"
                            title="Saisir une nouvelle mesure"
                          >
                            <PlusCircle className="h-3.5 w-3.5" />
                            <span>Mesure</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(ind);
                              setModalOpen(true);
                            }}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-ink"
                            title="Modifier"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(ind)}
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
            {filtered.map((ind) => {
              const latest = getIndicatorLatestValue(ind);
              const rate = getIndicatorAttainment(ind);
              return (
                <div key={ind.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs text-ink-muted">{ind.code}</div>
                      <div className="font-medium text-sm text-ink">{ind.name}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMeasureTarget(ind)}
                      className="rounded border border-primary px-2 py-1 text-xs font-medium text-primary"
                    >
                      + Mesure
                    </button>
                  </div>
                  <div className="text-xs text-ink-muted tabular-nums">
                    Actuel : <strong className="text-ink">{latest}</strong> / Cible :{' '}
                    {ind.targetValue} {ind.unit}
                  </div>
                  <ProgressBar value={rate} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      <IndicatorModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialIndicator={editing}
        onSubmit={(values) => {
          if (editing) updateIndicator(editing.id, values);
          else addIndicator(values);
        }}
      />

      <MeasurementModal
        isOpen={Boolean(measureTarget)}
        onClose={() => setMeasureTarget(null)}
        indicator={measureTarget}
        onSubmit={(indId, values) => addIndicatorMeasurement(indId, values)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteIndicator(deleteTarget.id);
        }}
        title="Supprimer cet indicateur ?"
        message={`Confirmez-vous la suppression de « ${deleteTarget?.name ?? ''} » et de son historique de mesures ?`}
        confirmLabel="Supprimer"
      />
    </div>
  );
};
