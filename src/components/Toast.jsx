import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;
  const isError = toast.type === 'error';

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 animate-fade-up">
      <div
        className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl ${
          isError ? 'bg-red-600 text-white' : 'bg-slate-900 text-white'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-red-200" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        )}
        <span className="truncate">{toast.message}</span>
      </div>
    </div>
  );
}
