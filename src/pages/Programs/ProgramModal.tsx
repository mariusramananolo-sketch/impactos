import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/forms/Modal';
import { Program, ProgramStatus } from '../../types';

interface ProgramModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProgram?: Program | null;
  onSubmit: (values: Omit<Program, 'id' | 'history'>) => void;
}

const PROGRAM_STATUSES: ProgramStatus[] = [
  'Planifié',
  'En cours',
  'En pause',
  'Terminé',
  'Archivé',
];

export const ProgramModal: React.FC<ProgramModalProps> = ({
  isOpen,
  onClose,
  initialProgram,
  onSubmit,
}) => {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [sector, setSector] = useState('');
  const [manager, setManager] = useState('Claire RAZAFINDRAKOTO');
  const [status, setStatus] = useState<ProgramStatus>('En cours');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2027-12-31');
  const [budgetPlanned, setBudgetPlanned] = useState('150000000');
  const [description, setDescription] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialProgram) {
      setCode(initialProgram.code);
      setName(initialProgram.name);
      setSector(initialProgram.sector);
      setManager(initialProgram.manager);
      setStatus(initialProgram.status);
      setStartDate(initialProgram.startDate);
      setEndDate(initialProgram.endDate);
      setBudgetPlanned(String(initialProgram.budgetPlanned));
      setDescription(initialProgram.description);
      setObjectivesText(initialProgram.objectives.join('\n'));
    } else {
      setCode(`PRG-${Math.floor(100 + Math.random() * 899)}`);
      setName('');
      setSector('Développement économique');
      setManager('Claire RAZAFINDRAKOTO');
      setStatus('Planifié');
      setStartDate('2026-01-15');
      setEndDate('2027-12-31');
      setBudgetPlanned('180000000');
      setDescription('');
      setObjectivesText('');
    }
  }, [isOpen, initialProgram]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim() || !manager.trim()) {
      setError('Veuillez renseigner le code, le nom et le responsable du programme.');
      return;
    }
    const budget = Number(budgetPlanned);
    if (Number.isNaN(budget) || budget < 0) {
      setError('Le budget prévisionnel doit être un montant valide en MGA.');
      return;
    }
    if (endDate < startDate) {
      setError('La date de fin doit être postérieure à la date de début.');
      return;
    }

    const objectives = objectivesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    onSubmit({
      code: code.trim(),
      name: name.trim(),
      sector: sector.trim() || 'Développement',
      manager: manager.trim(),
      status,
      startDate,
      endDate,
      budgetPlanned: budget,
      description: description.trim(),
      objectives: objectives.length > 0 ? objectives : ['Objectif opérationnel principal'],
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialProgram ? 'Modifier le programme' : 'Nouveau programme'}
      subtitle="Renseignez les informations de cadrage, le responsable et l'enveloppe budgétaire."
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
            form="program-form"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
          >
            {initialProgram ? 'Enregistrer les modifications' : 'Créer le programme'}
          </button>
        </>
      }
    >
      <form id="program-form" onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-md border border-[#B95E55]/30 bg-[#B95E55]/10 px-3.5 py-2.5 text-xs text-[#A2463E] dark:text-[#EA8B82]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Code programme *
            </label>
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
              Nom du programme *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Programme d'appui aux coopératives"
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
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
            <label className="block text-xs font-medium text-ink mb-1">
              Secteur d'intervention
            </label>
            <input
              type="text"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProgramStatus)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              {PROGRAM_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Présentation générale
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Décrivez le contexte, le périmètre et la stratégie d'intervention..."
            className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Objectifs stratégiques (un par ligne)
          </label>
          <textarea
            rows={3}
            value={objectivesText}
            onChange={(e) => setObjectivesText(e.target.value)}
            placeholder="Ex. Former 150 jeunes aux métiers techniques..."
            className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
};
