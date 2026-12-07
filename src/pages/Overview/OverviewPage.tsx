import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FolderKanban,
  Layers,
  Target,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { useImpact } from '../../context/ImpactContext';
import {
  filterByPeriod,
  getActivityStatusBreakdown,
  getGlobalObjectiveAttainment,
  getIndicatorAttainment,
  getIndicatorLatestValue,
  getMonthlyBeneficiaryEvolution,
  getProgramProgress,
} from '../../utils/calculations';
import { formatCompactMGA, formatShortDateFR } from '../../utils/formatters';

const STATUS_CHART_COLORS: Record<string, string> = {
  Réalisée: '#39815F',
  'En cours': '#5483A2',
  Planifiée: '#C18A55',
  Annulée: '#B95E55',
};

export const OverviewPage: React.FC = () => {
  const { data } = useImpact();
  const navigate = useNavigate();
  const period = data.settings.activePeriod;

  const metrics = useMemo(() => {
    const activePrograms = data.programs.filter((p) => p.status === 'En cours');
    const activeProjects = data.projects.filter(
      (p) => p.status === 'En cours' || p.status === 'En retard'
    );
    const delayedProjects = data.projects.filter((p) => p.status === 'En retard');
    const activeBeneficiaries = data.beneficiaries.filter(
      (b) => b.status !== 'Archivé'
    );
    const periodActivities = data.activities.filter((a) =>
      filterByPeriod(a.date, period)
    );
    const realizedActivities = periodActivities.filter(
      (a) => a.status === 'Réalisée'
    );
    const globalAttainment = getGlobalObjectiveAttainment(data.indicators);
    const totalBudgetPlanned = data.programs
      .filter((p) => p.status !== 'Archivé')
      .reduce((acc, p) => acc + p.budgetPlanned, 0);

    return {
      activeProgramsCount: activePrograms.length,
      totalProgramsCount: data.programs.filter((p) => p.status !== 'Archivé').length,
      activeProjectsCount: activeProjects.length,
      delayedProjectsCount: delayedProjects.length,
      beneficiariesCount: activeBeneficiaries.length,
      realizedActivitiesCount: realizedActivities.length,
      periodActivitiesCount: periodActivities.length,
      globalAttainment,
      totalBudgetPlanned,
    };
  }, [data, period]);

  const beneficiaryEvolution = useMemo(
    () => getMonthlyBeneficiaryEvolution(data.beneficiaries, period),
    [data.beneficiaries, period]
  );

  const programProgressData = useMemo(
    () =>
      data.programs
        .filter((p) => p.status !== 'Archivé')
        .map((p) => ({
          id: p.id,
          code: p.code,
          name: p.name,
          progress: getProgramProgress(p, data.projects),
          status: p.status,
          budget: p.budgetPlanned,
        })),
    [data.programs, data.projects]
  );

  const activityBreakdown = useMemo(() => {
    const filtered = data.activities.filter((a) => filterByPeriod(a.date, period));
    return getActivityStatusBreakdown(filtered);
  }, [data.activities, period]);

  const indicatorChartData = useMemo(
    () =>
      data.indicators.slice(0, 6).map((ind) => ({
        code: ind.code,
        name: ind.name,
        cible: ind.targetValue,
        actuel: getIndicatorLatestValue(ind),
        taux: getIndicatorAttainment(ind),
      })),
    [data.indicators]
  );

  const recentActivities = useMemo(
    () =>
      [...data.activities]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    [data.activities]
  );

  const followUpItems = useMemo(() => {
    const delayed = data.projects
      .filter((p) => p.status === 'En retard')
      .map((p) => ({
        id: `prj-${p.id}`,
        kind: 'Projet en retard' as const,
        title: p.name,
        meta: `${p.zone} · Échéance ${formatShortDateFR(p.endDate)}`,
        status: p.status,
        link: `/projets/${p.id}`,
      }));

    const upcomingTasks = data.tasks
      .filter((t) => t.status !== 'Terminée')
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 4)
      .map((t) => ({
        id: `tsk-${t.id}`,
        kind: 'Tâche en attente' as const,
        title: t.title,
        meta: `${t.assignee} · Échéance ${formatShortDateFR(t.dueDate)}`,
        status: t.priority,
        link: '/taches',
      }));

    const upcomingActivities = data.activities
      .filter((a) => a.status === 'Planifiée' || a.status === 'En cours')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 3)
      .map((a) => ({
        id: `act-${a.id}`,
        kind: 'Échéance activité' as const,
        title: a.title,
        meta: `${a.location} · ${formatShortDateFR(a.date)}`,
        status: a.status,
        link: '/activites',
      }));

    return [...delayed, ...upcomingTasks, ...upcomingActivities].slice(0, 7);
  }, [data.projects, data.tasks, data.activities]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
            Vue d'ensemble
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Suivez vos programmes, vos activités et les résultats de votre organisation.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/rapports"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface-secondary transition-colors whitespace-nowrap"
          >
            <span>Préparer un rapport</span>
          </Link>
          <Link
            to="/activites"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-3.5 py-2 text-xs font-medium text-primary-ink hover:bg-primary-hover transition-colors whitespace-nowrap"
          >
            <span>Suivi des activités</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Strip — 5 core operational metrics */}
      <section
        aria-label="Indicateurs clés"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 rounded-lg border border-border bg-surface divide-y sm:divide-y-0 sm:divide-x divide-border"
      >
        <button
          type="button"
          onClick={() => navigate('/programmes')}
          className="p-4 sm:p-4 text-left hover:bg-canvas/60 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
            <span>Programmes actifs</span>
            <Layers className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink tabular-nums">
              {metrics.activeProgramsCount}
            </span>
            <span className="text-xs text-ink-muted tabular-nums">
              / {metrics.totalProgramsCount} suivis
            </span>
          </div>
          <div className="mt-1 text-[11px] text-ink-muted tabular-nums">
            Dotation {formatCompactMGA(metrics.totalBudgetPlanned)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/projets')}
          className="p-4 sm:p-4 text-left hover:bg-canvas/60 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
            <span>Projets en cours</span>
            <FolderKanban className="h-4 w-4 text-[#C18A55]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink tabular-nums">
              {metrics.activeProjectsCount}
            </span>
            {metrics.delayedProjectsCount > 0 && (
              <span className="text-xs font-medium text-[#B95E55] tabular-nums">
                dont {metrics.delayedProjectsCount} en retard
              </span>
            )}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted tabular-nums">
            {data.projects.length} projets enregistrés
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/beneficiaires')}
          className="p-4 sm:p-4 text-left hover:bg-canvas/60 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
            <span>Bénéficiaires accompagnés</span>
            <Users className="h-4 w-4 text-[#5483A2]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink tabular-nums">
              {metrics.beneficiariesCount}
            </span>
            <span className="text-xs text-ink-muted">actifs & suivis</span>
          </div>
          <div className="mt-1 text-[11px] text-ink-muted tabular-nums">
            {data.beneficiaries.filter((b) => b.category === 'Organisation' && b.status !== 'Archivé').length}{' '}
            organisations ·{' '}
            {data.beneficiaries.filter((b) => b.category === 'Individu' && b.status !== 'Archivé').length}{' '}
            individus
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/activites')}
          className="p-4 sm:p-4 text-left hover:bg-canvas/60 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
            <span>Activités réalisées</span>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink tabular-nums">
              {metrics.realizedActivitiesCount}
            </span>
            <span className="text-xs text-ink-muted tabular-nums">
              / {metrics.periodActivitiesCount} sur la période
            </span>
          </div>
          <div className="mt-1 text-[11px] text-ink-muted tabular-nums">
            {data.activities.filter((a) => a.status === 'Planifiée').length} planifiées à venir
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/indicateurs')}
          className="p-4 sm:p-4 text-left hover:bg-canvas/60 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
            <span>Atteinte des objectifs</span>
            <Target className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink tabular-nums">
              {metrics.globalAttainment} %
            </span>
            <span className="text-xs text-primary">moyenne globale</span>
          </div>
          <div className="mt-1 text-[11px] text-ink-muted tabular-nums">
            Calculé sur {data.indicators.length} indicateurs suivis
          </div>
        </button>
      </section>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Chart 1: Evolution des bénéficiaires accompagnés par mois */}
        <section className="lg:col-span-7 rounded-lg border border-border bg-surface p-4">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Évolution des bénéficiaires accompagnés
              </h2>
              <p className="text-xs text-ink-muted">
                Cumul mensuel des bénéficiaires inscrits ({period === 'Tout' ? 'Cycle complet' : period})
              </p>
            </div>
            <Link
              to="/beneficiaires"
              className="text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              Voir le répertoire
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={beneficiaryEvolution} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="cumuleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--chart-grid)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--chart-tooltip-bg)',
                    borderColor: 'var(--border-edge)',
                    color: 'var(--text-ink)',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                  formatter={(val, name) => [
                    val ?? 0,
                    name === 'cumule' ? 'Total cumulé' : 'Nouvelles inscriptions',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="cumule"
                  stroke="var(--brand)"
                  strokeWidth={2}
                  fill="url(#cumuleGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="nouveaux"
                  stroke="#C18A55"
                  strokeWidth={1.75}
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Chart 2: Avancement des programmes */}
        <section className="lg:col-span-5 rounded-lg border border-border bg-surface p-4 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Avancement des programmes
              </h2>
              <p className="text-xs text-ink-muted">
                Moyenne consolidée des projets rattachés
              </p>
            </div>
            <Link
              to="/programmes"
              className="text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              Tous les programmes
            </Link>
          </div>
          <div className="flex-1 divide-y divide-border">
            {programProgressData.map((prog) => (
              <div key={prog.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <Link
                    to={`/programmes/${prog.id}`}
                    className="text-sm font-medium text-ink hover:text-primary truncate"
                  >
                    {prog.name}
                  </Link>
                  <StatusIndicator status={prog.status} compact />
                </div>
                <ProgressBar value={prog.progress} />
                <div className="mt-1 flex items-center justify-between text-[11px] text-ink-muted tabular-nums">
                  <span>{prog.code}</span>
                  <span>Budget : {formatCompactMGA(prog.budget)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Chart 3: Répartition des activités par statut */}
        <section className="lg:col-span-5 rounded-lg border border-border bg-surface p-4">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Répartition des activités
              </h2>
              <p className="text-xs text-ink-muted">Distribution par statut opérationnel</p>
            </div>
            <Link
              to="/activites"
              className="text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              Calendrier
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activityBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={2}
                  >
                    {activityBreakdown.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_CHART_COLORS[entry.name] ?? '#75817A'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--chart-tooltip-bg)',
                      borderColor: 'var(--border-edge)',
                      color: 'var(--text-ink)',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5">
              {activityBreakdown.map((item) => {
                const total = activityBreakdown.reduce((s, x) => s + x.value, 0);
                const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
                return (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs border-b border-border pb-2 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: STATUS_CHART_COLORS[item.name] }}
                      />
                      <span className="text-ink font-medium">{item.name}</span>
                    </div>
                    <div className="tabular-nums text-ink-muted">
                      <strong className="text-ink">{item.value}</strong> ({pct} %)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Chart 4: Résultats obtenus vs objectifs */}
        <section className="lg:col-span-7 rounded-lg border border-border bg-surface p-4">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Résultats obtenus par rapport aux objectifs
              </h2>
              <p className="text-xs text-ink-muted">
                Taux d'atteinte des principaux indicateurs d'impact (%)
              </p>
            </div>
            <Link
              to="/indicateurs"
              className="text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              Saisir une mesure
            </Link>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={indicatorChartData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  unit=" %"
                  tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--chart-grid)' }}
                />
                <YAxis
                  type="category"
                  dataKey="code"
                  width={62}
                  tick={{ fill: 'var(--text-ink)', fontSize: 11, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--chart-tooltip-bg)',
                    borderColor: 'var(--border-edge)',
                    color: 'var(--text-ink)',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                  formatter={(value, _name, item) => {
                    const p = item?.payload as { actuel?: number; cible?: number; name?: string } | undefined;
                    return [
                      `${value ?? 0} % (${p?.actuel ?? 0} / ${p?.cible ?? 0})`,
                      p?.name ?? 'Atteinte',
                    ];
                  }}
                />
                <Bar dataKey="taux" fill="var(--brand)" radius={[0, 3, 3, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Bottom Operational Split: Activités récentes & À suivre */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Activités récentes */}
        <section className="lg:col-span-7 rounded-lg border border-border bg-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Activités récentes
              </h2>
              <p className="text-xs text-ink-muted">
                Dernières opérations enregistrées sur le terrain
              </p>
            </div>
            <Link
              to="/activites"
              className="text-xs font-medium text-primary hover:underline whitespace-nowrap"
            >
              Tout voir
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recentActivities.map((act) => {
              const proj = data.projects.find((p) => p.id === act.projectId);
              return (
                <div
                  key={act.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3.5 hover:bg-canvas/60 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-ink">
                      <span className="truncate">{act.title}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-ink-muted truncate">
                      {act.type} · {proj?.name ?? 'Projet'} · {act.location}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-ink-muted tabular-nums">
                      {formatShortDateFR(act.date)}
                    </span>
                    <StatusIndicator status={act.status} compact />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* À suivre */}
        <section className="lg:col-span-5 rounded-lg border border-border bg-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                À suivre
              </h2>
              <p className="text-xs text-ink-muted">
                Retards, échéances et tâches nécessitant une action
              </p>
            </div>
            <Link
              to="/taches"
              className="text-xs font-medium text-primary hover:underline whitespace-nowrap"
            >
              Tâches
            </Link>
          </div>
          <div className="divide-y divide-border">
            {followUpItems.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-ink-muted">
                Aucun point de blocage ou échéance urgente.
              </div>
            ) : (
              followUpItems.map((item) => (
                <Link
                  key={item.id}
                  to={item.link}
                  className="flex items-start justify-between gap-3 px-4 py-3.5 hover:bg-canvas/60 transition-colors"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {item.kind === 'Projet en retard' ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 text-[#B95E55] shrink-0" />
                    ) : (
                      <CalendarClock className="mt-0.5 h-4 w-4 text-[#C18A55] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-ink-muted">{item.kind}</div>
                      <div className="text-sm font-medium text-ink truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-ink-muted truncate">{item.meta}</div>
                    </div>
                  </div>
                  <StatusIndicator status={item.status} compact />
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
