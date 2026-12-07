import React, { useMemo, useState } from 'react';
import { Download, FileBarChart2, FileSpreadsheet } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useImpact } from '../../context/ImpactContext';
import { PeriodFilter } from '../../types';
import {
  filterByPeriod,
  getIndicatorAttainment,
  getIndicatorLatestValue,
  getProgramProgress,
  getProgramSpent,
} from '../../utils/calculations';
import { downloadCSV, formatMGA, formatShortDateFR } from '../../utils/formatters';

type ReportType =
  | 'programmes'
  | 'projets'
  | 'activites'
  | 'beneficiaires'
  | 'indicateurs';

const REPORT_TYPES: { key: ReportType; label: string; description: string }[] = [
  {
    key: 'programmes',
    label: 'Rapport par programme',
    description: 'État des programmes, dotations budgétaires et progression consolidée.',
  },
  {
    key: 'projets',
    label: 'Rapport par projet',
    description: 'Suivi opérationnel, dépenses suivies, zones et avancement.',
  },
  {
    key: 'activites',
    label: "Rapport d'activités",
    description: 'Interventions terrain, participants et résultats observés.',
  },
  {
    key: 'beneficiaires',
    label: 'Rapport des bénéficiaires',
    description: 'Répartition des individus et organisations suivies par secteur et zone.',
  },
  {
    key: 'indicateurs',
    label: 'Rapport de suivi des indicateurs',
    description: 'Comparaison valeurs initiales, actuelles, cibles et taux d’atteinte.',
  },
];

export const ReportsPage: React.FC = () => {
  const { data, addToast } = useImpact();

  const [reportType, setReportType] = useState<ReportType>('programmes');
  const [period, setPeriod] = useState<PeriodFilter>(data.settings.activePeriod);
  const [programId, setProgramId] = useState<string>('all');
  const [projectId, setProjectId] = useState<string>('all');

  const availableProjects = useMemo(
    () =>
      data.projects.filter(
        (p) => programId === 'all' || p.programId === programId
      ),
    [data.projects, programId]
  );

  const reportPayload = useMemo(() => {
    const selectedProgName =
      programId === 'all'
        ? 'Tous les programmes'
        : data.programs.find((p) => p.id === programId)?.name ?? 'Programme';
    const selectedProjName =
      projectId === 'all'
        ? 'Tous les projets'
        : data.projects.find((p) => p.id === projectId)?.name ?? 'Projet';

    if (reportType === 'programmes') {
      const rows = data.programs
        .filter((p) => (programId === 'all' ? p.status !== 'Archivé' : p.id === programId))
        .map((p) => {
          const progress = getProgramProgress(p, data.projects);
          const spent = getProgramSpent(p.id, data.projects);
          const projCount = data.projects.filter((pr) => pr.programId === p.id).length;
          return [
            p.code,
            p.name,
            p.manager,
            `${projCount}`,
            formatMGA(p.budgetPlanned),
            formatMGA(spent),
            `${progress} %`,
            p.status,
          ];
        });
      return {
        title: 'Rapport consolidé des programmes',
        subtitle: `${selectedProgName} · Période : ${period}`,
        headers: ['Code', 'Programme', 'Responsable', 'Projets', 'Budget prévu', 'Dépenses suivies', 'Avancement', 'Statut'],
        rows,
        summary: [
          { label: 'Programmes inclus', value: String(rows.length) },
          {
            label: 'Budget total prévu',
            value: formatMGA(
              data.programs
                .filter((p) => (programId === 'all' ? p.status !== 'Archivé' : p.id === programId))
                .reduce((a, b) => a + b.budgetPlanned, 0)
            ),
          },
        ],
      };
    }

    if (reportType === 'projets') {
      const items = data.projects.filter((p) => {
        if (programId !== 'all' && p.programId !== programId) return false;
        if (projectId !== 'all' && p.id !== projectId) return false;
        return true;
      });
      const rows = items.map((p) => [
        p.code,
        p.name,
        p.zone,
        p.manager,
        formatMGA(p.budgetPlanned),
        formatMGA(p.budgetSpent),
        `${p.progress} %`,
        p.status,
      ]);
      return {
        title: "Rapport d'exécution des projets",
        subtitle: `${selectedProgName} · ${selectedProjName} · Période : ${period}`,
        headers: ['Code', 'Projet', 'Zone', 'Responsable', 'Budget prévu', 'Dépenses', 'Avancement', 'Statut'],
        rows,
        summary: [
          { label: 'Projets inclus', value: String(items.length) },
          {
            label: 'Dépenses suivies cumulées',
            value: formatMGA(items.reduce((a, b) => a + b.budgetSpent, 0)),
          },
        ],
      };
    }

    if (reportType === 'activites') {
      const items = data.activities.filter((a) => {
        if (programId !== 'all' && a.programId !== programId) return false;
        if (projectId !== 'all' && a.projectId !== projectId) return false;
        return filterByPeriod(a.date, period);
      });
      const rows = items.map((a) => [
        formatShortDateFR(a.date),
        a.title,
        a.type,
        a.location,
        a.manager,
        String(a.beneficiaryIds.length),
        a.status,
      ]);
      return {
        title: "Rapport opérationnel d'activités",
        subtitle: `${selectedProgName} · ${selectedProjName} · Période : ${period}`,
        headers: ['Date', 'Activité', 'Type', 'Lieu', 'Responsable', 'Participants', 'Statut'],
        rows,
        summary: [
          { label: 'Activités sur la période', value: String(items.length) },
          {
            label: 'Activités réalisées',
            value: String(items.filter((a) => a.status === 'Réalisée').length),
          },
        ],
      };
    }

    if (reportType === 'beneficiaires') {
      const items = data.beneficiaries.filter((b) => {
        if (b.status === 'Archivé') return false;
        if (programId !== 'all' && !b.programIds.includes(programId)) return false;
        return filterByPeriod(b.registrationDate, period);
      });
      const rows = items.map((b) => [
        b.code,
        b.name,
        b.category,
        b.sector,
        b.zone,
        formatShortDateFR(b.registrationDate),
        b.status,
      ]);
      return {
        title: 'Rapport des bénéficiaires accompagnés',
        subtitle: `${selectedProgName} · Période : ${period}`,
        headers: ['Code', 'Nom', 'Catégorie', 'Secteur', 'Zone', 'Inscription', 'Statut'],
        rows,
        summary: [
          { label: 'Bénéficiaires recensés', value: String(items.length) },
          {
            label: 'Organisations / Individus',
            value: `${items.filter((b) => b.category === 'Organisation').length} / ${
              items.filter((b) => b.category === 'Individu').length
            }`,
          },
        ],
      };
    }

    // Indicateurs
    const items = data.indicators.filter((i) => {
      if (programId !== 'all' && i.programId !== programId) return false;
      if (projectId !== 'all' && i.projectId !== projectId) return false;
      return true;
    });
    const rows = items.map((i) => [
      i.code,
      i.name,
      i.unit,
      String(i.initialValue),
      String(getIndicatorLatestValue(i)),
      String(i.targetValue),
      `${getIndicatorAttainment(i)} %`,
    ]);
    return {
      title: 'Rapport de suivi des indicateurs',
      subtitle: `${selectedProgName} · ${selectedProjName} · Période : ${period}`,
      headers: ['Code', 'Indicateur', 'Unité', 'Initiale', 'Actuelle', 'Cible', 'Atteinte'],
      rows,
      summary: [
        { label: 'Indicateurs analysés', value: String(items.length) },
        {
          label: 'Atteinte moyenne',
          value: `${
            items.length > 0
              ? Math.round(
                  items.reduce((a, i) => a + Math.min(100, getIndicatorAttainment(i)), 0) /
                    items.length
                )
              : 0
          } %`,
        },
      ],
    };
  }, [data, reportType, period, programId, projectId]);

  const handleExportCSV = () => {
    downloadCSV(
      `impactos-rapport-${reportType}-${new Date().toISOString().slice(0, 10)}.csv`,
      reportPayload.headers,
      reportPayload.rows
    );
    addToast('Rapport exporté au format CSV.');
  };

  const handleExportPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 16;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(36, 75, 67);
    doc.text(`${data.settings.organizationName} — ImpactOS`, 14, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(117, 129, 122);
    doc.text(`Édité le ${new Date().toLocaleDateString('fr-FR')}`, pageWidth - 14, y, {
      align: 'right',
    });

    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(32, 43, 40);
    doc.text(reportPayload.title, 14, y);

    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(117, 129, 122);
    doc.text(reportPayload.subtitle, 14, y);

    y += 8;
    const summaryText = reportPayload.summary.map((s) => `${s.label} : ${s.value}`).join('   |   ');
    doc.setFontSize(9.5);
    doc.setTextColor(32, 43, 40);
    doc.text(summaryText, 14, y);

    y += 7;
    const usableWidth = pageWidth - 28;
    const colCount = reportPayload.headers.length;
    const colWidth = usableWidth / colCount;

    // Table Header
    doc.setFillColor(239, 242, 238);
    doc.rect(14, y, usableWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    reportPayload.headers.forEach((h, idx) => {
      doc.text(String(h).slice(0, 22), 16 + idx * colWidth, y + 4.8);
    });
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    reportPayload.rows.forEach((row) => {
      if (y > 188) {
        doc.addPage();
        y = 16;
      }
      row.forEach((cell, idx) => {
        const text = String(cell ?? '').slice(0, 28);
        doc.text(text, 16 + idx * colWidth, y + 4);
      });
      doc.setDrawColor(227, 232, 226);
      doc.line(14, y + 6, pageWidth - 14, y + 6);
      y += 7;
    });

    doc.setFontSize(7.5);
    doc.setTextColor(117, 129, 122);
    doc.text(
      'Démonstration interactive — Données fictives — Environnement de présentation',
      14,
      200
    );

    doc.save(`impactos-rapport-${reportType}-${new Date().toISOString().slice(0, 10)}.pdf`);
    addToast('Rapport PDF téléchargé.');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Rapports
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Générez des synthèses opérationnelles à partir des données de l'application et exportez-les en PDF ou CSV.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface-secondary whitespace-nowrap"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-primary" />
            <span>Exporter CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-ink hover:bg-primary-hover whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exporter PDF</span>
          </button>
        </div>
      </div>

      {/* Report Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Type de rapport
            </h2>
            <div className="space-y-1.5">
              {REPORT_TYPES.map((rt) => (
                <button
                  key={rt.key}
                  type="button"
                  onClick={() => setReportType(rt.key)}
                  className={`w-full rounded-md border px-3.5 py-2.5 text-left transition-colors ${
                    reportType === rt.key
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-surface hover:bg-canvas'
                  }`}
                >
                  <div className="text-sm font-medium text-ink">{rt.label}</div>
                  <div className="mt-0.5 text-xs text-ink-muted">{rt.description}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Périmètre d'extraction
            </h2>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Période</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                <option value="2026">Année 2026</option>
                <option value="S1-2026">Semestre 1 · 2026</option>
                <option value="S2-2026">Semestre 2 · 2026</option>
                <option value="2025-2026">Cycle 2025–2026</option>
                <option value="Tout">Toutes les périodes</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1">Programme</label>
              <select
                value={programId}
                onChange={(e) => {
                  setProgramId(e.target.value);
                  setProjectId('all');
                }}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                <option value="all">Tous les programmes</option>
                {data.programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {(reportType === 'projets' ||
              reportType === 'activites' ||
              reportType === 'indicateurs') && (
              <div>
                <label className="block text-xs font-medium text-ink mb-1">Projet</label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
                >
                  <option value="all">Tous les projets</option>
                  {availableProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </aside>

        {/* Live Report Preview */}
        <section className="lg:col-span-8 rounded-lg border border-border bg-surface overflow-hidden">
          <div className="border-b border-border bg-surface-secondary/40 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FileBarChart2 className="h-5 w-5 text-primary" />
              <div>
                <h2 className="font-display text-base font-semibold text-ink">
                  {reportPayload.title}
                </h2>
                <p className="text-xs text-ink-muted">{reportPayload.subtitle}</p>
              </div>
            </div>
            <span className="text-xs text-ink-muted tabular-nums">
              {reportPayload.rows.length} ligne(s)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-border divide-y sm:divide-y-0 sm:divide-x divide-border">
            {reportPayload.summary.map((item) => (
              <div key={item.label} className="px-6 py-3.5">
                <div className="text-xs text-ink-muted">{item.label}</div>
                <div className="mt-0.5 font-display text-lg font-bold text-ink tabular-nums">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto">
            {reportPayload.rows.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-ink-muted">
                Aucune donnée disponible pour cette combinaison de filtres.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-canvas text-xs font-semibold text-ink-muted">
                    {reportPayload.headers.map((h) => (
                      <th key={h} className="px-4 py-2.5 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {reportPayload.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-canvas/60">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-3 text-ink ${
                            cIdx === 0 ? 'font-mono text-ink-muted' : ''
                          } tabular-nums`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
