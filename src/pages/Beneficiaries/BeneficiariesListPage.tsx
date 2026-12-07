import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  Building2,
  Download,
  Edit3,
  Eye,
  Plus,
  Search,
  User,
  Users,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { Pagination } from '../../components/tables/Pagination';
import { useImpact } from '../../context/ImpactContext';
import { Beneficiary } from '../../types';
import { downloadCSV, formatShortDateFR } from '../../utils/formatters';
import { BeneficiaryModal } from './BeneficiaryModal';

export const BeneficiariesListPage: React.FC = () => {
  const { data, addBeneficiary, updateBeneficiary, archiveBeneficiary, addToast } =
    useImpact();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sectorFilter, setSectorFilter] = useState('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [programFilter, setProgramFilter] = useState('all');
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Beneficiary | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Beneficiary | null>(null);

  const sectors = useMemo(
    () => Array.from(new Set(data.beneficiaries.map((b) => b.sector))).sort(),
    [data.beneficiaries]
  );
  const zones = useMemo(
    () => Array.from(new Set(data.beneficiaries.map((b) => b.zone))).sort(),
    [data.beneficiaries]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.beneficiaries.filter((b) => {
      if (!showArchived && b.status === 'Archivé') return false;
      if (typeFilter !== 'all' && b.category !== typeFilter) return false;
      if (sectorFilter !== 'all' && b.sector !== sectorFilter) return false;
      if (zoneFilter !== 'all' && b.zone !== zoneFilter) return false;
      if (programFilter !== 'all' && !b.programIds.includes(programFilter)) return false;
      if (q) {
        return (
          b.name.toLowerCase().includes(q) ||
          b.code.toLowerCase().includes(q) ||
          b.occupation.toLowerCase().includes(q) ||
          b.zone.toLowerCase().includes(q) ||
          b.contact.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [
    data.beneficiaries,
    search,
    typeFilter,
    sectorFilter,
    zoneFilter,
    programFilter,
    showArchived,
  ]);

  const pageSize = 10;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleExportCSV = () => {
    const headers = [
      'Code',
      'Nom',
      'Catégorie',
      'Secteur',
      'Activité / Profession',
      'Zone',
      'Contact',
      'Programmes',
      "Date d'inscription",
      'Statut',
    ];
    const rows = filtered.map((b) => [
      b.code,
      b.name,
      b.category,
      b.sector,
      b.occupation,
      b.zone,
      b.contact,
      b.programIds
        .map((pid) => data.programs.find((p) => p.id === pid)?.name ?? pid)
        .join(' / '),
      b.registrationDate,
      b.status,
    ]);
    downloadCSV(`impactos-beneficiaires-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    addToast(`Export CSV généré (${filtered.length} bénéficiaires).`);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Bénéficiaires
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Répertoire centralisé des individus, entrepreneurs, coopératives et organisations accompagnées.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface-secondary whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exporter CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Nouveau bénéficiaire</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-lg border border-border bg-surface p-3.5 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher par nom, code, métier, zone ou téléphone..."
              className="w-full rounded-md border border-border bg-canvas py-2 pl-9 pr-3 text-sm focus:border-primary focus:bg-surface focus:outline-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-ink-muted cursor-pointer whitespace-nowrap px-1">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="rounded border-border text-primary"
            />
            <span>Inclure les archivés</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-border bg-surface px-3 py-2 text-xs sm:text-sm focus:border-primary focus:outline-none"
            aria-label="Filtrer par type"
          >
            <option value="all">Tous les types</option>
            <option value="Individu">Individus</option>
            <option value="Organisation">Organisations</option>
          </select>

          <select
            value={sectorFilter}
            onChange={(e) => {
              setSectorFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-border bg-surface px-3 py-2 text-xs sm:text-sm focus:border-primary focus:outline-none"
            aria-label="Filtrer par secteur"
          >
            <option value="all">Tous les secteurs</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={zoneFilter}
            onChange={(e) => {
              setZoneFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-border bg-surface px-3 py-2 text-xs sm:text-sm focus:border-primary focus:outline-none"
            aria-label="Filtrer par zone"
          >
            <option value="all">Toutes les zones</option>
            {zones.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>

          <select
            value={programFilter}
            onChange={(e) => {
              setProgramFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-border bg-surface px-3 py-2 text-xs sm:text-sm focus:border-primary focus:outline-none"
            aria-label="Filtrer par programme"
          >
            <option value="all">Tous les programmes</option>
            {data.programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Aucun bénéficiaire trouvé"
          description="Aucun dossier ne correspond aux critères sélectionnés."
          actionLabel="Ajouter un bénéficiaire"
          onAction={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold text-ink-muted">
                  <th className="px-4 py-3">Nom</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Secteur</th>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Programme(s)</th>
                  <th className="px-4 py-3">Inscription</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginated.map((ben) => {
                  const progNames = ben.programIds
                    .map((pid) => data.programs.find((p) => p.id === pid)?.name)
                    .filter(Boolean);
                  return (
                    <tr key={ben.id} className="hover:bg-canvas/60 transition-colors">
                      <td className="px-4 py-3.5 max-w-[230px]">
                        <Link
                          to={`/beneficiaires/${ben.id}`}
                          className="font-medium text-ink hover:text-primary hover:underline block truncate"
                        >
                          {ben.name}
                        </Link>
                        <div className="text-xs text-ink-muted truncate">
                          {ben.code} · {ben.occupation}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          {ben.category === 'Organisation' ? (
                            <Building2 className="h-3.5 w-3.5 text-[#C18A55]" />
                          ) : (
                            <User className="h-3.5 w-3.5 text-[#5483A2]" />
                          )}
                          <span>{ben.category}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink">{ben.sector}</td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted">{ben.zone}</td>
                      <td className="px-4 py-3.5 text-xs text-ink max-w-[220px]">
                        <div className="truncate">{progNames.join(' · ')}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted tabular-nums whitespace-nowrap">
                        {formatShortDateFR(ben.registrationDate)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusIndicator status={ben.status} compact />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/beneficiaires/${ben.id}`)}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-primary"
                            title="Consulter la fiche"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(ben);
                              setModalOpen(true);
                            }}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-ink"
                            title="Modifier"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          {ben.status !== 'Archivé' && (
                            <button
                              type="button"
                              onClick={() => setArchiveTarget(ben)}
                              className="rounded p-1.5 text-ink-muted hover:bg-[#B95E55]/10 hover:text-[#B95E55]"
                              title="Archiver"
                            >
                              <Archive className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-border">
            {paginated.map((ben) => (
              <div key={ben.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      to={`/beneficiaires/${ben.id}`}
                      className="font-medium text-ink hover:underline"
                    >
                      {ben.name}
                    </Link>
                    <div className="text-xs text-ink-muted">
                      {ben.category} · {ben.sector}
                    </div>
                  </div>
                  <StatusIndicator status={ben.status} compact />
                </div>
                <div className="text-xs text-ink-muted">
                  {ben.zone} · Inscrit le {formatShortDateFR(ben.registrationDate)}
                </div>
              </div>
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      )}

      <BeneficiaryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialBeneficiary={editing}
        onSubmit={(values) => {
          if (editing) updateBeneficiary(editing.id, values);
          else addBeneficiary(values);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) archiveBeneficiary(archiveTarget.id);
        }}
        title="Archiver ce bénéficiaire ?"
        message={`Le dossier « ${archiveTarget?.name ?? ''} » sera archivé tout en conservant son historique d'activités.`}
        confirmLabel="Archiver"
        variant="warning"
      />
    </div>
  );
};
