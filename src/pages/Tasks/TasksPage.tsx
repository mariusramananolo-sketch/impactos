import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Edit3,
  Kanban,
  Plus,
  Search,
  Table as TableIcon,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusIndicator } from '../../components/feedback/StatusIndicator';
import { Modal } from '../../components/forms/Modal';
import { useImpact } from '../../context/ImpactContext';
import { Task, TaskPriority, TaskStatus } from '../../types';
import { formatShortDateFR } from '../../utils/formatters';

const TASK_STATUSES: TaskStatus[] = ['À faire', 'En cours', 'En attente', 'Terminée'];
const TASK_PRIORITIES: TaskPriority[] = ['Basse', 'Normale', 'Haute', 'Critique'];

export const TasksPage: React.FC = () => {
  const { data, addTask, updateTask, updateTaskStatus, deleteTask } = useImpact();

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  // Modal fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignee, setAssignee] = useState(data.settings.userName);
  const [dueDate, setDueDate] = useState('2026-12-18');
  const [priority, setPriority] = useState<TaskPriority>('Normale');
  const [status, setStatus] = useState<TaskStatus>('À faire');
  const [programId, setProgramId] = useState('');
  const [projectId, setProjectId] = useState('');

  const assignees = useMemo(
    () => Array.from(new Set(data.tasks.map((t) => t.assignee))).sort(),
    [data.tasks]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.tasks]
      .filter((t) => {
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        if (assigneeFilter !== 'all' && t.assignee !== assigneeFilter) return false;
        if (q) {
          return (
            t.title.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q) ||
            t.assignee.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [data.tasks, search, priorityFilter, assigneeFilter]);

  const openModal = (task: Task | null) => {
    setEditingTask(task);
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setAssignee(task.assignee);
      setDueDate(task.dueDate);
      setPriority(task.priority);
      setStatus(task.status);
      setProgramId(task.programId ?? '');
      setProjectId(task.projectId ?? '');
    } else {
      setTitle('');
      setDescription('');
      setAssignee(data.settings.userName);
      setDueDate('2026-12-20');
      setPriority('Normale');
      setStatus('À faire');
      setProgramId(data.programs[0]?.id ?? '');
      setProjectId('');
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      description: description.trim(),
      assignee: assignee.trim() || data.settings.userName,
      dueDate,
      priority,
      status,
      programId: programId || undefined,
      projectId: projectId || undefined,
    };
    if (editingTask) updateTask(editingTask.id, payload);
    else addTask(payload);
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Tâches et échéances
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Coordonnez les actions d'équipe et modifiez directement l'avancement des tâches.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex rounded-md border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'kanban'
                  ? 'bg-primary text-primary-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              <span>Kanban</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-primary text-primary-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" />
              <span>Tableau</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openModal(null)}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Nouvelle tâche</span>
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
            placeholder="Rechercher une tâche ou un responsable..."
            className="w-full rounded-md border border-border bg-canvas py-2 pl-9 pr-3 text-sm focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="all">Toutes priorités</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="all">Tous les responsables</option>
            {assignees.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="Aucune tâche à afficher"
          description="Ajoutez une tâche pour suivre les prochaines échéances."
          actionLabel="Créer une tâche"
          onAction={() => openModal(null)}
        />
      ) : viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {TASK_STATUSES.map((colStatus) => {
            const items = filtered.filter((t) => t.status === colStatus);
            return (
              <div
                key={colStatus}
                className="rounded-lg border border-border bg-surface-secondary/50 flex flex-col"
              >
                <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 rounded-t-lg">
                  <span className="text-xs font-semibold text-ink">{colStatus}</span>
                  <span className="text-xs font-medium text-ink-muted tabular-nums">
                    {items.length}
                  </span>
                </div>
                <div className="p-3 space-y-2.5 flex-1">
                  {items.length === 0 ? (
                    <div className="py-8 text-center text-xs text-ink-muted">
                      Aucune tâche
                    </div>
                  ) : (
                    items.map((task) => {
                      const proj = data.projects.find((p) => p.id === task.projectId);
                      const prog = data.programs.find((p) => p.id === task.programId);
                      return (
                        <div
                          key={task.id}
                          className="rounded-md border border-border bg-surface p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <StatusIndicator status={task.priority} compact />
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => openModal(task)}
                                className="rounded p-1 text-ink-muted hover:bg-surface-secondary hover:text-ink"
                                title="Modifier"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(task)}
                                className="rounded p-1 text-ink-muted hover:bg-[#B95E55]/10 hover:text-[#B95E55]"
                                title="Supprimer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-ink leading-snug">
                              {task.title}
                            </div>
                            {task.description && (
                              <p className="mt-1 text-xs text-ink-muted line-clamp-2">
                                {task.description}
                              </p>
                            )}
                          </div>
                          {(proj || prog) && (
                            <div className="text-[11px] text-ink-muted truncate">
                              {proj?.name ?? prog?.name}
                            </div>
                          )}
                          <div className="flex items-center justify-between border-t border-border pt-2 text-[11px] text-ink-muted">
                            <span className="truncate max-w-[120px]">{task.assignee}</span>
                            <span className="tabular-nums shrink-0">
                              {formatShortDateFR(task.dueDate)}
                            </span>
                          </div>
                          <select
                            value={task.status}
                            onChange={(e) =>
                              updateTaskStatus(task.id, e.target.value as TaskStatus)
                            }
                            aria-label={`Déplacer ${task.title}`}
                            className="w-full rounded border border-border bg-canvas px-2 py-1 text-xs font-medium text-ink focus:border-primary focus:outline-none"
                          >
                            {TASK_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                Statut : {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold text-ink-muted">
                  <th className="px-4 py-3">Tâche</th>
                  <th className="px-4 py-3">Rattachement</th>
                  <th className="px-4 py-3">Responsable</th>
                  <th className="px-4 py-3">Échéance</th>
                  <th className="px-4 py-3">Priorité</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filtered.map((task) => {
                  const proj = data.projects.find((p) => p.id === task.projectId);
                  const prog = data.programs.find((p) => p.id === task.programId);
                  return (
                    <tr key={task.id} className="hover:bg-canvas/60">
                      <td className="px-4 py-3.5 max-w-xs">
                        <div className="font-medium text-ink">{task.title}</div>
                        <div className="text-xs text-ink-muted line-clamp-1">
                          {task.description}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted max-w-[180px] truncate">
                        {proj?.name ?? prog?.name ?? 'Général'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink whitespace-nowrap">
                        {task.assignee}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted tabular-nums whitespace-nowrap">
                        {formatShortDateFR(task.dueDate)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusIndicator status={task.priority} compact />
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={task.status}
                          onChange={(e) =>
                            updateTaskStatus(task.id, e.target.value as TaskStatus)
                          }
                          className="rounded border border-border bg-surface px-2 py-1 text-xs font-medium text-ink"
                        >
                          {TASK_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openModal(task)}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface-secondary hover:text-ink"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(task)}
                            className="rounded p-1.5 text-ink-muted hover:bg-[#B95E55]/10 hover:text-[#B95E55]"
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
        </div>
      )}

      {/* Task Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Modifier la tâche' : 'Nouvelle tâche'}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-secondary"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="task-form"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
            >
              {editingTask ? 'Enregistrer' : 'Créer la tâche'}
            </button>
          </>
        }
      >
        <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Titre *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Description
            </label>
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
                Responsable
              </label>
              <input
                type="text"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Date limite
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Priorité</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Statut</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Programme (optionnel)
              </label>
              <select
                value={programId}
                onChange={(e) => {
                  setProgramId(e.target.value);
                  setProjectId('');
                }}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                <option value="">Aucun</option>
                {data.programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Projet (optionnel)
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                <option value="">Aucun</option>
                {data.projects
                  .filter((p) => !programId || p.programId === programId)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteTask(deleteTarget.id);
        }}
        title="Supprimer cette tâche ?"
        message={`Confirmez-vous la suppression de « ${deleteTarget?.title ?? ''} » ?`}
        confirmLabel="Supprimer"
      />
    </div>
  );
};
