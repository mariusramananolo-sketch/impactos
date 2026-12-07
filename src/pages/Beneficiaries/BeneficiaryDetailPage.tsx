import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  Building2,
  Edit3,
  FileText,
  Mail,
  MapPin,
  Phone,
  Plus,
  User,
  Users,
} from 'lucide-react';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { useImpact } from '../../context/ImpactContext';
import { COACHING_STAGES } from '../../utils/calculations';
import { formatDateFR, formatShortDateFR } from '../../utils/formatters';
import { BeneficiaryModal } from './BeneficiaryModal';

export const BeneficiaryDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, updateBeneficiary, archiveBeneficiary, addBeneficiaryNote } = useImpact();

  const [editOpen, setEditOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  const beneficiary = data.beneficiaries.find((b) => b.id === id);

  const programs = useMemo(
    () => data.programs.filter((p) => beneficiary?.programIds.includes(p.id)),
    [data.programs, beneficiary?.programIds]
  );

  const activities = useMemo(
    () =>
      data.activities
        .filter((a) => a.beneficiaryIds.includes(id ?? ''))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [data.activities, id]
  );

  const trainings = useMemo(
    () => activities.filter((a) => a.type === 'Atelier de formation'),
    [activities]
  );

  const pathways = useMemo(
    () => data.coachingPathways.filter((cp) => cp.beneficiaryId === id),
    [data.coachingPathways, id]
  );

  const documents = useMemo(
    () =>
      data.documents.filter(
        (d) => d.entityType === 'beneficiaire' && d.entityId === id
      ),
    [data.documents, id]
  );

  if (!beneficiary) {
    return (
      <EmptyState
        icon={Users}
        title="Bénéficiaire introuvable"
        description="Cette fiche n'existe pas ou a été supprimée."
        actionLabel="Retour aux bénéficiaires"
        onAction={() => navigate('/beneficiaires')}
      />
    );
  }

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addBeneficiaryNote(beneficiary.id, noteInput.trim());
    setNoteInput('');
  };

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            to="/beneficiaires"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Retour aux bénéficiaires</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-ink">
              {beneficiary.name}
            </h1>
            <StatusIndicator status={beneficiary.status} />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="font-mono">{beneficiary.code}</span>
            <span aria-hidden="true">·</span>
            <span>{beneficiary.category}</span>
            <span aria-hidden="true">·</span>
            <span>{beneficiary.sector}</span>
            <span aria-hidden="true">·</span>
            <span>Inscrit le {formatDateFR(beneficiary.registrationDate)}</span>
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
          {beneficiary.status !== 'Archivé' && (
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Profile + Programs + Documents */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-lg border border-border bg-surface p-4 space-y-4">
            <h2 className="font-display text-base font-semibold text-ink">
              Informations générales
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                {beneficiary.category === 'Organisation' ? (
                  <Building2 className="h-4 w-4 text-[#C18A55] mt-0.5" />
                ) : (
                  <User className="h-4 w-4 text-[#5483A2] mt-0.5" />
                )}
                <div>
                  <div className="text-xs text-ink-muted">
                    {beneficiary.category === 'Organisation' ? 'Activité & type' : 'Profession / activité'}
                  </div>
                  <div className="font-medium text-ink">{beneficiary.occupation}</div>
                  {beneficiary.organizationType && (
                    <div className="text-xs text-ink-muted">
                      {beneficiary.organizationType}
                      {beneficiary.organizationSize ? ` · ${beneficiary.organizationSize}` : ''}
                    </div>
                  )}
                  {beneficiary.representative && (
                    <div className="text-xs text-ink-muted">
                      Responsable : {beneficiary.representative}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-ink-muted mt-0.5" />
                <div>
                  <div className="text-xs text-ink-muted">Contact</div>
                  <div className="font-medium text-ink tabular-nums">
                    {beneficiary.contact}
                  </div>
                </div>
              </div>

              {beneficiary.email && (
                <div className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 text-ink-muted mt-0.5" />
                  <div>
                    <div className="text-xs text-ink-muted">Messagerie</div>
                    <div className="font-medium text-ink">{beneficiary.email}</div>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-ink-muted mt-0.5" />
                <div>
                  <div className="text-xs text-ink-muted">Zone / Adresse</div>
                  <div className="font-medium text-ink">{beneficiary.zone}</div>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-border bg-surface overflow-hidden">
            <div className="border-b border-border px-4 py-3.5">
              <h2 className="font-display text-base font-semibold text-ink">
                Programmes suivis ({programs.length})
              </h2>
            </div>
            <div className="divide-y divide-border">
              {programs.map((p) => (
                <Link
                  key={p.id}
                  to={`/programmes/${p.id}`}
                  className="block px-4 py-3 hover:bg-canvas/60"
                >
                  <div className="text-sm font-medium text-ink">{p.name}</div>
                  <div className="text-xs text-ink-muted">
                    {p.code} · {p.manager}
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-border bg-surface overflow-hidden">
            <div className="border-b border-border px-4 py-3.5">
              <h2 className="font-display text-base font-semibold text-ink">
                Documents associés ({documents.length})
              </h2>
            </div>
            <div className="divide-y divide-border">
              {documents.length === 0 ? (
                <div className="p-4 text-xs text-ink-muted">Aucun document rattaché.</div>
              ) : (
                documents.map((doc) => (
                  <div key={doc.id} className="px-4 py-3 flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-primary shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-ink">{doc.name}</div>
                      <div className="text-[11px] text-ink-muted">
                        {doc.category} · {doc.fileType} · {formatShortDateFR(doc.addedDate)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Pathways, Activities, Trainings, Notes */}
        <div className="lg:col-span-8 space-y-4">
          {/* Pathways & Coaching */}
          <section className="rounded-lg border border-border bg-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
              <h2 className="font-display text-base font-semibold text-ink">
                Parcours d'accompagnement & séances de coaching
              </h2>
              <Link to="/parcours" className="text-xs font-medium text-primary hover:underline">
                Gérer les parcours
              </Link>
            </div>
            {pathways.length === 0 ? (
              <div className="p-6 text-xs text-ink-muted">
                Aucun parcours d'accompagnement individualisé ouvert pour ce bénéficiaire.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {pathways.map((cp) => (
                  <div key={cp.id} className="p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-ink">
                          Conseiller : {cp.coach}
                        </div>
                        <div className="text-xs text-ink-muted tabular-nums">
                          Du {formatShortDateFR(cp.startDate)} au {formatShortDateFR(cp.targetEndDate)}
                        </div>
                      </div>
                      <StatusIndicator status={cp.status} compact />
                    </div>
                    <ProgressBar value={cp.progressScore} />
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {COACHING_STAGES.map((st) => {
                        const done = cp.completedStages.includes(st.key);
                        return (
                          <div
                            key={st.key}
                            className={`rounded border px-2.5 py-2 text-[11px] ${
                              done
                                ? 'border-primary/30 bg-primary/8 text-primary font-medium'
                                : cp.currentStage === st.key
                                ? 'border-primary/40 bg-surface-secondary text-ink font-medium'
                                : 'border-border text-ink-muted'
                            }`}
                          >
                            {st.shortLabel}
                          </div>
                        );
                      })}
                    </div>
                    {cp.sessions.length > 0 && (
                      <div className="border-t border-border pt-3 space-y-2">
                        <div className="text-xs font-semibold text-ink-muted">
                          Séances enregistrées ({cp.sessions.length})
                        </div>
                        {cp.sessions.map((s) => (
                          <div key={s.id} className="rounded bg-canvas px-3 py-2 text-xs">
                            <div className="flex items-center justify-between font-medium text-ink">
                              <span>{s.topic}</span>
                              <span className="text-ink-muted tabular-nums">
                                {formatShortDateFR(s.date)} · {s.durationMinutes} min
                              </span>
                            </div>
                            <p className="mt-0.5 text-ink-muted">{s.notes}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Trainings + Full Activity History */}
          <section className="rounded-lg border border-border bg-surface overflow-hidden">
            <div className="border-b border-border px-4 py-3.5 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Historique des activités & formations ({activities.length})
              </h2>
              <span className="text-xs text-ink-muted tabular-nums">
                dont {trainings.length} formation(s)
              </span>
            </div>
            {activities.length === 0 ? (
              <div className="p-6 text-xs text-ink-muted">
                Aucune participation à une activité enregistrée.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-medium text-ink">{act.title}</div>
                      <div className="text-xs text-ink-muted">
                        {act.type} · {act.location}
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
                ))}
              </div>
            )}
          </section>

          {/* Internal Notes */}
          <section className="rounded-lg border border-border bg-surface p-4 space-y-4">
            <h2 className="font-display text-base font-semibold text-ink">
              Notes internes de suivi
            </h2>
            <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Ajouter une observation terrain ou note de suivi..."
                className="flex-1 rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>Ajouter</span>
              </button>
            </form>

            {beneficiary.notes.length === 0 ? (
              <p className="text-xs text-ink-muted">Aucune note interne enregistrée.</p>
            ) : (
              <div className="divide-y divide-border">
                {beneficiary.notes.map((note) => (
                  <div key={note.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span className="font-medium text-ink">{note.author}</span>
                      <span className="tabular-nums">{formatShortDateFR(note.date)}</span>
                    </div>
                    <p className="mt-1 text-sm text-ink">{note.content}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <BeneficiaryModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        initialBeneficiary={beneficiary}
        onSubmit={(values) => updateBeneficiary(beneficiary.id, values)}
      />

      <ConfirmDialog
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        onConfirm={() => archiveBeneficiary(beneficiary.id)}
        title="Archiver ce bénéficiaire ?"
        message={`Confirmez-vous l'archivage de « ${beneficiary.name} » ?`}
        confirmLabel="Archiver"
        variant="warning"
      />
    </div>
  );
};
