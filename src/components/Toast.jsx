import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const variants = {
    success: {
      bg: 'bg-[#0B1739] border-[#05C168]/40 text-white shadow-[0_10px_30px_-5px_rgba(5,193,104,0.25)]',
      icon: <CheckCircle2 className="h-5 w-5 text-[#05C168] shrink-0" />,
    },
    error: {
      bg: 'bg-[#0B1739] border-[#FF5A65]/40 text-white shadow-[0_10px_30px_-5px_rgba(255,90,101,0.25)]',
      icon: <AlertCircle className="h-5 w-5 text-[#FF5A65] shrink-0" />,
    },
    info: {
      bg: 'bg-[#0B1739] border-[#00C2FF]/40 text-white shadow-[0_10px_30px_-5px_rgba(0,194,255,0.25)]',
      icon: <Info className="h-5 w-5 text-[#00C2FF] shrink-0" />,
    },
  };

  const style = variants[toast.type] || variants.info;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full px-4 sm:px-0 no-print animate-slide-up">
      <div
        role="status"
        className={`flex items-start gap-3 rounded-xl border p-4 backdrop-blur-md ${style.bg}`}
      >
        {style.icon}
        <p className="text-sm font-medium leading-snug flex-1 text-slate-100">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="text-[#7E89AC] hover:text-white transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
