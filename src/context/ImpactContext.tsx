import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  loadImpactOSData,
  resetImpactOSData,
  saveImpactOSData,
} from '../services/storageService';
import {
  Activity,
  ActivityStatus,
  AppSettings,
  Beneficiary,
  CoachingPathway,
  CoachingSession,
  CoachingStageKey,
  DocumentItem,
  ImpactOSData,
  Indicator,
  IndicatorMeasurement,
  PeriodFilter,
  Program,
  Project,
  Task,
  TaskStatus,
} from '../types';
import { generateId } from '../utils/formatters';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface ImpactContextValue {
  data: ImpactOSData;
  toasts: ToastItem[];
  addToast: (message: string, type?: ToastItem['type']) => void;
  removeToast: (id: string) => void;

  // Programs
  addProgram: (program: Omit<Program, 'id' | 'history'>) => Program;
  updateProgram: (id: string, updates: Partial<Program>, auditAction?: string) => void;
  archiveProgram: (id: string) => void;

  // Projects
  addProject: (project: Omit<Project, 'id' | 'history'>) => Project;
  updateProject: (id: string, updates: Partial<Project>, auditAction?: string) => void;
  deleteProject: (id: string) => void;

  // Beneficiaries
  addBeneficiary: (beneficiary: Omit<Beneficiary, 'id' | 'notes'>) => Beneficiary;
  updateBeneficiary: (id: string, updates: Partial<Beneficiary>) => void;
  archiveBeneficiary: (id: string) => void;
  addBeneficiaryNote: (beneficiaryId: string, content: string) => void;

  // Activities
  addActivity: (activity: Omit<Activity, 'id'>) => Activity;
  updateActivity: (id: string, updates: Partial<Activity>) => void;
  updateActivityStatus: (id: string, status: ActivityStatus) => void;
  deleteActivity: (id: string) => void;

  // Coaching
  addCoachingPathway: (pathway: Omit<CoachingPathway, 'id' | 'sessions'>) => CoachingPathway;
  updateCoachingPathway: (id: string, updates: Partial<CoachingPathway>) => void;
  addCoachingSession: (pathwayId: string, session: Omit<CoachingSession, 'id'>) => void;
  setCoachingStage: (pathwayId: string, stage: CoachingStageKey, completed: boolean) => void;
  deleteCoachingPathway: (id: string) => void;

  // Indicators
  addIndicator: (indicator: Omit<Indicator, 'id' | 'measurements'>) => Indicator;
  updateIndicator: (id: string, updates: Partial<Indicator>) => void;
  addIndicatorMeasurement: (indicatorId: string, measurement: Omit<IndicatorMeasurement, 'id'>) => void;
  deleteIndicator: (id: string) => void;

  // Tasks
  addTask: (task: Omit<Task, 'id'>) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;

  // Documents
  addDocument: (doc: Omit<DocumentItem, 'id'>) => DocumentItem;
  deleteDocument: (id: string) => void;

  // Notifications & Settings
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  setPeriodFilter: (period: PeriodFilter) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  resetDemo: () => void;
}

const ImpactContext = createContext<ImpactContextValue | undefined>(undefined);

export const ImpactProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<ImpactOSData>(() => loadImpactOSData());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const theme: 'light' | 'dark' = data.settings.theme === 'dark' ? 'dark' : 'light';

  useEffect(() => {
    saveImpactOSData(data);
  }, [data]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const todayISO = () => new Date().toISOString().slice(0, 10);

  // Programs
  const addProgram = useCallback(
    (program: Omit<Program, 'id' | 'history'>): Program => {
      const created: Program = {
        ...program,
        id: generateId('prog'),
        history: [
          {
            id: generateId('aud'),
            date: todayISO(),
            author: data.settings.userName,
            action: 'Création du programme',
            details: `Statut initial : ${program.status}`,
          },
        ],
      };
      setData((prev) => ({ ...prev, programs: [created, ...prev.programs] }));
      addToast(`Programme « ${created.name} » créé avec succès.`);
      return created;
    },
    [addToast, data.settings.userName]
  );

  const updateProgram = useCallback(
    (id: string, updates: Partial<Program>, auditAction = 'Modification du programme') => {
      setData((prev) => ({
        ...prev,
        programs: prev.programs.map((p) =>
          p.id === id
            ? {
                ...p,
                ...updates,
                history: [
                  {
                    id: generateId('aud'),
                    date: todayISO(),
                    author: prev.settings.userName,
                    action: auditAction,
                  },
                  ...p.history,
                ],
              }
            : p
        ),
      }));
      addToast('Programme mis à jour.');
    },
    [addToast]
  );

  const archiveProgram = useCallback(
    (id: string) => {
      updateProgram(id, { status: 'Archivé' }, 'Archivage du programme');
      addToast('Programme archivé.', 'info');
    },
    [addToast, updateProgram]
  );

  // Projects
  const addProject = useCallback(
    (project: Omit<Project, 'id' | 'history'>): Project => {
      const created: Project = {
        ...project,
        id: generateId('proj'),
        history: [
          {
            id: generateId('aud'),
            date: todayISO(),
            author: data.settings.userName,
            action: 'Création du projet',
          },
        ],
      };
      setData((prev) => ({ ...prev, projects: [created, ...prev.projects] }));
      addToast(`Projet « ${created.name} » ajouté.`);
      return created;
    },
    [addToast, data.settings.userName]
  );

  const updateProject = useCallback(
    (id: string, updates: Partial<Project>, auditAction = 'Mise à jour du projet') => {
      setData((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === id
            ? {
                ...p,
                ...updates,
                history: [
                  {
                    id: generateId('aud'),
                    date: todayISO(),
                    author: prev.settings.userName,
                    action: auditAction,
                  },
                  ...p.history,
                ],
              }
            : p
        ),
      }));
      addToast('Projet mis à jour.');
    },
    [addToast]
  );

  const deleteProject = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
        activities: prev.activities.filter((a) => a.projectId !== id),
        tasks: prev.tasks.filter((t) => t.projectId !== id),
      }));
      addToast('Projet supprimé.', 'info');
    },
    [addToast]
  );

  // Beneficiaries
  const addBeneficiary = useCallback(
    (beneficiary: Omit<Beneficiary, 'id' | 'notes'>): Beneficiary => {
      const created: Beneficiary = {
        ...beneficiary,
        id: generateId('ben'),
        notes: [],
      };
      setData((prev) => ({ ...prev, beneficiaries: [created, ...prev.beneficiaries] }));
      addToast(`Bénéficiaire « ${created.name} » enregistré.`);
      return created;
    },
    [addToast]
  );

  const updateBeneficiary = useCallback(
    (id: string, updates: Partial<Beneficiary>) => {
      setData((prev) => ({
        ...prev,
        beneficiaries: prev.beneficiaries.map((b) => (b.id === id ? { ...b, ...updates } : b)),
      }));
      addToast('Fiche bénéficiaire mise à jour.');
    },
    [addToast]
  );

  const archiveBeneficiary = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        beneficiaries: prev.beneficiaries.map((b) =>
          b.id === id ? { ...b, status: 'Archivé' } : b
        ),
      }));
      addToast('Bénéficiaire archivé.', 'info');
    },
    [addToast]
  );

  const addBeneficiaryNote = useCallback(
    (beneficiaryId: string, content: string) => {
      setData((prev) => ({
        ...prev,
        beneficiaries: prev.beneficiaries.map((b) =>
          b.id === beneficiaryId
            ? {
                ...b,
                notes: [
                  {
                    id: generateId('note'),
                    date: todayISO(),
                    author: prev.settings.userName,
                    content,
                  },
                  ...b.notes,
                ],
              }
            : b
        ),
      }));
      addToast('Note interne ajoutée.');
    },
    [addToast]
  );

  // Activities
  const addActivity = useCallback(
    (activity: Omit<Activity, 'id'>): Activity => {
      const created: Activity = { ...activity, id: generateId('act') };
      setData((prev) => ({ ...prev, activities: [created, ...prev.activities] }));
      addToast(`Activité « ${created.title} » créée.`);
      return created;
    },
    [addToast]
  );

  const updateActivity = useCallback(
    (id: string, updates: Partial<Activity>) => {
      setData((prev) => ({
        ...prev,
        activities: prev.activities.map((a) => (a.id === id ? { ...a, ...updates } : a)),
      }));
      addToast('Activité mise à jour.');
    },
    [addToast]
  );

  const updateActivityStatus = useCallback(
    (id: string, status: ActivityStatus) => {
      setData((prev) => ({
        ...prev,
        activities: prev.activities.map((a) => (a.id === id ? { ...a, status } : a)),
      }));
      addToast(`Statut modifié : ${status}.`);
    },
    [addToast]
  );

  const deleteActivity = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        activities: prev.activities.filter((a) => a.id !== id),
      }));
      addToast('Activité supprimée.', 'info');
    },
    [addToast]
  );

  // Coaching
  const addCoachingPathway = useCallback(
    (pathway: Omit<CoachingPathway, 'id' | 'sessions'>): CoachingPathway => {
      const created: CoachingPathway = {
        ...pathway,
        id: generateId('cp'),
        sessions: [],
      };
      setData((prev) => ({ ...prev, coachingPathways: [created, ...prev.coachingPathways] }));
      addToast("Parcours d'accompagnement créé.");
      return created;
    },
    [addToast]
  );

  const updateCoachingPathway = useCallback(
    (id: string, updates: Partial<CoachingPathway>) => {
      setData((prev) => ({
        ...prev,
        coachingPathways: prev.coachingPathways.map((cp) =>
          cp.id === id ? { ...cp, ...updates } : cp
        ),
      }));
      addToast("Parcours d'accompagnement mis à jour.");
    },
    [addToast]
  );

  const addCoachingSession = useCallback(
    (pathwayId: string, session: Omit<CoachingSession, 'id'>) => {
      const newSession: CoachingSession = { ...session, id: generateId('cs') };
      setData((prev) => ({
        ...prev,
        coachingPathways: prev.coachingPathways.map((cp) =>
          cp.id === pathwayId ? { ...cp, sessions: [newSession, ...cp.sessions] } : cp
        ),
      }));
      addToast('Séance de coaching enregistrée.');
    },
    [addToast]
  );

  const setCoachingStage = useCallback(
    (pathwayId: string, stage: CoachingStageKey, completed: boolean) => {
      const order: CoachingStageKey[] = [
        'diagnostic',
        'besoins',
        'accompagnement',
        'eval_intermediaire',
        'eval_finale',
      ];
      setData((prev) => ({
        ...prev,
        coachingPathways: prev.coachingPathways.map((cp) => {
          if (cp.id !== pathwayId) return cp;
          const set = new Set(cp.completedStages);
          if (completed) {
            set.add(stage);
          } else {
            set.delete(stage);
          }
          const completedArr = order.filter((s) => set.has(s));
          const nextCurrent =
            order.find((s) => !set.has(s)) ?? 'eval_finale';
          const score = Math.round((completedArr.length / order.length) * 100);
          return {
            ...cp,
            completedStages: completedArr,
            currentStage: nextCurrent,
            progressScore: score,
            status: completedArr.length === order.length ? 'Terminé' : cp.status,
          };
        }),
      }));
      addToast('Étape du parcours actualisée.');
    },
    [addToast]
  );

  const deleteCoachingPathway = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        coachingPathways: prev.coachingPathways.filter((cp) => cp.id !== id),
      }));
      addToast('Parcours supprimé.', 'info');
    },
    [addToast]
  );

  // Indicators
  const addIndicator = useCallback(
    (indicator: Omit<Indicator, 'id' | 'measurements'>): Indicator => {
      const created: Indicator = {
        ...indicator,
        id: generateId('ind'),
        measurements: [
          {
            id: generateId('m'),
            period: 'Initiale',
            date: todayISO(),
            value: indicator.initialValue,
            note: 'Valeur de référence initiale',
          },
        ],
      };
      setData((prev) => ({ ...prev, indicators: [created, ...prev.indicators] }));
      addToast(`Indicateur « ${created.name} » créé.`);
      return created;
    },
    [addToast]
  );

  const updateIndicator = useCallback(
    (id: string, updates: Partial<Indicator>) => {
      setData((prev) => ({
        ...prev,
        indicators: prev.indicators.map((ind) => (ind.id === id ? { ...ind, ...updates } : ind)),
      }));
      addToast('Indicateur mis à jour.');
    },
    [addToast]
  );

  const addIndicatorMeasurement = useCallback(
    (indicatorId: string, measurement: Omit<IndicatorMeasurement, 'id'>) => {
      const entry: IndicatorMeasurement = { ...measurement, id: generateId('m') };
      setData((prev) => ({
        ...prev,
        indicators: prev.indicators.map((ind) =>
          ind.id === indicatorId
            ? { ...ind, measurements: [...ind.measurements, entry] }
            : ind
        ),
      }));
      addToast('Nouvelle mesure enregistrée.');
    },
    [addToast]
  );

  const deleteIndicator = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        indicators: prev.indicators.filter((ind) => ind.id !== id),
      }));
      addToast('Indicateur supprimé.', 'info');
    },
    [addToast]
  );

  // Tasks
  const addTask = useCallback(
    (task: Omit<Task, 'id'>): Task => {
      const created: Task = { ...task, id: generateId('tsk') };
      setData((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }));
      addToast(`Tâche « ${created.title} » ajoutée.`);
      return created;
    },
    [addToast]
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Task>) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      }));
      addToast('Tâche mise à jour.');
    },
    [addToast]
  );

  const updateTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
      }));
      addToast(`Tâche passée à « ${status} ».`);
    },
    [addToast]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      addToast('Tâche supprimée.', 'info');
    },
    [addToast]
  );

  // Documents
  const addDocument = useCallback(
    (doc: Omit<DocumentItem, 'id'>): DocumentItem => {
      const created: DocumentItem = { ...doc, id: generateId('doc') };
      setData((prev) => ({ ...prev, documents: [created, ...prev.documents] }));
      addToast(`Document « ${created.name} » ajouté.`);
      return created;
    },
    [addToast]
  );

  const deleteDocument = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== id),
      }));
      addToast('Document supprimé.', 'info');
    },
    [addToast]
  );

  // Notifications & Settings
  const markNotificationRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const setPeriodFilter = useCallback((activePeriod: PeriodFilter) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, activePeriod },
    }));
  }, []);

  const updateSettings = useCallback(
    (updates: Partial<AppSettings>) => {
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
      }));
      addToast('Paramètres enregistrés.');
    },
    [addToast]
  );

  const toggleTheme = useCallback(() => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = resetImpactOSData();
    setData(fresh);
    addToast('Données de démonstration réinitialisées.', 'info');
  }, [addToast]);

  return (
    <ImpactContext.Provider
      value={{
        data,
        toasts,
        addToast,
        removeToast,
        addProgram,
        updateProgram,
        archiveProgram,
        addProject,
        updateProject,
        deleteProject,
        addBeneficiary,
        updateBeneficiary,
        archiveBeneficiary,
        addBeneficiaryNote,
        addActivity,
        updateActivity,
        updateActivityStatus,
        deleteActivity,
        addCoachingPathway,
        updateCoachingPathway,
        addCoachingSession,
        setCoachingStage,
        deleteCoachingPathway,
        addIndicator,
        updateIndicator,
        addIndicatorMeasurement,
        deleteIndicator,
        addTask,
        updateTask,
        updateTaskStatus,
        deleteTask,
        addDocument,
        deleteDocument,
        markNotificationRead,
        markAllNotificationsRead,
        setPeriodFilter,
        updateSettings,
        theme,
        toggleTheme,
        resetDemo,
      }}
    >
      {children}
    </ImpactContext.Provider>
  );
};

export function useImpact(): ImpactContextValue {
  const ctx = useContext(ImpactContext);
  if (!ctx) {
    throw new Error('useImpact must be used inside ImpactProvider');
  }
  return ctx;
}
