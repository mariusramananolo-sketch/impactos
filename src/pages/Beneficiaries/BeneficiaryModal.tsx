import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/forms/Modal';
import { useImpact } from '../../context/ImpactContext';
import {
  Beneficiary,
  BeneficiaryCategory,
  BeneficiaryStatus,
} from '../../types';

interface BeneficiaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBeneficiary?: Beneficiary | null;
  onSubmit: (values: Omit<Beneficiary, 'id' | 'notes'>) => void;
}

const STATUSES: BeneficiaryStatus[] = [
  'Actif',
  'En suivi',
  'Parcours terminé',
  'En attente',
  'Archivé',
];

export const BeneficiaryModal: React.FC<BeneficiaryModalProps> = ({
  isOpen,
  onClose,
  initialBeneficiary,
  onSubmit,
}) => {
  const { data } = useImpact();

  const [code, setCode] = useState('');
  const [category, setCategory] = useState<BeneficiaryCategory>('Individu');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'F' | 'M' | 'Non précisé'>('F');
  const [organizationType, setOrganizationType] = useState('');
  const [organizationSize, setOrganizationSize] = useState('');
  const [representative, setRepresentative] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [zone, setZone] = useState('Antananarivo · Analamanga');
  const [sector, setSector] = useState('Agro-industrie');
  const [occupation, setOccupation] = useState('');
  const [registrationDate, setRegistrationDate] = useState('2026-12-01');
  const [status, setStatus] = useState<BeneficiaryStatus>('Actif');
  const [programIds, setProgramIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialBeneficiary) {
      setCode(initialBeneficiary.code);
      setCategory(initialBeneficiary.category);
      setName(initialBeneficiary.name);
      setGender(initialBeneficiary.gender ?? 'Non précisé');
      setOrganizationType(initialBeneficiary.organizationType ?? '');
      setOrganizationSize(initialBeneficiary.organizationSize ?? '');
      setRepresentative(initialBeneficiary.representative ?? '');
      setContact(initialBeneficiary.contact);
      setEmail(initialBeneficiary.email ?? '');
      setZone(initialBeneficiary.zone);
      setSector(initialBeneficiary.sector);
      setOccupation(initialBeneficiary.occupation);
      setRegistrationDate(initialBeneficiary.registrationDate);
      setStatus(initialBeneficiary.status);
      setProgramIds(initialBeneficiary.programIds);
    } else {
      setCode(`BEN-${String(data.beneficiaries.length + 1).padStart(3, '0')}`);
      setCategory('Individu');
      setName('');
      setGender('F');
      setOrganizationType('Coopérative agricole');
      setOrganizationSize('');
      setRepresentative('');
      setContact('+261 34 ');
      setEmail('');
      setZone('Antsirabe · Vakinankaratra');
      setSector('Agro-industrie');
      setOccupation('');
      setRegistrationDate(new Date().toISOString().slice(0, 10));
      setStatus('Actif');
      setProgramIds(data.programs[0] ? [data.programs[0].id] : []);
    }
  }, [isOpen, initialBeneficiary, data.beneficiaries.length, data.programs]);

  const toggleProgram = (id: string) => {
    setProgramIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !zone.trim()) {
      setError('Veuillez renseigner le nom, le contact et la zone géographique.');
      return;
    }
    if (programIds.length === 0) {
      setError('Sélectionnez au moins un programme associé.');
      return;
    }

    onSubmit({
      code: code.trim(),
      category,
      name: name.trim(),
      gender: category === 'Individu' ? gender : undefined,
      organizationType: category === 'Organisation' ? organizationType.trim() : undefined,
      organizationSize:
        category === 'Organisation' && organizationSize.trim()
          ? organizationSize.trim()
          : undefined,
      representative: category === 'Organisation' ? representative.trim() : undefined,
      contact: contact.trim(),
      email: email.trim() || undefined,
      zone: zone.trim(),
      sector: sector.trim(),
      occupation: occupation.trim() || sector.trim(),
      registrationDate,
      programIds,
      status,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialBeneficiary ? 'Modifier le bénéficiaire' : 'Nouveau bénéficiaire'}
      subtitle="Enregistrez un individu ou une organisation dans le répertoire centralisé."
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
            form="beneficiary-form"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
          >
            {initialBeneficiary ? 'Enregistrer' : 'Ajouter le bénéficiaire'}
          </button>
        </>
      }
    >
      <form id="beneficiary-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-[#B95E55]/30 bg-[#B95E55]/10 px-3.5 py-2 text-xs text-[#A2463E] dark:text-[#EA8B82]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Catégorie</label>
            <div className="grid grid-cols-2 rounded-md border border-border bg-canvas p-0.5">
              {(['Individu', 'Organisation'] as BeneficiaryCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded py-1.5 text-xs font-medium transition-colors ${
                    category === cat
                      ? 'bg-surface text-primary shadow-xs'
                      : 'text-ink-muted'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Code</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as BeneficiaryStatus)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink mb-1">
              {category === 'Individu' ? 'Nom complet *' : "Nom de l'organisation *"}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
          {category === 'Individu' ? (
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Sexe (facultatif)
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'F' | 'M' | 'Non précisé')}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                <option value="F">Femme</option>
                <option value="M">Homme</option>
                <option value="Non précisé">Non précisé</option>
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Type d'organisation
              </label>
              <input
                type="text"
                value={organizationType}
                onChange={(e) => setOrganizationType(e.target.value)}
                placeholder="Coopérative, GIE, TPE..."
                className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          )}
        </div>

        {category === 'Organisation' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Responsable / Représentant
              </label>
              <input
                type="text"
                value={representative}
                onChange={(e) => setRepresentative(e.target.value)}
                className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Taille (facultatif)
              </label>
              <input
                type="text"
                value={organizationSize}
                onChange={(e) => setOrganizationSize(e.target.value)}
                placeholder="Ex. 18 membres"
                className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Téléphone / Contact *
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Adresse / Zone *
            </label>
            <input
              type="text"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Date d'inscription
            </label>
            <input
              type="date"
              value={registrationDate}
              onChange={(e) => setRegistrationDate(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Secteur d'activité
            </label>
            <input
              type="text"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              {category === 'Individu' ? 'Profession ou activité' : 'Activité principale'}
            </label>
            <input
              type="text"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1.5">
            Programmes associés *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-md border border-border bg-canvas/40 p-2.5">
            {data.programs
              .filter((p) => p.status !== 'Archivé')
              .map((p) => (
                <label
                  key={p.id}
                  className="flex items-center gap-2 rounded px-2 py-1 text-xs hover:bg-surface cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={programIds.includes(p.id)}
                    onChange={() => toggleProgram(p.id)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="truncate text-ink">{p.name}</span>
                </label>
              ))}
          </div>
        </div>
      </form>
    </Modal>
  );
};
