import {
  Activity,
  Beneficiary,
  CoachingStageKey,
  ImpactOSData,
  Indicator,
  Program,
  Project,
} from '../types';

export const COACHING_STAGES: { key: CoachingStageKey; label: string; shortLabel: string }[] = [
  { key: 'diagnostic', label: '1. Diagnostic initial', shortLabel: 'Diagnostic' },
  { key: 'besoins', label: '2. Définition des besoins', shortLabel: 'Besoins' },
  { key: 'accompagnement', label: '3. Accompagnement', shortLabel: 'Accompagnement' },
  { key: 'eval_intermediaire', label: '4. Évaluation intermédiaire', shortLabel: 'Éval. intermédiaire' },
  { key: 'eval_finale', label: '5. Évaluation finale', shortLabel: 'Éval. finale' },
];

export function getProgramProjects(programId: string, projects: Project[]): Project[] {
  return projects.filter((p) => p.programId === programId);
}

export function getProgramProgress(program: Program, projects: Project[]): number {
  const linked = getProgramProjects(program.id, projects);
  if (linked.length === 0) {
    return program.status === 'Terminé' ? 100 : 0;
  }
  const sum = linked.reduce((acc, p) => acc + p.progress, 0);
  return Math.round(sum / linked.length);
}

export function getProgramSpent(programId: string, projects: Project[]): number {
  return projects
    .filter((p) => p.programId === programId)
    .reduce((acc, p) => acc + p.budgetSpent, 0);
}

export function getIndicatorLatestValue(indicator: Indicator): number {
  if (!indicator.measurements || indicator.measurements.length === 0) {
    return indicator.initialValue;
  }
  const sorted = [...indicator.measurements].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  return sorted[sorted.length - 1].value;
}

export function getIndicatorAttainment(indicator: Indicator): number {
  if (indicator.targetValue <= 0) return 0;
  const current = getIndicatorLatestValue(indicator);
  return Math.min(150, Math.round((current / indicator.targetValue) * 100));
}

export function getGlobalObjectiveAttainment(indicators: Indicator[]): number {
  if (indicators.length === 0) return 0;
  const rates = indicators.map((ind) => Math.min(100, getIndicatorAttainment(ind)));
  return Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
}

export function getMonthlyBeneficiaryEvolution(
  beneficiaries: Beneficiary[],
  yearFilter?: string
): { month: string; nouveaux: number; cumule: number }[] {
  const months = [
    { key: '2026-01', label: 'Jan' },
    { key: '2026-02', label: 'Fév' },
    { key: '2026-03', label: 'Mar' },
    { key: '2026-04', label: 'Avr' },
    { key: '2026-05', label: 'Mai' },
    { key: '2026-06', label: 'Juin' },
    { key: '2026-07', label: 'Juil' },
    { key: '2026-08', label: 'Août' },
    { key: '2026-09', label: 'Sep' },
    { key: '2026-10', label: 'Oct' },
    { key: '2026-11', label: 'Nov' },
    { key: '2026-12', label: 'Déc' },
  ];

  const activeBens = beneficiaries.filter((b) => b.status !== 'Archivé');
  const baselineBefore2026 = activeBens.filter((b) => b.registrationDate < '2026-01-01').length;

  let runningTotal = baselineBefore2026;
  const series = months.map((m) => {
    const count = activeBens.filter((b) => b.registrationDate.startsWith(m.key)).length;
    runningTotal += count;
    return {
      month: m.label,
      monthKey: m.key,
      nouveaux: count,
      cumule: runningTotal,
    };
  });

  if (yearFilter === 'S1-2026') {
    return series.slice(0, 6);
  }
  if (yearFilter === 'S2-2026') {
    return series.slice(6, 12);
  }
  return series;
}

export function getActivityStatusBreakdown(activities: Activity[]) {
  const statuses: Activity['status'][] = ['Réalisée', 'En cours', 'Planifiée', 'Annulée'];
  return statuses.map((status) => ({
    name: status,
    value: activities.filter((a) => a.status === status).length,
  }));
}

export function filterByPeriod(dateStr: string, period: ImpactOSData['settings']['activePeriod']): boolean {
  if (!dateStr || period === 'Tout' || period === '2025-2026') return true;
  if (period === '2026') return dateStr >= '2026-01-01' && dateStr <= '2026-12-31';
  if (period === 'S1-2026') return dateStr >= '2026-01-01' && dateStr <= '2026-06-30';
  if (period === 'S2-2026') return dateStr >= '2026-07-01' && dateStr <= '2026-12-31';
  return true;
}

export function getAllManagers(data: ImpactOSData): string[] {
  const set = new Set<string>();
  data.programs.forEach((p) => set.add(p.manager));
  data.projects.forEach((p) => set.add(p.manager));
  data.activities.forEach((a) => set.add(a.manager));
  data.coachingPathways.forEach((c) => set.add(c.coach));
  return Array.from(set).sort();
}
