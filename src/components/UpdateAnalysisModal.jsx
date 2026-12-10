import React, { useState } from 'react';
import { X, Sparkles, Loader2, PlusCircle, AlertCircle } from 'lucide-react';

export default function UpdateAnalysisModal({
  isOpen,
  initialTopic = '',
  initialType = '',
  isUpdating,
  onClose,
  onSubmitUpdate,
}) {
  const [newInfo, setNewInfo] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = newInfo.trim();
    if (!trimmed) {
      setError('Please enter the new requirements or client clarifications.');
      return;
    }
    setError('');
    await onSubmitUpdate({
      newInformation: trimmed,
      resolvedItems: initialTopic
        ? [{ type: initialType || 'Clarification', topic: initialTopic, answer: trimmed }]
        : [],
    });
    setNewInfo('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040817]/80 backdrop-blur-sm p-4 no-print animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div className="dash-card rounded-2xl max-w-lg w-full p-6 animate-slide-up shadow-glow">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#CB3CFF]/15 border border-[#CB3CFF]/30 text-[#CB3CFF] flex items-center justify-center shrink-0">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {initialTopic ? `Clarify: ${initialTopic}` : 'Add New Requirements or Clarifications'}
              </h3>
              <p className="text-xs text-[#AEB9E1] mt-0.5">
                Gemini will combine this with your preserved original request and update the report.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            className="text-[#7E89AC] hover:text-white disabled:opacity-40"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="new-req-textarea" className="block text-xs font-semibold text-[#AEB9E1] mb-1.5">
              New client information / answers
            </label>
            <textarea
              id="new-req-textarea"
              rows={5}
              value={newInfo}
              onChange={(e) => {
                setNewInfo(e.target.value);
                if (error) setError('');
              }}
              disabled={isUpdating}
              placeholder={
                initialTopic
                  ? `Enter the client's clarification regarding "${initialTopic}"...`
                  : 'e.g., Client confirmed a budget of $4,500, target launch in 4 weeks, and wants 5 pages (Home, About, Services, Blog, Contact). Client will provide all copy and photos.'
              }
              className="w-full rounded-xl dash-input px-3.5 py-3 text-sm resize-y"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-[#FF5A65]/15 border border-[#FF5A65]/35 px-3.5 py-2.5 text-xs text-[#FFB4BA]">
              <AlertCircle className="h-4 w-4 text-[#FF5A65] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isUpdating}
              className="px-4 py-2 rounded-xl border border-[#243773] bg-[#0A1330] text-sm font-medium text-[#AEB9E1] hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdating}
              className="gradient-btn px-5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating Analysis...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Update Analysis with AI
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
