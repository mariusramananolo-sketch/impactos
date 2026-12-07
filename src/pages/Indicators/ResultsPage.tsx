import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { useImpact } from '../../context/ImpactContext';
import {
  getGlobalObjectiveAttainment,
  getIndicatorAttainment,
  getProgramProgress,
  getProgramSpent,
} from '../../utils/calculations';
import { formatCompactMGA, formatMGA } from '../../utils/formatters';

export const ResultsPage: React.FC = () => {
  const { data } = useImpact();

  const programComparison = useMemo(() => {
    return data.programs
      .filter((p) => p.status !== 'Archivé')
      .map((prog) => {
        const projs = data.projects.filter((pr) => pr.programId === prog.id);
        const acts = data.activities.filter((a) => a.programId === prog.id);
        const realizedActs = acts.filter((a) => a.status === 'Réalisée').length;
        const bens = data.beneficiaries.filter(
          (b) => b.status !== 'Archivé' && b.programIds.includes(prog.id)
        ).length;
        const inds = data.indicators.filter((i) => i.programId === prog.id);
        const attainment = getGlobalObjectiveAttainment(inds);
        const progress = getProgramProgress(prog, data.projects);
        const spent = getProgramSpent(prog.id, data.projects);

        return {
          id: prog.id,
          code: prog.code,
          name: prog.name,
          status: prog.status,
          projectsCount: projs.length,
          activitiesRealized: realizedActs,
          activitiesTotal: acts.length,
          beneficiariesCount: bens,
          attainment,
          progress,
          budgetPlanned: prog.budgetPlanned,
          budgetSpent: spent,
        };
      });
  }, [data]);

  const projectComparison = useMemo(() => {
    return data.projects.map((proj) => {
      const prog = data.programs.find((p) => p.id === proj.programId);
      const inds = data.indicators.filter((i) => i.projectId === proj.id);
      const attainment =
        inds.length > 0
          ? Math.round(
              inds.reduce((acc, i) => acc + Math.min(100, getIndicatorAttainment(i)), 0) /
                inds.length
            )
          : proj.progress;
      const actCount = data.activities.filter(
        (a) => a.projectId === proj.id && a.status === 'Réalisée'
      ).length;
      return {
        id: proj.id,
        code: proj.code,
        name: proj.name,
        programName: prog?.name ?? '—',
        zone: proj.zone,
        status: proj.status,
        progress: proj.progress,
        attainment,
        actCount,
        budgetPlanned: proj.budgetPlanned,
        budgetSpent: proj.budgetSpent,
      };
    });
  }, [data]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Résultats & performance comparée
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Analyse consolidée par programme et comparaison opérationnelle entre projets à partir des données actives.
          </p>
        </div>
        <Link
          to="/rapports"
          className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-ink hover:bg-primary-hover whitespace-nowrap shrink-0"
        >
          Exporter un rapport
        </Link>
      </div>

      {/* Charts: Program comparison & Project comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-lg border border-border bg-surface p-4">
          <h2 className="font-display text-base font-semibold text-ink">
            Performance par programme
          </h2>
          <p className="text-xs text-ink-muted mb-4">
            Comparaison entre avancement des projets et atteinte des indicateurs (%)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={programComparison} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="code"
                  tick={{ fill: 'var(--text-ink)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--chart-grid)' }}
                />
                <YAxis domain={[0, 100]} unit=" %" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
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
                <Bar dataKey="progress" name="Avancement projets (%)" fill="var(--brand)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="attainment" name="Atteinte indicateurs (%)" fill="#C18A55" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-lg border border-border bg-surface p-4">
          <h2 className="font-display text-base font-semibold text-ink">
            Comparaison entre projets
          </h2>
          <p className="text-xs text-ink-muted mb-4">
            Niveau d'exécution opérationnelle des projets actifs (%)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={projectComparison}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="code"
                  tick={{ fill: 'var(--text-ink)', fontSize: 10 }}
                  axisLine={{ stroke: 'var(--chart-grid)' }}
                />
                <YAxis domain={[0, 100]} unit=" %" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--chart-tooltip-bg)',
                    borderColor: 'var(--border-edge)',
                    color: 'var(--text-ink)',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="progress" name="Avancement (%)" fill="#5483A2" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Program Summary Matrix */}
      <section className="rounded-lg border border-border bg-surface overflow-hidden">
        <div className="border-b border-border px-4 py-3.5">
          <h2 className="font-display text-base font-semibold text-ink">
            Synthèse des résultats par programme
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold text-ink-muted">
                <th className="px-4 py-3">Programme</th>
                <th className="px-4 py-3 text-right">Projets</th>
                <th className="px-4 py-3 text-right">Bénéficiaires</th>
                <th className="px-4 py-3 text-right">Activités réalisées</th>
                <th className="px-4 py-3 text-right">Budget consommé</th>
                <th className="px-4 py-3 w-36">Atteinte objectifs</th>
                <th className="px-4 py-3">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {programComparison.map((row) => (
                <tr key={row.id} className="hover:bg-canvas/60">
                  <td className="px-4 py-3.5">
                    <Link
                      to={`/programmes/${row.id}`}
                      className="font-medium text-ink hover:text-primary hover:underline"
                    >
                      {row.name}
                    </Link>
                    <div className="text-xs font-mono text-ink-muted">{row.code}</div>
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">{row.projectsCount}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums">{row.beneficiariesCount}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {row.activitiesRealized} / {row.activitiesTotal}
                  </td>
                  <td className="px-4 py-3.5 text-right text-xs tabular-nums whitespace-nowrap">
                    <div className="font-medium text-ink">
                      {formatCompactMGA(row.budgetSpent)}
                    </div>
                    <div className="text-ink-muted">/ {formatCompactMGA(row.budgetPlanned)}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <ProgressBar value={row.attainment} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusIndicator status={row.status} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Project Comparison Table */}
      <section className="rounded-lg border border-border bg-surface overflow-hidden">
        <div className="border-b border-border px-4 py-3.5">
          <h2 className="font-display text-base font-semibold text-ink">
            Comparatif opérationnel des projets
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold text-ink-muted">
                <th className="px-4 py-3">Projet</th>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3 text-right">Activités réalisées</th>
                <th className="px-4 py-3 text-right">Dépenses suivies</th>
                <th className="px-4 py-3 w-36">Avancement</th>
                <th className="px-4 py-3">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {projectComparison.map((p) => (
                <tr key={p.id} className="hover:bg-canvas/60">
                  <td className="px-4 py-3">
                    <Link
                      to={`/projets/${p.id}`}
                      className="font-medium text-ink hover:text-primary hover:underline"
                    >
                      {p.name}
                    </Link>
                    <div className="text-xs text-ink-muted">{p.programName}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{p.zone}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{p.actCount}</td>
                  <td className="px-4 py-3 text-right text-xs tabular-nums whitespace-nowrap">
                    {formatMGA(p.budgetSpent)}
                  </td>
                  <td className="px-4 py-3">
                    <ProgressBar value={p.progress} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusIndicator status={p.status} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
