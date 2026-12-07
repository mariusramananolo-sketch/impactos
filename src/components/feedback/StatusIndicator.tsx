import React from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock,
  PauseCircle,
  XCircle,
} from 'lucide-react';

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const STATUS_MAP: Record<string, { tone: Tone; icon: React.ComponentType<{ className?: string }> }> = {
  'En cours': { tone: 'info', icon: Clock },
  'Réalisée': { tone: 'success', icon: CheckCircle2 },
  'Terminé': { tone: 'success', icon: CheckCircle2 },
  'Terminée': { tone: 'success', icon: CheckCircle2 },
  'Actif': { tone: 'success', icon: CheckCircle2 },
  'Parcours terminé': { tone: 'success', icon: CheckCircle2 },

  'Planifié': { tone: 'info', icon: Clock },
  'Planifiée': { tone: 'info', icon: Clock },
  'En suivi': { tone: 'info', icon: Clock },
  'À faire': { tone: 'neutral', icon: Clock },
  'Normale': { tone: 'info', icon: Clock },
  'Basse': { tone: 'neutral', icon: Clock },

  'En pause': { tone: 'warning', icon: PauseCircle },
  'En attente': { tone: 'warning', icon: PauseCircle },
  'Suspendu': { tone: 'warning', icon: PauseCircle },
  'Haute': { tone: 'warning', icon: AlertTriangle },

  'En retard': { tone: 'danger', icon: AlertTriangle },
  'Critique': { tone: 'danger', icon: AlertTriangle },
  'Annulée': { tone: 'danger', icon: XCircle },

  'Archivé': { tone: 'neutral', icon: Archive },
};

const TONE_CLASSES: Record<Tone, string> = {
  success:
    'text-[#167A51] bg-[#16865B]/10 border-[#16865B]/25 dark:text-[#4AD29A] dark:bg-[#39C58B]/15 dark:border-[#39C58B]/30',
  warning:
    'text-[#9A6519] bg-[#C58B36]/12 border-[#C58B36]/25 dark:text-[#E8B15E] dark:bg-[#C58B36]/18 dark:border-[#C58B36]/35',
  danger:
    'text-[#9F433B] bg-[#B95E55]/12 border-[#B95E55]/25 dark:text-[#EA8B82] dark:bg-[#B95E55]/18 dark:border-[#B95E55]/35',
  info:
    'text-[#356382] bg-[#5483A2]/12 border-[#5483A2]/25 dark:text-[#84B6D8] dark:bg-[#5483A2]/18 dark:border-[#5483A2]/35',
  neutral: 'text-ink-muted bg-surface-secondary border-border',
};

interface StatusIndicatorProps {
  status: string;
  compact?: boolean;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, compact = false }) => {
  const cfg = STATUS_MAP[status] ?? { tone: 'neutral' as Tone, icon: Clock };
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${
        TONE_CLASSES[cfg.tone]
      } ${compact ? 'text-[11px] px-1.5' : ''}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};
