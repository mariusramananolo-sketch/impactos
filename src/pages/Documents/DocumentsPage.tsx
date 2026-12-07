import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  FileText,
  FolderOpen,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Modal } from '../../components/forms/Modal';
import { useImpact } from '../../context/ImpactContext';
import {
  DocumentCategory,
  DocumentFileType,
  DocumentItem,
} from '../../types';
import { formatShortDateFR } from '../../utils/formatters';

const CATEGORIES: DocumentCategory[] = [
  'Cadre logique',
  "Rapport d'activité",
  'Convention',
  'Support de formation',
  'Fiche bénéficiaire',
  'Évaluation',
];

const FILE_TYPES: DocumentFileType[] = ['PDF', 'XLSX', 'DOCX', 'CSV'];

export const DocumentsPage: React.FC = () => {
  const { data, addDocument, deleteDocument } = useImpact();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [detailDoc, setDetailDoc] = useState<DocumentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<DocumentCategory>("Rapport d'activité");
  const [fileType, setFileType] = useState<DocumentFileType>('PDF');
  const [entityType, setEntityType] = useState<DocumentItem['entityType']>('programme');
  const [entityId, setEntityId] = useState('');
  const [author, setAuthor] = useState(data.settings.userName);
  const [sizeLabel, setSizeLabel] = useState('1,2 Mo');
  const [description, setDescription] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.documents]
      .filter((d) => {
        if (categoryFilter !== 'all' && d.category !== categoryFilter) return false;
        if (typeFilter !== 'all' && d.fileType !== typeFilter) return false;
        if (q) {
          return (
            d.name.toLowerCase().includes(q) ||
            d.author.toLowerCase().includes(q) ||
            d.description.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime());
  }, [data.documents, search, categoryFilter, typeFilter]);

  const resolveEntityLabel = (doc: DocumentItem): { label: string; to?: string } => {
    if (doc.entityType === 'programme' && doc.entityId) {
      const p = data.programs.find((x) => x.id === doc.entityId);
      return { label: p?.name ?? 'Programme', to: `/programmes/${doc.entityId}` };
    }
    if (doc.entityType === 'projet' && doc.entityId) {
      const p = data.projects.find((x) => x.id === doc.entityId);
      return { label: p?.name ?? 'Projet', to: `/projets/${doc.entityId}` };
    }
    if (doc.entityType === 'beneficiaire' && doc.entityId) {
      const b = data.beneficiaries.find((x) => x.id === doc.entityId);
      return { label: b?.name ?? 'Bénéficiaire', to: `/beneficiaires/${doc.entityId}` };
    }
    return { label: 'Documentation générale' };
  };

  const openCreateModal = () => {
    setName('');
    setCategory("Rapport d'activité");
    setFileType('PDF');
    setEntityType('programme');
    setEntityId(data.programs[0]?.id ?? '');
    setAuthor(data.settings.userName);
    setSizeLabel('1,2 Mo');
    setDescription('');
    setCreateOpen(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addDocument({
      name: name.trim(),
      category,
      addedDate: new Date().toISOString().slice(0, 10),
      entityType,
      entityId: entityType === 'general' ? undefined : entityId,
      author: author.trim() || data.settings.userName,
      fileType,
      sizeLabel: sizeLabel.trim() || '850 Ko',
      description: description.trim(),
    });
    setCreateOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Documents
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Classement des cadres logiques, conventions, supports de formation et fiches associées.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Ajouter un document</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 rounded-lg border border-border bg-surface p-3.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un document, un auteur ou un mot-clé..."
            className="w-full rounded-md border border-border bg-canvas py-2 pl-9 pr-3 text-sm focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="all">Toutes les catégories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="all">Tous les formats</option>
            {FILE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Document Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Aucun document trouvé"
          description="Ajoutez une référence documentaire de démonstration liée à un programme, un projet ou un bénéficiaire."
          actionLabel="Ajouter un document"
          onAction={openCreateModal}
        />
      ) : (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold text-ink-muted">
                  <th className="px-4 py-3">Nom du document</th>
                  <th className="px-4 py-3">Catégorie</th>
                  <th className="px-4 py-3">Élément associé</th>
                  <th className="px-4 py-3">Auteur</th>
                  <th className="px-4 py-3">Format</th>
                  <th className="px-4 py-3">Ajouté le</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filtered.map((doc) => {
                  const assoc = resolveEntityLabel(doc);
                  return (
                    <tr key={doc.id} className="hover:bg-canvas/60">
                      <td className="px-4 py-3.5 max-w-xs">
                        <button
                          type="button"
                          onClick={() => setDetailDoc(doc)}
                          className="flex items-center gap-2 text-left font-medium text-ink hover:text-primary hover:underline"
                        >
                          <FileText className="h-4 w-4 text-primary shrink-0" />
                          <span className="truncate">{doc.name}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink">{doc.category}</td>
                      <td className="px-4 py-3.5 text-xs max-w-[200px] truncate">
                        {assoc.to ? (
                          <Link
                            to={assoc.to}
                            className="font-medium text-primary hover:underline"
                          >
                            {assoc.label}
                          </Link>
                        ) : (
                          <span className="text-ink-muted">{assoc.label}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink whitespace-nowrap">
                        {doc.author}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-mono text-ink-muted">
                        {doc.fileType} · {doc.sizeLabel}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted tabular-nums whitespace-nowrap">
                        {formatShortDateFR(doc.addedDate)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailDoc(doc)}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-primary"
                            title="Consulter"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(doc)}
                            className="rounded p-1.5 text-ink-muted hover:bg-[#B95E55]/10 hover:text-[#B95E55]"
                            title="Supprimer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-border">
            {filtered.map((doc) => (
              <div key={doc.id} className="p-4 space-y-1.5">
                <button
                  type="button"
                  onClick={() => setDetailDoc(doc)}
                  className="font-medium text-sm text-ink text-left"
                >
                  {doc.name}
                </button>
                <div className="text-xs text-ink-muted">
                  {doc.category} · {doc.fileType} · {formatShortDateFR(doc.addedDate)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Demo Document Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Ajouter un document (démonstration)"
        subtitle="Les entrées sont conservées localement dans votre navigateur sans stockage cloud."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-secondary"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="doc-form"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
            >
              Enregistrer l'entrée
            </button>
          </>
        }
      >
        <form id="doc-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Nom du document *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Compte_Rendu_Visite_Antsirabe_2026.pdf"
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ink mb-1">Catégorie</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Format</label>
              <select
                value={fileType}
                onChange={(e) => setFileType(e.target.value as DocumentFileType)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                {FILE_TYPES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Rattaché à
              </label>
              <select
                value={entityType}
                onChange={(e) => {
                  const next = e.target.value as DocumentItem['entityType'];
                  setEntityType(next);
                  if (next === 'programme') setEntityId(data.programs[0]?.id ?? '');
                  else if (next === 'projet') setEntityId(data.projects[0]?.id ?? '');
                  else if (next === 'beneficiaire') setEntityId(data.beneficiaries[0]?.id ?? '');
                  else setEntityId('');
                }}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                <option value="programme">Un programme</option>
                <option value="projet">Un projet</option>
                <option value="beneficiaire">Un bénéficiaire</option>
                <option value="general">Documentation générale</option>
              </select>
            </div>

            {entityType !== 'general' && (
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Élément associé
                </label>
                <select
                  value={entityId}
                  onChange={(e) => setEntityId(e.target.value)}
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
                >
                  {entityType === 'programme' &&
                    data.programs.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  {entityType === 'projet' &&
                    data.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  {entityType === 'beneficiaire' &&
                    data.beneficiaries.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Auteur</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Taille indicative
              </label>
              <input
                type="text"
                value={sizeLabel}
                onChange={(e) => setSizeLabel(e.target.value)}
                className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Description / Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </form>
      </Modal>

      {/* Document Detail Modal */}
      <Modal
        isOpen={Boolean(detailDoc)}
        onClose={() => setDetailDoc(null)}
        title={detailDoc?.name ?? ''}
        subtitle={
          detailDoc
            ? `${detailDoc.category} · ${detailDoc.fileType} · ${detailDoc.sizeLabel}`
            : undefined
        }
        size="sm"
        footer={
          <button
            type="button"
            onClick={() => setDetailDoc(null)}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
          >
            Fermer
          </button>
        }
      >
        {detailDoc && (
          <div className="space-y-3 text-sm">
            <div className="text-xs text-ink-muted">
              Ajouté le <strong className="text-ink">{formatShortDateFR(detailDoc.addedDate)}</strong> par{' '}
              <strong className="text-ink">{detailDoc.author}</strong>
            </div>
            <p className="text-ink leading-relaxed">
              {detailDoc.description || 'Aucune note descriptive renseignée.'}
            </p>
            <div className="rounded border border-border bg-canvas px-3 py-2 text-xs text-ink-muted">
              Aperçu fictif — Aucun fichier binaire n'est stocké sur un serveur distant dans cet environnement de démonstration.
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteDocument(deleteTarget.id);
        }}
        title="Supprimer ce document ?"
        message={`Confirmez-vous la suppression de « ${deleteTarget?.name ?? ''} » ?`}
        confirmLabel="Supprimer"
      />
    </div>
  );
};
