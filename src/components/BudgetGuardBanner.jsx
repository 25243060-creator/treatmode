import React, { useState } from 'react';
import { ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { formatINR } from '../utils/format';

/**
 * Collapsible proof card explaining exactly how fixed fees + GST reserve guarantee
 * Host Total <= Budget for any odd amount or headcount.
 */
export default function BudgetGuardBanner({ breakdown }) {
  const [open, setOpen] = useState(false);

  if (!breakdown) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/70">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <span className="text-xs font-semibold text-emerald-900">
            Budget Guard active — bill can never exceed {formatINR(breakdown.budget)}
          </span>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-emerald-700" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-emerald-700" />
        )}
      </button>

      {open && (
        <div className="border-t border-emerald-200/70 bg-white/80 px-3.5 py-3 text-xs text-slate-700">
          <p className="mb-2 font-semibold text-slate-900">Assumed fees &amp; tax reserve:</p>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span>Total budget set</span>
              <span className="font-semibold">{formatINR(breakdown.budget)}</span>
            </div>
            {breakdown.mode === 'delivery' ? (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery fee</span>
                  <span>− {formatINR(breakdown.deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Platform fee</span>
                  <span>− {formatINR(breakdown.platformFee)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Packaging fee</span>
                  <span>− {formatINR(breakdown.packagingFee)}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-slate-600">
                <span>Delivery / platform fees (Dine Out)</span>
                <span>₹0</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Reserved {breakdown.gstLabel} (rounded up)</span>
              <span>− {formatINR(breakdown.reservedGst)}</span>
            </div>
            {breakdown.roundingBuffer > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>Odd-rupee safety buffer</span>
                <span>− {formatINR(breakdown.roundingBuffer)}</span>
              </div>
            )}
            <div className="my-1.5 border-t border-dashed border-slate-200" />
            <div className="flex justify-between font-bold text-emerald-800">
              <span>Food pool ({breakdown.headcount} people)</span>
              <span>
                {formatINR(breakdown.allocatedFoodMax)} → {formatINR(breakdown.perHeadLimit)}/head
              </span>
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            All assumed fee and tax rates live in <code className="rounded bg-slate-100 px-1">src/config/pricing.js</code>.
          </p>
        </div>
      )}
    </div>
  );
}
