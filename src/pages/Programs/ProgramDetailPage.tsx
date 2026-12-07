import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  Calendar,
  Edit3,
  FileText,
  FolderKanban,
  Target,
  User,
} from 'lucide-react';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { useImpact } from '../../context/ImpactContext';
import {
  getIndicatorAttainment,
  getIndicatorLatestValue,
  getProgramProgress,
  getProgramSpent,
} from '../../utils/calculations';
import { formatDateFR, formatMGA, formatShortDateFR } from '../../utils/formatters';
import { ProgramModal } from './ProgramModal';

type TabKey = 'presentation' | 'projets' | 'activites' | 'indicateurs' | 'documents' | 'historique';

export const ProgramDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, updateProgram, archiveProgram } = useImpact();

  const [activeTab, setActiveTab] = useState<TabKey>('presentation');
  const [editOpen, setEditOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const program = data.programs.find((p) => p.id === id);

  const linkedProjects = useMemo(
    () => data.projects.filter((p) => p.programId === id),
    [data.projects, id]
  );
  const linkedActivities = useMemo(
    () =>
      data.activities
        .filter((a) => a.programId === id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [data.activities, id]
  );
  const linkedIndicators = useMemo(
    () => data.indicators.filter((i) => i.programId === id),
    [data.indicators, id]
  );
  const linkedDocuments = useMemo(
    () =>
      data.documents.filter(
        (d) => d.entityType === 'programme' && d.entityId === id
      ),
    [data.documents, id]
  );
  const linkedBeneficiaries = useMemo(
    () => data.beneficiaries.filter((b) => b.programIds.includes(id ?? '')),
    [data.beneficiaries, id]
  );

  if (!program) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="Programme introuvable"
        description="Ce programme n'existe pas ou a été supprimé."
        actionLabel="Retour aux programmes"
        onAction={() => navigate('/programmes')}
      />
    );
  }

  const progress = getProgramProgress(program, data.projects);
  const spent = getProgramSpent(program.id, data.projects);

  const tabs: { key: TabKey; label: string; count?: number }[] = [
    { key: 'presentation', label: 'Présentation & objectifs' },
    { key: 'projets', label: 'Projets associés', count: linkedProjects.length },
    { key: 'activites', label: 'Activités', count: linkedActivities.length },
    { key: 'indicateurs', label: 'Indicateurs & résultats', count: linkedIndicators.length },
    { key: 'documents', label: 'Documents liés', count: linkedDocuments.length },
    { key: 'historique', label: 'Historique', count: program.history.length },
  ];

  return (
    <div className="space-y-4">
      {/* Back + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            to="/programmes"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Retour aux programmes</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-ink">
              {program.name}
            </h1>
            <StatusIndicator status={program.status} />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="font-mono">{program.code}</span>
            <span aria-hidden="true">·</span>
            <span>{program.sector}</span>
            <span aria-hidden="true">·</span>
            <span>Responsable : {program.manager}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatShortDateFR(program.startDate)} – {formatShortDateFR(program.endDate)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface-secondary"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Modifier</span>
          </button>
          {program.status !== 'Archivé' && (
            <button
              type="button"
              onClick={() => setArchiveOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-[#B95E55] hover:bg-[#B95E55]/10"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>Archiver</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-lg border border-border bg-surface divide-y sm:divide-y-0 sm:divide-x divide-border">
        <div className="p-4">
          <div className="text-xs text-ink-muted">Budget prévisionnel</div>
          <div className="mt-1 font-display text-lg font-bold text-ink tabular-nums">
            {formatMGA(program.budgetPlanned)}
          </div>
          <div className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
            Dépenses suivies : {formatMGA(spent)}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-ink-muted">Avancement consolidé</div>
          <div className="mt-2">
            <ProgressBar value={progress} size="md" />
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-ink-muted">Projets & activités</div>
          <div className="mt-1 font-display text-lg font-bold text-ink tabular-nums">
            {linkedProjects.length} projets · {linkedActivities.length} activités
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-ink-muted">Bénéficiaires rattachés</div>
          <div className="mt-1 font-display text-lg font-bold text-ink tabular-nums">
            {linkedBeneficiaries.length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.key
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-1.5 text-[11px] text-ink-muted tabular-nums">
                ({tab.count})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'presentation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-lg border border-border bg-surface p-4">
              <h2 className="font-display text-base font-semibold text-ink">
                Présentation générale
              </h2>
              <p className="mt-2 text-sm text-ink leading-relaxed">
                {program.description || 'Aucune description détaillée renseignée.'}
              </p>
            </div>

            <div className="rounded-lg border border-border bg-surface p-4">
              <h2 className="font-display text-base font-semibold text-ink mb-3">
                Objectifs du programme
              </h2>
              <ul className="space-y-2.5">
                {program.objectives.map((obj, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-ink border-b border-border pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <span className="font-mono text-xs font-semibold text-primary mt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-lg border border-border bg-surface p-4 space-y-4 h-fit">
            <h2 className="font-display text-base font-semibold text-ink">
              Cadrage administratif
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5">
                <User className="h-4 w-4 text-ink-muted" />
                <div>
                  <div className="text-xs text-ink-muted">Responsable</div>
                  <div className="font-medium text-ink">{program.manager}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-ink-muted" />
                <div>
                  <div className="text-xs text-ink-muted">Période d'exécution</div>
                  <div className="font-medium text-ink tabular-nums">
                    {formatDateFR(program.startDate)} → {formatDateFR(program.endDate)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Target className="h-4 w-4 text-ink-muted" />
                <div>
                  <div className="text-xs text-ink-muted">Secteur principal</div>
                  <div className="font-medium text-ink">{program.sector}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'projets' && (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          {linkedProjects.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              Aucun projet rattaché à ce programme.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold text-ink-muted">
                  <th className="px-4 py-3">Projet</th>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Responsable</th>
                  <th className="px-4 py-3 text-right">Budget suivi</th>
                  <th className="px-4 py-3 w-36">Avancement</th>
                  <th className="px-4 py-3">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {linkedProjects.map((proj) => (
                  <tr key={proj.id} className="hover:bg-canvas/60">
                    <td className="px-4 py-3">
                      <Link
                        to={`/projets/${proj.id}`}
                        className="font-medium text-ink hover:text-primary hover:underline"
                      >
                        {proj.name}
                      </Link>
                      <div className="text-xs text-ink-muted font-mono">{proj.code}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{proj.zone}</td>
                    <td className="px-4 py-3 text-xs text-ink">{proj.manager}</td>
                    <td className="px-4 py-3 text-right text-xs tabular-nums">
                      <div className="font-medium text-ink">
                        {formatMGA(proj.budgetSpent)}
                      </div>
                      <div className="text-ink-muted">/ {formatMGA(proj.budgetPlanned)}</div>
                    </td>
                    <td className="px-4 py-3">
                      <ProgressBar value={proj.progress} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusIndicator status={proj.status} compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'activites' && (
        <div className="rounded-lg border border-border bg-surface divide-y divide-border">
          {linkedActivities.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              Aucune activité enregistrée pour ce programme.
            </div>
          ) : (
            linkedActivities.map((act) => (
              <div
                key={act.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3.5"
              >
                <div>
                  <div className="text-sm font-medium text-ink">{act.title}</div>
                  <div className="text-xs text-ink-muted">
                    {act.type} · {act.location} · {act.manager}
                  </div>
                  {act.observedResults && (
                    <div className="mt-1 text-xs text-primary">
                      Résultat : {act.observedResults}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-ink-muted tabular-nums">
                    {formatShortDateFR(act.date)}
                  </span>
                  <StatusIndicator status={act.status} compact />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'indicateurs' && (
        <div className="rounded-lg border border-border bg-surface divide-y divide-border">
          {linkedIndicators.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              Aucun indicateur rattaché à ce programme.
            </div>
          ) : (
            linkedIndicators.map((ind) => {
              const latest = getIndicatorLatestValue(ind);
              const rate = getIndicatorAttainment(ind);
              return (
                <div key={ind.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="max-w-xl">
                    <div className="text-xs font-mono text-ink-muted">{ind.code}</div>
                    <div className="text-sm font-semibold text-ink">{ind.name}</div>
                    <p className="mt-0.5 text-xs text-ink-muted">{ind.definition}</p>
                  </div>
                  <div className="w-full sm:w-64 space-y-1.5 shrink-0">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-ink-muted">
                        Actuel : <strong className="text-ink">{latest}</strong> {ind.unit}
                      </span>
                      <span className="text-ink-muted">Cible : {ind.targetValue}</span>
                    </div>
                    <ProgressBar value={rate} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="rounded-lg border border-border bg-surface divide-y divide-border">
          {linkedDocuments.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              Aucun document directement associé à ce programme.
            </div>
          ) : (
            linkedDocuments.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-primary" />
                  <div>
                    <div className="text-sm font-medium text-ink">{doc.name}</div>
                    <div className="text-xs text-ink-muted">
                      {doc.category} · {doc.fileType} · {doc.sizeLabel} · {doc.author}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-ink-muted tabular-nums">
                  {formatShortDateFR(doc.addedDate)}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'historique' && (
        <div className="rounded-lg border border-border bg-surface divide-y divide-border">
          {program.history.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              Aucune entrée d'historique enregistrée.
            </div>
          ) : (
            program.history.map((h) => (
              <div key={h.id} className="px-4 py-3.5 flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-ink">{h.action}</div>
                  {h.details && <div className="text-xs text-ink-muted">{h.details}</div>}
                  <div className="mt-0.5 text-xs text-ink-muted">Par {h.author}</div>
                </div>
                <span className="text-xs text-ink-muted tabular-nums shrink-0">
                  {formatShortDateFR(h.date)}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      <ProgramModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        initialProgram={program}
        onSubmit={(values) => updateProgram(program.id, values)}
      />

      <ConfirmDialog
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        onConfirm={() => archiveProgram(program.id)}
        title="Archiver ce programme ?"
        message={`Confirmez-vous l'archivage de « ${program.name} » ?`}
        confirmLabel="Archiver"
        variant="warning"
      />
    </div>
  );
};
