import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  const confirmClasses =
    variant === 'danger'
      ? 'bg-[#FF5A65] hover:bg-[#ff4250] text-white shadow-[0_6px_20px_-4px_rgba(255,90,101,0.45)]'
      : 'gradient-btn';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040817]/80 backdrop-blur-sm p-4 animate-fade-in no-print"
      role="dialog"
      aria-modal="true"
    >
      <div className="dash-card rounded-2xl max-w-md w-full p-6 animate-slide-up">
        <div className="flex items-start gap-4">
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
              variant === 'danger'
                ? 'bg-[#FF5A65]/15 text-[#FF5A65] border border-[#FF5A65]/30'
                : 'bg-[#CB3CFF]/15 text-[#CB3CFF] border border-[#CB3CFF]/30'
            }`}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-white">{title}</h3>
              <button
                type="button"
                onClick={onCancel}
                className="text-[#7E89AC] hover:text-white transition-colors"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#AEB9E1] leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#243773] bg-[#0A1330] text-sm font-medium text-[#AEB9E1] hover:text-white hover:border-[#34498E] transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${confirmClasses}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
