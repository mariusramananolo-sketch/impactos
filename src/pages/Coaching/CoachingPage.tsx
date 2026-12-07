import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Check,
  Clock,
  Edit3,
  MessageSquarePlus,
  Plus,
  Route as RouteIcon,
  Search,
  Trash2,
} from 'lucide-react';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { useImpact } from '../../context/ImpactContext';
import { CoachingPathway } from '../../types';
import { COACHING_STAGES } from '../../utils/calculations';
import { formatShortDateFR } from '../../utils/formatters';
import { PathwayModal, SessionModal } from './CoachingModal';

interface CoachingPageProps {
  defaultTab?: 'pathways' | 'sessions';
}

export const CoachingPage: React.FC<CoachingPageProps> = ({ defaultTab = 'pathways' }) => {
  const {
    data,
    addCoachingPathway,
    updateCoachingPathway,
    addCoachingSession,
    setCoachingStage,
    deleteCoachingPathway,
  } = useImpact();

  const [tab, setTab] = useState<'pathways' | 'sessions'>(defaultTab);
  const [search, setSearch] = useState('');
  const [coachFilter, setCoachFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [pathwayModalOpen, setPathwayModalOpen] = useState(false);
  const [editingPathway, setEditingPathway] = useState<CoachingPathway | null>(null);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [sessionTargetPathwayId, setSessionTargetPathwayId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CoachingPathway | null>(null);

  // Sync tab when navigating between /parcours and /coaching
  React.useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  const coaches = useMemo(
    () => Array.from(new Set(data.coachingPathways.map((c) => c.coach))).sort(),
    [data.coachingPathways]
  );

  const filteredPathways = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.coachingPathways.filter((cp) => {
      if (coachFilter !== 'all' && cp.coach !== coachFilter) return false;
      if (statusFilter !== 'all' && cp.status !== statusFilter) return false;
      if (q) {
        const ben = data.beneficiaries.find((b) => b.id === cp.beneficiaryId);
        const prog = data.programs.find((p) => p.id === cp.programId);
        return (
          (ben?.name.toLowerCase().includes(q) ?? false) ||
          cp.coach.toLowerCase().includes(q) ||
          (prog?.name.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [data.coachingPathways, data.beneficiaries, data.programs, search, coachFilter, statusFilter]);

  const allSessions = useMemo(() => {
    return filteredPathways
      .flatMap((cp) => {
        const ben = data.beneficiaries.find((b) => b.id === cp.beneficiaryId);
        const prog = data.programs.find((p) => p.id === cp.programId);
        return cp.sessions.map((s) => ({
          session: s,
          pathway: cp,
          beneficiaryName: ben?.name ?? 'Bénéficiaire',
          beneficiaryId: cp.beneficiaryId,
          programName: prog?.name ?? 'Programme',
        }));
      })
      .sort((a, b) => new Date(b.session.date).getTime() - new Date(a.session.date).getTime());
  }, [filteredPathways, data.beneficiaries, data.programs]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            {tab === 'pathways' ? "Parcours d'accompagnement" : 'Coaching & séances'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Suivez la progression des bénéficiaires en 5 étapes et consignez les séances de conseil.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex rounded-md border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setTab('pathways')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'pathways'
                  ? 'bg-primary text-primary-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Parcours ({filteredPathways.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('sessions')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'sessions'
                  ? 'bg-primary text-primary-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Séances ({allSessions.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSessionTargetPathwayId(null);
              setSessionModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface-secondary whitespace-nowrap"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>Nouvelle séance</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingPathway(null);
              setPathwayModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Nouveau parcours</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 rounded-lg border border-border bg-surface p-3.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un bénéficiaire, un coach ou un programme..."
            className="w-full rounded-md border border-border bg-canvas py-2 pl-9 pr-3 text-sm focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={coachFilter}
            onChange={(e) => setCoachFilter(e.target.value)}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="all">Tous les conseillers</option>
            {coaches.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="all">Tous les statuts</option>
            <option value="Actif">Actif</option>
            <option value="En pause">En pause</option>
            <option value="Terminé">Terminé</option>
          </select>
        </div>
      </div>

      {/* Tab Content */}
      {tab === 'pathways' ? (
        filteredPathways.length === 0 ? (
          <EmptyState
            icon={RouteIcon}
            title="Aucun parcours d'accompagnement"
            description="Créez un parcours pour suivre un bénéficiaire étape par étape."
            actionLabel="Nouveau parcours"
            onAction={() => {
              setEditingPathway(null);
              setPathwayModalOpen(true);
            }}
          />
        ) : (
          <div className="space-y-4">
            {filteredPathways.map((cp) => {
              const ben = data.beneficiaries.find((b) => b.id === cp.beneficiaryId);
              const prog = data.programs.find((p) => p.id === cp.programId);
              return (
                <div
                  key={cp.id}
                  className="rounded-lg border border-border bg-surface p-4 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                          to={`/beneficiaires/${cp.beneficiaryId}`}
                          className="font-display text-base font-semibold text-ink hover:text-primary hover:underline"
                        >
                          {ben?.name ?? 'Bénéficiaire'}
                        </Link>
                        <StatusIndicator status={cp.status} compact />
                      </div>
                      <div className="mt-0.5 text-xs text-ink-muted">
                        {prog?.name ?? 'Programme'} · Conseiller : {cp.coach} ·{' '}
                        <span className="tabular-nums">
                          {formatShortDateFR(cp.startDate)} → {formatShortDateFR(cp.targetEndDate)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSessionTargetPathwayId(cp.id);
                          setSessionModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-surface-secondary"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5 text-primary" />
                        <span>Séance ({cp.sessions.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPathway(cp);
                          setPathwayModalOpen(true);
                        }}
                        className="rounded border border-border p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-ink"
                        title="Modifier"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cp)}
                        className="rounded border border-border p-1.5 text-ink-muted hover:bg-[#B95E55]/10 hover:text-[#B95E55]"
                        title="Supprimer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Interactive 5-stage timeline */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>Progression des étapes (cliquez pour valider/rouvrir une étape)</span>
                      <span className="font-semibold text-ink tabular-nums">
                        {cp.progressScore} %
                      </span>
                    </div>
                    <ProgressBar value={cp.progressScore} showLabel={false} />
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
                      {COACHING_STAGES.map((stage) => {
                        const isCompleted = cp.completedStages.includes(stage.key);
                        const isCurrent = cp.currentStage === stage.key && !isCompleted;
                        return (
                          <button
                            key={stage.key}
                            type="button"
                            onClick={() => setCoachingStage(cp.id, stage.key, !isCompleted)}
                            className={`flex items-center gap-2 rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                              isCompleted
                                ? 'border-primary/30 bg-primary/10 text-primary font-medium'
                                : isCurrent
                                ? 'border-primary bg-surface-secondary text-primary font-medium'
                                : 'border-border bg-surface text-ink-muted hover:bg-canvas'
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <Clock className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span className="truncate">{stage.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Objectives + last session preview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-border pt-3 text-xs">
                    <div>
                      <div className="font-semibold text-ink-muted mb-1">Objectifs définis</div>
                      <ul className="space-y-1 text-ink">
                        {cp.objectives.map((o, i) => (
                          <li key={i}>— {o}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-ink-muted mb-1">
                        Dernière séance enregistrée
                      </div>
                      {cp.sessions.length === 0 ? (
                        <span className="text-ink-muted">Aucune séance enregistrée.</span>
                      ) : (
                        <div className="text-ink">
                          <div className="font-medium">
                            {cp.sessions[0].topic} ·{' '}
                            <span className="text-ink-muted tabular-nums">
                              {formatShortDateFR(cp.sessions[0].date)}
                            </span>
                          </div>
                          <p className="text-ink-muted mt-0.5 line-clamp-2">
                            {cp.sessions[0].notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : allSessions.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Aucune séance de coaching"
          description="Enregistrez une séance de conseil ou de suivi pour un bénéficiaire."
          actionLabel="Nouvelle séance"
          onAction={() => {
            setSessionTargetPathwayId(null);
            setSessionModalOpen(true);
          }}
        />
      ) : (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="divide-y divide-border">
            {allSessions.map(({ session, pathway, beneficiaryName, beneficiaryId, programName }) => (
              <div
                key={session.id}
                className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-canvas/50"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-ink">{session.topic}</span>
                    <StatusIndicator
                      status={session.completed ? 'Réalisée' : 'Planifiée'}
                      compact
                    />
                  </div>
                  <div className="text-xs text-ink-muted">
                    Bénéficiaire :{' '}
                    <Link
                      to={`/beneficiaires/${beneficiaryId}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {beneficiaryName}
                    </Link>{' '}
                    · Coach : {pathway.coach} · {programName}
                  </div>
                  {session.notes && (
                    <p className="text-xs text-ink pt-1">{session.notes}</p>
                  )}
                  {session.nextSteps && (
                    <p className="text-xs text-ink-muted">
                      Prochaine étape : <span className="text-ink">{session.nextSteps}</span>
                    </p>
                  )}
                </div>
                <div className="text-xs text-ink-muted tabular-nums shrink-0 sm:text-right">
                  <div className="font-medium text-ink">
                    {formatShortDateFR(session.date)}
                  </div>
                  <div>{session.durationMinutes} min</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <PathwayModal
        isOpen={pathwayModalOpen}
        onClose={() => setPathwayModalOpen(false)}
        initialPathway={editingPathway}
        onSubmit={(values) => {
          if (editingPathway) updateCoachingPathway(editingPathway.id, values);
          else addCoachingPathway(values);
        }}
      />

      <SessionModal
        isOpen={sessionModalOpen}
        onClose={() => setSessionModalOpen(false)}
        pathwayId={sessionTargetPathwayId}
        onSubmit={(pid, values) => addCoachingSession(pid, values)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCoachingPathway(deleteTarget.id);
        }}
        title="Supprimer ce parcours ?"
        message="Confirmez-vous la suppression de ce parcours d'accompagnement et de ses séances associées ?"
        confirmLabel="Supprimer"
      />
    </div>
  );
};
