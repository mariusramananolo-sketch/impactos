import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Edit3,
  FileText,
  FolderKanban,
  MapPin,
  Trash2,
  User,
} from 'lucide-react';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { useImpact } from '../../context/ImpactContext';
import { getIndicatorAttainment, getIndicatorLatestValue } from '../../utils/calculations';
import { formatDateFR, formatMGA, formatShortDateFR } from '../../utils/formatters';
import { ProjectModal } from './ProjectModal';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, updateProject, deleteProject } = useImpact();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const project = data.projects.find((p) => p.id === id);
  const program = useMemo(
    () => data.programs.find((pr) => pr.id === project?.programId),
    [data.programs, project?.programId]
  );

  const linkedActivities = useMemo(
    () =>
      data.activities
        .filter((a) => a.projectId === id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [data.activities, id]
  );

  const linkedTasks = useMemo(
    () =>
      data.tasks
        .filter((t) => t.projectId === id)
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [data.tasks, id]
  );

  const linkedIndicators = useMemo(
    () => data.indicators.filter((i) => i.projectId === id),
    [data.indicators, id]
  );

  const linkedDocuments = useMemo(
    () => data.documents.filter((d) => d.entityType === 'projet' && d.entityId === id),
    [data.documents, id]
  );

  if (!project) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="Projet introuvable"
        description="Ce projet n'existe pas ou a été supprimé."
        actionLabel="Retour aux projets"
        onAction={() => navigate('/projets')}
      />
    );
  }

  const budgetRatio =
    project.budgetPlanned > 0
      ? Math.round((project.budgetSpent / project.budgetPlanned) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            to="/projets"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Retour aux projets</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-ink">{project.name}</h1>
            <StatusIndicator status={project.status} />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="font-mono">{project.code}</span>
            <span aria-hidden="true">·</span>
            {program && (
              <>
                <Link
                  to={`/programmes/${program.id}`}
                  className="text-primary font-medium hover:underline"
                >
                  {program.name}
                </Link>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{project.zone}</span>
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
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-[#B95E55] hover:bg-[#B95E55]/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Supprimer</span>
          </button>
        </div>
      </div>

      {/* Key Operational Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-lg border border-border bg-surface divide-y sm:divide-y-0 sm:divide-x divide-border">
        <div className="p-4">
          <div className="text-xs text-ink-muted">Avancement opérationnel</div>
          <div className="mt-2">
            <ProgressBar
              value={project.progress}
              tone={project.status === 'En retard' ? 'warning' : 'primary'}
              size="md"
            />
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-ink-muted">Budget prévisionnel (suivi opérationnel)</div>
          <div className="mt-1 font-display text-lg font-bold text-ink tabular-nums">
            {formatMGA(project.budgetPlanned)}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-ink-muted">Dépenses suivies ({budgetRatio} %)</div>
          <div className="mt-1 font-display text-lg font-bold text-ink tabular-nums">
            {formatMGA(project.budgetSpent)}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-ink-muted">Période & échéance</div>
          <div className="mt-1 text-sm font-semibold text-ink tabular-nums">
            {formatShortDateFR(project.startDate)} → {formatShortDateFR(project.endDate)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left main column */}
        <div className="lg:col-span-8 space-y-4">
          <section className="rounded-lg border border-border bg-surface p-4 space-y-4">
            <h2 className="font-display text-base font-semibold text-ink">
              Résumé & résultats attendus
            </h2>
            <p className="text-sm text-ink leading-relaxed">{project.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-border">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
                  Objectifs opérationnels
                </h3>
                <ul className="space-y-1.5 text-sm text-ink">
                  {project.objectives.map((o, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-xs text-primary mt-0.5">0{i + 1}.</span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
                  Résultats attendus
                </h3>
                <ul className="space-y-1.5 text-sm text-ink">
                  {project.expectedResults.map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-xs text-[#C18A55] mt-0.5">—</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Linked activities */}
          <section className="rounded-lg border border-border bg-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
              <h2 className="font-display text-base font-semibold text-ink">
                Activités associées ({linkedActivities.length})
              </h2>
              <Link
                to="/activites"
                className="text-xs font-medium text-primary hover:underline"
              >
                Gérer les activités
              </Link>
            </div>
            {linkedActivities.length === 0 ? (
              <div className="p-6 text-center text-xs text-ink-muted">
                Aucune activité enregistrée pour ce projet.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {linkedActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3.5"
                  >
                    <div>
                      <div className="text-sm font-medium text-ink">{act.title}</div>
                      <div className="text-xs text-ink-muted">
                        {act.type} · {act.location} · {act.beneficiaryIds.length} bénéficiaires
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-ink-muted tabular-nums">
                        {formatShortDateFR(act.date)}
                      </span>
                      <StatusIndicator status={act.status} compact />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Linked indicators */}
          <section className="rounded-lg border border-border bg-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
              <h2 className="font-display text-base font-semibold text-ink">
                Indicateurs suivis ({linkedIndicators.length})
              </h2>
              <Link
                to="/indicateurs"
                className="text-xs font-medium text-primary hover:underline"
              >
                Saisir des valeurs
              </Link>
            </div>
            {linkedIndicators.length === 0 ? (
              <div className="p-6 text-center text-xs text-ink-muted">
                Aucun indicateur spécifique rattaché à ce projet.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {linkedIndicators.map((ind) => {
                  const latest = getIndicatorLatestValue(ind);
                  const rate = getIndicatorAttainment(ind);
                  return (
                    <div key={ind.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-mono text-ink-muted">{ind.code}</div>
                        <div className="text-sm font-medium text-ink">{ind.name}</div>
                      </div>
                      <div className="w-full sm:w-56">
                        <div className="flex justify-between text-xs text-ink-muted mb-1 tabular-nums">
                          <span>
                            {latest} / {ind.targetValue} {ind.unit}
                          </span>
                        </div>
                        <ProgressBar value={rate} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right sidebar details */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-lg border border-border bg-surface p-4 space-y-3">
            <h2 className="font-display text-base font-semibold text-ink">
              Informations terrain
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5">
                <User className="h-4 w-4 text-ink-muted" />
                <div>
                  <div className="text-xs text-ink-muted">Responsable</div>
                  <div className="font-medium text-ink">{project.manager}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-ink-muted" />
                <div>
                  <div className="text-xs text-ink-muted">Zone d'intervention</div>
                  <div className="font-medium text-ink">{project.zone}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-ink-muted" />
                <div>
                  <div className="text-xs text-ink-muted">Calendrier</div>
                  <div className="font-medium text-ink tabular-nums">
                    {formatDateFR(project.startDate)} – {formatDateFR(project.endDate)}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-border bg-surface overflow-hidden">
            <div className="border-b border-border px-4 py-3.5">
              <h2 className="font-display text-base font-semibold text-ink">
                Échéances & tâches ({linkedTasks.length})
              </h2>
            </div>
            <div className="divide-y divide-border">
              {linkedTasks.length === 0 ? (
                <div className="p-4 text-xs text-ink-muted">Aucune tâche liée.</div>
              ) : (
                linkedTasks.map((t) => (
                  <div key={t.id} className="px-4 py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink">{t.title}</span>
                      <StatusIndicator status={t.status} compact />
                    </div>
                    <div className="text-[11px] text-ink-muted tabular-nums">
                      {t.assignee} · Échéance {formatShortDateFR(t.dueDate)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-lg border border-border bg-surface overflow-hidden">
            <div className="border-b border-border px-4 py-3.5">
              <h2 className="font-display text-base font-semibold text-ink">
                Documents ({linkedDocuments.length})
              </h2>
            </div>
            <div className="divide-y divide-border">
              {linkedDocuments.length === 0 ? (
                <div className="p-4 text-xs text-ink-muted">Aucun document rattaché.</div>
              ) : (
                linkedDocuments.map((d) => (
                  <div key={d.id} className="px-4 py-3 flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-primary shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-ink">{d.name}</div>
                      <div className="text-[11px] text-ink-muted">
                        {d.category} · {d.fileType}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      <ProjectModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        initialProject={project}
        onSubmit={(values) => updateProject(project.id, values)}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteProject(project.id);
          navigate('/projets');
        }}
        title="Supprimer ce projet ?"
        message={`Confirmez-vous la suppression de « ${project.name} » ?`}
        confirmLabel="Supprimer"
      />
    </div>
  );
};
