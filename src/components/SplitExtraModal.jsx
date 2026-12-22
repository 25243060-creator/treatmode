import React, { useState } from 'react';
import { X, Smartphone, CheckCircle2, ShieldAlert } from 'lucide-react';
import { formatINR } from '../utils/format';

const MOCK_APPS = [
  { id: 'gpay', name: 'GPay', hint: 'UPI Instant' },
  { id: 'phonepe', name: 'PhonePe', hint: 'Zero fee' },
  { id: 'paytm', name: 'Paytm UPI', hint: 'Saved VPA' },
];

export default function SplitExtraModal({
  open,
  friendName,
  split,
  onClose,
  onConfirmPay,
}) {
  const [selectedApp, setSelectedApp] = useState('gpay');
  const [paying, setPaying] = useState(false);

  if (!open || !split) return null;

  const handlePay = () => {
    setPaying(true);
    setTimeout(() => {
      setPaying(false);
      onConfirmPay(selectedApp);
    }, 650);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="w-full max-w-md animate-pop-in rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
              <ShieldAlert className="h-3 w-3" /> Split Extra
            </span>
            <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">
              Pay your extra share
            </h3>
            <p className="text-xs text-slate-500">
              {friendName}&apos;s host stays strictly inside the treat budget.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 rounded-2xl border border-orange-100 bg-orange-50/70 p-3.5 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Host covers (treat limit)</span>
            <span className="font-semibold text-emerald-700">{formatINR(split.hostCoveredFood)}</span>
          </div>
          <div className="mt-1 flex justify-between text-slate-600">
            <span>Extra food amount</span>
            <span className="font-medium">{formatINR(split.extraFood)}</span>
          </div>
          <div className="mt-1 flex justify-between text-slate-600">
            <span>GST on extra (5%)</span>
            <span className="font-medium">{formatINR(split.extraGst)}</span>
          </div>
          <div className="my-2 border-t border-dashed border-orange-200" />
          <div className="flex items-center justify-between text-base font-extrabold text-slate-900">
            <span>You pay</span>
            <span className="text-brand-600">{formatINR(split.youPayExtra)}</span>
          </div>
        </div>

        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Simulated UPI App
        </p>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {MOCK_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => setSelectedApp(app.id)}
              className={`rounded-xl border p-2.5 text-center transition ${
                selectedApp === app.id
                  ? 'border-brand-500 bg-orange-50 text-brand-700 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-orange-200'
              }`}
            >
              <Smartphone className="mx-auto mb-1 h-4 w-4" />
              <p className="text-xs font-bold">{app.name}</p>
              <p className="text-[10px] text-slate-400">{app.hint}</p>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handlePay}
          disabled={paying}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-4 py-3.5 text-sm font-bold text-white shadow-pop transition hover:bg-brand-600 active:scale-[0.99] disabled:opacity-70"
        >
          {paying ? (
            <>Processing mock payment...</>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Pay {formatINR(split.youPayExtra)} (Simulated)
            </>
          )}
        </button>

        <p className="mt-2.5 text-center text-[11px] text-slate-400">
          No real money is charged. Prototype demo payment only.
        </p>
      </div>
    </div>
  );
}
