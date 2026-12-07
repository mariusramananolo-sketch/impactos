import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/forms/Modal';
import { useImpact } from '../../context/ImpactContext';
import { Project, ProjectStatus } from '../../types';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProject?: Project | null;
  defaultProgramId?: string;
  onSubmit: (values: Omit<Project, 'id' | 'history'>) => void;
}

const PROJECT_STATUSES: ProjectStatus[] = [
  'Planifié',
  'En cours',
  'En retard',
  'Suspendu',
  'Terminé',
];

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  onClose,
  initialProject,
  defaultProgramId,
  onSubmit,
}) => {
  const { data } = useImpact();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [programId, setProgramId] = useState('');
  const [manager, setManager] = useState('Claire RAZAFINDRAKOTO');
  const [zone, setZone] = useState('Antananarivo · Analamanga');
  const [startDate, setStartDate] = useState('2026-01-15');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [budgetPlanned, setBudgetPlanned] = useState('80000000');
  const [budgetSpent, setBudgetSpent] = useState('0');
  const [status, setStatus] = useState<ProjectStatus>('Planifié');
  const [progress, setProgress] = useState('0');
  const [description, setDescription] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [resultsText, setResultsText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialProject) {
      setCode(initialProject.code);
      setName(initialProject.name);
      setProgramId(initialProject.programId);
      setManager(initialProject.manager);
      setZone(initialProject.zone);
      setStartDate(initialProject.startDate);
      setEndDate(initialProject.endDate);
      setBudgetPlanned(String(initialProject.budgetPlanned));
      setBudgetSpent(String(initialProject.budgetSpent));
      setStatus(initialProject.status);
      setProgress(String(initialProject.progress));
      setDescription(initialProject.description);
      setObjectivesText(initialProject.objectives.join('\n'));
      setResultsText(initialProject.expectedResults.join('\n'));
    } else {
      setCode(`PRJ-${Math.floor(100 + Math.random() * 899)}`);
      setName('');
      setProgramId(defaultProgramId ?? data.programs[0]?.id ?? '');
      setManager('Claire RAZAFINDRAKOTO');
      setZone('Antsirabe · Vakinankaratra');
      setStartDate('2026-03-01');
      setEndDate('2027-02-28');
      setBudgetPlanned('95000000');
      setBudgetSpent('0');
      setStatus('Planifié');
      setProgress('10');
      setDescription('');
      setObjectivesText('');
      setResultsText('');
    }
  }, [isOpen, initialProject, defaultProgramId, data.programs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !programId || !manager.trim()) {
      setError('Veuillez renseigner le nom, le programme associé et le responsable.');
      return;
    }
    if (endDate < startDate) {
      setError('La date de fin doit être postérieure à la date de début.');
      return;
    }
    const planned = Number(budgetPlanned) || 0;
    const spent = Number(budgetSpent) || 0;
    const prog = Math.max(0, Math.min(100, Number(progress) || 0));

    onSubmit({
      code: code.trim(),
      name: name.trim(),
      description: description.trim(),
      programId,
      manager: manager.trim(),
      zone: zone.trim() || 'Madagascar',
      startDate,
      endDate,
      objectives: objectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      expectedResults: resultsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      budgetPlanned: planned,
      budgetSpent: spent,
      status,
      progress: prog,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialProject ? 'Modifier le projet' : 'Nouveau projet'}
      subtitle="Associez ce projet à un programme et définissez son suivi opérationnel."
      size="lg"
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
            form="project-form"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
          >
            {initialProject ? 'Enregistrer' : 'Créer le projet'}
          </button>
        </>
      }
    >
      <form id="project-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-[#B95E55]/30 bg-[#B95E55]/10 px-3.5 py-2 text-xs text-[#A2463E] dark:text-[#EA8B82]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Code *</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink mb-1">
              Nom du projet *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Programme associé *
            </label>
            <select
              value={programId}
              onChange={(e) => setProgramId(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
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
              Zone d'intervention
            </label>
            <input
              type="text"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              placeholder="Ex. Antsirabe · Vakinankaratra"
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Responsable *
            </label>
            <input
              type="text"
              value={manager}
              onChange={(e) => setManager(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Avancement (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm tabular-nums focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Date de début
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Date de fin
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Budget prévisionnel (MGA)
            </label>
            <input
              type="number"
              min={0}
              step={100000}
              value={budgetPlanned}
              onChange={(e) => setBudgetPlanned(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm tabular-nums focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Dépenses suivies (MGA)
            </label>
            <input
              type="number"
              min={0}
              step={100000}
              value={budgetSpent}
              onChange={(e) => setBudgetSpent(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm tabular-nums focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Objectifs (un par ligne)
            </label>
            <textarea
              rows={3}
              value={objectivesText}
              onChange={(e) => setObjectivesText(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Résultats attendus (un par ligne)
            </label>
            <textarea
              rows={3}
              value={resultsText}
              onChange={(e) => setResultsText(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
