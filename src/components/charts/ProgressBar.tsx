import React from 'react';

interface ProgressBarProps {
  value: number;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'accent';
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

const FILL_COLOR: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  primary: 'bg-primary',
  success: 'bg-primary',
  warning: 'bg-[#C58B36]',
  danger: 'bg-[#B95E55]',
  accent: 'bg-[#C18A55]',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  tone = 'primary',
  showLabel = true,
  size = 'sm',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const autoTone = tone === 'primary' && clamped >= 100 ? 'success' : tone;

  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex-1 overflow-hidden rounded-sm bg-surface-secondary ${
          size === 'sm' ? 'h-1.5' : 'h-2'
        }`}
      >
        <div
          className={`h-full transition-all duration-200 ${FILL_COLOR[autoTone]}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="w-9 text-right text-xs font-medium text-ink tabular-nums shrink-0">
          {clamped} %
        </span>
      )}
    </div>
  );
};
