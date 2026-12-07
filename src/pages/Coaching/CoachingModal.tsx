import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/forms/Modal';
import { useImpact } from '../../context/ImpactContext';
import { CoachingPathway, CoachingPathwayStatus, CoachingStageKey } from '../../types';
import { COACHING_STAGES } from '../../utils/calculations';

interface PathwayModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPathway?: CoachingPathway | null;
  onSubmit: (values: Omit<CoachingPathway, 'id' | 'sessions'>) => void;
}

export const PathwayModal: React.FC<PathwayModalProps> = ({
  isOpen,
  onClose,
  initialPathway,
  onSubmit,
}) => {
  const { data } = useImpact();

  const [beneficiaryId, setBeneficiaryId] = useState('');
  const [programId, setProgramId] = useState('');
  const [coach, setCoach] = useState('Claire RAZAFINDRAKOTO');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [targetEndDate, setTargetEndDate] = useState('2027-06-30');
  const [currentStage, setCurrentStage] = useState<CoachingStageKey>('diagnostic');
  const [status, setStatus] = useState<CoachingPathwayStatus>('Actif');
  const [objectivesText, setObjectivesText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialPathway) {
      setBeneficiaryId(initialPathway.beneficiaryId);
      setProgramId(initialPathway.programId);
      setCoach(initialPathway.coach);
      setStartDate(initialPathway.startDate);
      setTargetEndDate(initialPathway.targetEndDate);
      setCurrentStage(initialPathway.currentStage);
      setStatus(initialPathway.status);
      setObjectivesText(initialPathway.objectives.join('\n'));
    } else {
      const activeBens = data.beneficiaries.filter((b) => b.status !== 'Archivé');
      setBeneficiaryId(activeBens[0]?.id ?? '');
      setProgramId(data.programs[0]?.id ?? '');
      setCoach('Claire RAZAFINDRAKOTO');
      setStartDate(new Date().toISOString().slice(0, 10));
      setTargetEndDate('2027-06-30');
      setCurrentStage('diagnostic');
      setStatus('Actif');
      setObjectivesText('');
    }
  }, [isOpen, initialPathway, data.beneficiaries, data.programs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!beneficiaryId || !programId || !coach.trim()) {
      setError('Veuillez sélectionner un bénéficiaire, un programme et un conseiller.');
      return;
    }

    const stageIdx = COACHING_STAGES.findIndex((s) => s.key === currentStage);
    const completedStages = initialPathway
      ? initialPathway.completedStages
      : COACHING_STAGES.slice(0, Math.max(0, stageIdx)).map((s) => s.key);
    const progressScore = Math.round(
      (completedStages.length / COACHING_STAGES.length) * 100
    );

    const objectives = objectivesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    onSubmit({
      beneficiaryId,
      programId,
      coach: coach.trim(),
      startDate,
      targetEndDate,
      objectives:
        objectives.length > 0 ? objectives : ['Structurer le plan de développement individuel'],
      currentStage,
      completedStages,
      progressScore: initialPathway ? initialPathway.progressScore : progressScore,
      status,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialPathway ? 'Modifier le parcours' : "Nouveau parcours d'accompagnement"}
      subtitle="Associez un bénéficiaire à un conseiller et définissez les objectifs du suivi."
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-secondary"
          >
            Annuler
          </button>
          <button
            type="submit"
            form="pathway-form"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
          >
            {initialPathway ? 'Enregistrer' : 'Créer le parcours'}
          </button>
        </>
      }
    >
      <form id="pathway-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-[#B95E55]/30 bg-[#B95E55]/10 px-3.5 py-2 text-xs text-[#A2463E] dark:text-[#EA8B82]">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Bénéficiaire accompagné *
          </label>
          <select
            value={beneficiaryId}
            onChange={(e) => setBeneficiaryId(e.target.value)}
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            {data.beneficiaries
              .filter((b) => b.status !== 'Archivé')
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.category})
                </option>
              ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Programme *</label>
            <select
              value={programId}
              onChange={(e) => setProgramId(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              {data.programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Conseiller / Coach *
            </label>
            <input
              type="text"
              value={coach}
              onChange={(e) => setCoach(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Date début</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Échéance</label>
            <input
              type="date"
              value={targetEndDate}
              onChange={(e) => setTargetEndDate(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CoachingPathwayStatus)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              <option value="Actif">Actif</option>
              <option value="En pause">En pause</option>
              <option value="Terminé">Terminé</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Étape actuelle
          </label>
          <select
            value={currentStage}
            onChange={(e) => setCurrentStage(e.target.value as CoachingStageKey)}
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            {COACHING_STAGES.map((st) => (
              <option key={st.key} value={st.key}>
                {st.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Objectifs d'accompagnement (un par ligne)
          </label>
          <textarea
            rows={3}
            value={objectivesText}
            onChange={(e) => setObjectivesText(e.target.value)}
            placeholder="Ex. Mettre en place un suivi de trésorerie hebdomadaire..."
            className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
};

interface SessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  pathwayId: string | null;
  onSubmit: (pathwayId: string, values: {
    date: string;
    durationMinutes: number;
    topic: string;
    notes: string;
    nextSteps: string;
    completed: boolean;
  }) => void;
}

export const SessionModal: React.FC<SessionModalProps> = ({
  isOpen,
  onClose,
  pathwayId,
  onSubmit,
}) => {
  const { data } = useImpact();
  const [selectedPathwayId, setSelectedPathwayId] = useState('');
  const [date, setDate] = useState('2026-12-12');
  const [duration, setDuration] = useState('60');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [nextSteps, setNextSteps] = useState('');
  const [completed, setCompleted] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedPathwayId(pathwayId ?? data.coachingPathways[0]?.id ?? '');
    setDate(new Date().toISOString().slice(0, 10));
    setDuration('60');
    setTopic('');
    setNotes('');
    setNextSteps('');
    setCompleted(true);
  }, [isOpen, pathwayId, data.coachingPathways]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPathwayId || !topic.trim()) return;
    onSubmit(selectedPathwayId, {
      date,
      durationMinutes: Number(duration) || 60,
      topic: topic.trim(),
      notes: notes.trim(),
      nextSteps: nextSteps.trim(),
      completed,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Enregistrer une séance de coaching"
      subtitle="Planifiez un rendez-vous ou documentez une séance réalisée."
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-secondary"
          >
            Annuler
          </button>
          <button
            type="submit"
            form="session-form"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
          >
            Enregistrer la séance
          </button>
        </>
      }
    >
      <form id="session-form" onSubmit={handleSubmit} className="space-y-4">
        {!pathwayId && (
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Parcours / Bénéficiaire *
            </label>
            <select
              value={selectedPathwayId}
              onChange={(e) => setSelectedPathwayId(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              {data.coachingPathways.map((cp) => {
                const ben = data.beneficiaries.find((b) => b.id === cp.beneficiaryId);
                return (
                  <option key={cp.id} value={cp.id}>
                    {ben?.name ?? cp.beneficiaryId} — {cp.coach}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink mb-1">
              Sujet de la séance *
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Ex. Revue commerciale et prospection"
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Durée (min)</label>
            <input
              type="number"
              min={15}
              step={15}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm tabular-nums focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <label className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={completed}
              onChange={(e) => setCompleted(e.target.checked)}
              className="rounded border-border text-primary"
            />
            <span>Séance déjà réalisée</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Notes de séance
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Points abordés, constats et avancées..."
            className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Prochaines étapes convenues
          </label>
          <input
            type="text"
            value={nextSteps}
            onChange={(e) => setNextSteps(e.target.value)}
            className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
};
