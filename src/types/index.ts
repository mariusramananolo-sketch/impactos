export type ProgramStatus = 'En cours' | 'Planifié' | 'Terminé' | 'En pause' | 'Archivé';

export type ProjectStatus = 'En cours' | 'Planifié' | 'En retard' | 'Terminé' | 'Suspendu';

export type ActivityType =
  | 'Atelier de formation'
  | 'Séance de coaching'
  | 'Visite de terrain'
  | 'Réunion de coordination'
  | 'Campagne de sensibilisation'
  | 'Accompagnement individuel';

export type ActivityStatus = 'Planifiée' | 'En cours' | 'Réalisée' | 'Annulée';

export type BeneficiaryCategory = 'Individu' | 'Organisation';

export type BeneficiaryStatus =
  | 'Actif'
  | 'En suivi'
  | 'Parcours terminé'
  | 'En attente'
  | 'Archivé';

export type CoachingStageKey =
  | 'diagnostic'
  | 'besoins'
  | 'accompagnement'
  | 'eval_intermediaire'
  | 'eval_finale';

export type CoachingPathwayStatus = 'Actif' | 'En pause' | 'Terminé';

export type IndicatorFrequency = 'Mensuelle' | 'Trimestrielle' | 'Semestrielle' | 'Annuelle';

export type TaskStatus = 'À faire' | 'En cours' | 'En attente' | 'Terminée';

export type TaskPriority = 'Basse' | 'Normale' | 'Haute' | 'Critique';

export type DocumentCategory =
  | 'Cadre logique'
  | "Rapport d'activité"
  | 'Convention'
  | 'Support de formation'
  | 'Fiche bénéficiaire'
  | 'Évaluation';

export type DocumentFileType = 'PDF' | 'XLSX' | 'DOCX' | 'CSV';

export interface AuditEntry {
  id: string;
  date: string;
  author: string;
  action: string;
  details?: string;
}

export interface Program {
  id: string;
  code: string;
  name: string;
  description: string;
  objectives: string[];
  manager: string;
  startDate: string;
  endDate: string;
  budgetPlanned: number;
  status: ProgramStatus;
  sector: string;
  history: AuditEntry[];
}

export interface Project {
  id: string;
  code: string;
  name: string;
  description: string;
  programId: string;
  manager: string;
  zone: string;
  startDate: string;
  endDate: string;
  objectives: string[];
  expectedResults: string[];
  budgetPlanned: number;
  budgetSpent: number;
  status: ProjectStatus;
  progress: number;
  history: AuditEntry[];
}

export interface Beneficiary {
  id: string;
  code: string;
  category: BeneficiaryCategory;
  name: string;
  gender?: 'F' | 'M' | 'Non précisé';
  organizationType?: string;
  organizationSize?: string;
  representative?: string;
  contact: string;
  email?: string;
  zone: string;
  sector: string;
  occupation: string;
  registrationDate: string;
  programIds: string[];
  status: BeneficiaryStatus;
  notes: { id: string; date: string; author: string; content: string }[];
}

export interface Activity {
  id: string;
  title: string;
  type: ActivityType;
  description: string;
  programId: string;
  projectId: string;
  manager: string;
  date: string;
  location: string;
  beneficiaryIds: string[];
  status: ActivityStatus;
  observedResults: string;
  evidenceRef?: string;
}

export interface CoachingSession {
  id: string;
  date: string;
  durationMinutes: number;
  topic: string;
  notes: string;
  nextSteps: string;
  completed: boolean;
}

export interface CoachingPathway {
  id: string;
  beneficiaryId: string;
  programId: string;
  coach: string;
  startDate: string;
  targetEndDate: string;
  objectives: string[];
  currentStage: CoachingStageKey;
  completedStages: CoachingStageKey[];
  progressScore: number;
  status: CoachingPathwayStatus;
  sessions: CoachingSession[];
}

export interface IndicatorMeasurement {
  id: string;
  period: string;
  date: string;
  value: number;
  note?: string;
}

export interface Indicator {
  id: string;
  code: string;
  name: string;
  definition: string;
  unit: string;
  initialValue: number;
  targetValue: number;
  frequency: IndicatorFrequency;
  programId: string;
  projectId?: string;
  collector: string;
  measurements: IndicatorMeasurement[];
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  programId?: string;
  projectId?: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  category: DocumentCategory;
  addedDate: string;
  entityType: 'programme' | 'projet' | 'beneficiaire' | 'general';
  entityId?: string;
  author: string;
  fileType: DocumentFileType;
  sizeLabel: string;
  description: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  link?: string;
  severity: 'info' | 'warning' | 'danger' | 'success';
}

export type PeriodFilter = '2026' | 'S1-2026' | 'S2-2026' | '2025-2026' | 'Tout';

export interface AppSettings {
  organizationName: string;
  activePeriod: PeriodFilter;
  userName: string;
  userRole: string;
  simulatedRoleView: 'Responsable des programmes' | 'Chargé de suivi-évaluation' | 'Conseiller terrain' | 'Direction';
  theme?: 'light' | 'dark';
}

export interface ImpactOSData {
  programs: Program[];
  projects: Project[];
  beneficiaries: Beneficiary[];
  activities: Activity[];
  coachingPathways: CoachingPathway[];
  indicators: Indicator[];
  tasks: Task[];
  documents: DocumentItem[];
  notifications: AppNotification[];
  settings: AppSettings;
}
