import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/forms/Modal';
import { useImpact } from '../../context/ImpactContext';
import { Indicator, IndicatorFrequency } from '../../types';

interface IndicatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialIndicator?: Indicator | null;
  onSubmit: (values: Omit<Indicator, 'id' | 'measurements'>) => void;
}

const FREQUENCIES: IndicatorFrequency[] = [
  'Mensuelle',
  'Trimestrielle',
  'Semestrielle',
  'Annuelle',
];

export const IndicatorModal: React.FC<IndicatorModalProps> = ({
  isOpen,
  onClose,
  initialIndicator,
  onSubmit,
}) => {
  const { data } = useImpact();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [definition, setDefinition] = useState('');
  const [unit, setUnit] = useState('personnes');
  const [initialValue, setInitialValue] = useState('0');
  const [targetValue, setTargetValue] = useState('100');
  const [frequency, setFrequency] = useState<IndicatorFrequency>('Trimestrielle');
  const [programId, setProgramId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [collector, setCollector] = useState('Claire RAZAFINDRAKOTO');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialIndicator) {
      setCode(initialIndicator.code);
      setName(initialIndicator.name);
      setDefinition(initialIndicator.definition);
      setUnit(initialIndicator.unit);
      setInitialValue(String(initialIndicator.initialValue));
      setTargetValue(String(initialIndicator.targetValue));
      setFrequency(initialIndicator.frequency);
      setProgramId(initialIndicator.programId);
      setProjectId(initialIndicator.projectId ?? '');
      setCollector(initialIndicator.collector);
    } else {
      setCode(`IND-0${data.indicators.length + 1}`);
      setName('');
      setDefinition('');
      setUnit('bénéficiaires');
      setInitialValue('0');
      setTargetValue('50');
      setFrequency('Trimestrielle');
      setProgramId(data.programs[0]?.id ?? '');
      setProjectId('');
      setCollector('Claire RAZAFINDRAKOTO');
    }
  }, [isOpen, initialIndicator, data.indicators.length, data.programs]);

  const availableProjects = data.projects.filter(
    (p) => !programId || p.programId === programId
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim() || !programId) {
      setError('Veuillez renseigner le code, le libellé et le programme associé.');
      return;
    }
    const target = Number(targetValue);
    if (Number.isNaN(target) || target <= 0) {
      setError("La valeur cible doit être supérieure à 0.");
      return;
    }

    onSubmit({
      code: code.trim(),
      name: name.trim(),
      definition: definition.trim() || name.trim(),
      unit: unit.trim() || 'unités',
      initialValue: Number(initialValue) || 0,
      targetValue: target,
      frequency,
      programId,
      projectId: projectId || undefined,
      collector: collector.trim() || 'Claire RAZAFINDRAKOTO',
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialIndicator ? "Modifier l'indicateur" : 'Nouvel indicateur'}
      subtitle="Définissez la cible, l'unité de mesure et la fréquence de collecte."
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
            form="indicator-form"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
          >
            {initialIndicator ? 'Enregistrer' : "Créer l'indicateur"}
          </button>
        </>
      }
    >
      <form id="indicator-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-[#B95E55]/30 bg-[#B95E55]/10 px-3.5 py-2 text-xs text-[#A2463E] dark:text-[#EA8B82]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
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
          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-ink mb-1">
              Nom de l'indicateur *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Nombre de coopératives certifiées"
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Définition méthodologique
          </label>
          <textarea
            rows={2}
            value={definition}
            onChange={(e) => setDefinition(e.target.value)}
            className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Unité</label>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Valeur initiale
            </label>
            <input
              type="number"
              value={initialValue}
              onChange={(e) => setInitialValue(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm tabular-nums focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Objectif (cible) *
            </label>
            <input
              type="number"
              min={1}
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm tabular-nums focus:border-primary focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Fréquence</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as IndicatorFrequency)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              {FREQUENCIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Programme *</label>
            <select
              value={programId}
              onChange={(e) => {
                setProgramId(e.target.value);
                setProjectId('');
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
              Projet associé (optionnel)
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              <option value="">Niveau programme global</option>
              {availableProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Responsable collecte
            </label>
            <input
              type="text"
              value={collector}
              onChange={(e) => setCollector(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};

interface MeasurementModalProps {
  isOpen: boolean;
  onClose: () => void;
  indicator: Indicator | null;
  onSubmit: (indicatorId: string, values: {
    period: string;
    date: string;
    value: number;
    note?: string;
  }) => void;
}

export const MeasurementModal: React.FC<MeasurementModalProps> = ({
  isOpen,
  onClose,
  indicator,
  onSubmit,
}) => {
  const [period, setPeriod] = useState('Déc 2026');
  const [date, setDate] = useState('2026-12-04');
  const [value, setValue] = useState('0');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!isOpen || !indicator) return;
    setPeriod('Déc 2026');
    setDate(new Date().toISOString().slice(0, 10));
    const latest =
      indicator.measurements.length > 0
        ? indicator.measurements[indicator.measurements.length - 1].value
        : indicator.initialValue;
    setValue(String(latest));
    setNote('');
  }, [isOpen, indicator]);

  if (!indicator) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(value);
    if (Number.isNaN(num)) return;
    onSubmit(indicator.id, {
      period: period.trim() || date,
      date,
      value: num,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Saisir une mesure — ${indicator.code}`}
      subtitle={`${indicator.name} (Cible : ${indicator.targetValue} ${indicator.unit})`}
      size="sm"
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
            form="measurement-form"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
          >
            Enregistrer la mesure
          </button>
        </>
      }
    >
      <form id="measurement-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Libellé période
            </label>
            <input
              type="text"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="Ex. T4 2026"
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Date de relevé
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Valeur mesurée ({indicator.unit}) *
          </label>
          <input
            type="number"
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-md border border-border px-3 py-2 text-sm tabular-nums focus:border-primary focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Observation / Source
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ex. Validation comité régional"
            className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
};
