import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/forms/Modal';
import { useImpact } from '../../context/ImpactContext';
import { Activity, ActivityStatus, ActivityType } from '../../types';

interface ActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialActivity?: Activity | null;
  onSubmit: (values: Omit<Activity, 'id'>) => void;
}

const ACTIVITY_TYPES: ActivityType[] = [
  'Atelier de formation',
  'Séance de coaching',
  'Visite de terrain',
  'Réunion de coordination',
  'Campagne de sensibilisation',
  'Accompagnement individuel',
];

const ACTIVITY_STATUSES: ActivityStatus[] = [
  'Planifiée',
  'En cours',
  'Réalisée',
  'Annulée',
];

export const ActivityModal: React.FC<ActivityModalProps> = ({
  isOpen,
  onClose,
  initialActivity,
  onSubmit,
}) => {
  const { data } = useImpact();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<ActivityType>('Atelier de formation');
  const [programId, setProgramId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [manager, setManager] = useState('Claire RAZAFINDRAKOTO');
  const [date, setDate] = useState('2026-12-10');
  const [location, setLocation] = useState('Antsirabe');
  const [status, setStatus] = useState<ActivityStatus>('Planifiée');
  const [description, setDescription] = useState('');
  const [observedResults, setObservedResults] = useState('');
  const [evidenceRef, setEvidenceRef] = useState('');
  const [beneficiaryIds, setBeneficiaryIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialActivity) {
      setTitle(initialActivity.title);
      setType(initialActivity.type);
      setProgramId(initialActivity.programId);
      setProjectId(initialActivity.projectId);
      setManager(initialActivity.manager);
      setDate(initialActivity.date);
      setLocation(initialActivity.location);
      setStatus(initialActivity.status);
      setDescription(initialActivity.description);
      setObservedResults(initialActivity.observedResults);
      setEvidenceRef(initialActivity.evidenceRef ?? '');
      setBeneficiaryIds(initialActivity.beneficiaryIds);
    } else {
      const firstProg = data.programs[0]?.id ?? '';
      const firstProj =
        data.projects.find((p) => p.programId === firstProg)?.id ??
        data.projects[0]?.id ??
        '';
      setTitle('');
      setType('Atelier de formation');
      setProgramId(firstProg);
      setProjectId(firstProj);
      setManager('Claire RAZAFINDRAKOTO');
      setDate('2026-12-12');
      setLocation('Antananarivo');
      setStatus('Planifiée');
      setDescription('');
      setObservedResults('');
      setEvidenceRef('');
      setBeneficiaryIds([]);
    }
  }, [isOpen, initialActivity, data.programs, data.projects]);

  const availableProjects = data.projects.filter(
    (p) => !programId || p.programId === programId
  );

  const toggleBeneficiary = (id: string) => {
    setBeneficiaryIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !programId || !projectId) {
      setError('Veuillez renseigner l’intitulé, le programme et le projet associé.');
      return;
    }
    onSubmit({
      title: title.trim(),
      type,
      description: description.trim(),
      programId,
      projectId,
      manager: manager.trim() || 'Claire RAZAFINDRAKOTO',
      date,
      location: location.trim() || 'Madagascar',
      beneficiaryIds,
      status,
      observedResults: observedResults.trim(),
      evidenceRef: evidenceRef.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialActivity ? "Modifier l'activité" : 'Nouvelle activité'}
      subtitle="Planifiez ou enregistrez une intervention terrain rattachée à un projet."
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
            form="activity-form"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
          >
            {initialActivity ? 'Enregistrer' : "Créer l'activité"}
          </button>
        </>
      }
    >
      <form id="activity-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-[#B95E55]/30 bg-[#B95E55]/10 px-3.5 py-2 text-xs text-[#A2463E] dark:text-[#EA8B82]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink mb-1">
              Intitulé de l'activité *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Atelier de gestion financière des coopératives"
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ActivityType)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              {ACTIVITY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Programme associé *
            </label>
            <select
              value={programId}
              onChange={(e) => {
                const nextProg = e.target.value;
                setProgramId(nextProg);
                const first = data.projects.find((p) => p.programId === nextProg);
                if (first) setProjectId(first.id);
              }}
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
              Projet associé *
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              {availableProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Lieu</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Responsable</label>
            <input
              type="text"
              value={manager}
              onChange={(e) => setManager(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ActivityStatus)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              {ACTIVITY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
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

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Bénéficiaires participants ({beneficiaryIds.length} sélectionnés)
          </label>
          <div className="max-h-36 overflow-y-auto rounded-md border border-border p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-canvas/40">
            {data.beneficiaries
              .filter((b) => b.status !== 'Archivé')
              .map((b) => (
                <label
                  key={b.id}
                  className="flex items-center gap-2 rounded px-2 py-1 text-xs hover:bg-surface cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={beneficiaryIds.includes(b.id)}
                    onChange={() => toggleBeneficiary(b.id)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="truncate text-ink">{b.name}</span>
                </label>
              ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink mb-1">
              Résultats observés
            </label>
            <input
              type="text"
              value={observedResults}
              onChange={(e) => setObservedResults(e.target.value)}
              placeholder="Constatations concrètes ou livrables produits..."
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Pièce justificative (réf.)
            </label>
            <input
              type="text"
              value={evidenceRef}
              onChange={(e) => setEvidenceRef(e.target.value)}
              placeholder="Ex. PV-2026-12.pdf"
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
