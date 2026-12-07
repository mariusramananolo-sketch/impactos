import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from '../forms/Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: 'danger' | 'warning';
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirmer',
  variant = 'danger',
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-border bg-surface px-3.5 py-1.5 text-xs sm:text-sm font-medium text-ink hover:bg-hover transition-colors whitespace-nowrap shrink-0"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`rounded px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 ${
              variant === 'danger'
                ? 'bg-[#B95E55] hover:bg-[#9D4A42]'
                : 'bg-[#C58B36] hover:bg-[#A67329]'
            }`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 rounded p-2 shrink-0 ${
            variant === 'danger' ? 'bg-[#B95E55]/15 text-[#B95E55]' : 'bg-[#C58B36]/15 text-[#C58B36]'
          }`}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm text-ink leading-relaxed">{message}</p>
      </div>
    </Modal>
  );
};
