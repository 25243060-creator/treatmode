import React, { useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  PartyPopper,
  ArrowLeft,
  Clock,
  Receipt,
  Sparkles,
} from 'lucide-react';
import VegBadge from '../components/VegBadge';
import TreatCard from '../components/TreatCard';
import { formatINR, getSavingsCallout, getTopMood } from '../utils/format';

export default function ConfirmScreen({
  config,
  bill,
  restaurant,
  dineOutBooking,
  orderResult,
  isSuccess,
  onPlaceOrder,
  onBackToEdit,
  onReset,
  onCopyCaption,
  onToast,
}) {
  const [submitting, setSubmitting] = useState(false);

  const occasionLabel =
    config.occasion === 'Custom'
      ? config.customOccasion?.trim() || 'Special Treat'
      : config.occasion;

  const isDineOut = config.mode === 'dineout';
  const venueName = isDineOut
    ? dineOutBooking?.restaurantName || 'Dine Out Spot'
    : restaurant?.name || 'Spice Route Kitchen';

  const displayHostTotal = isDineOut
    ? Math.min(config.budget, dineOutBooking?.estimatedTotal || 0)
    : bill.hostTotal;
  const displaySaved = isDineOut
    ? Math.max(0, config.budget - (dineOutBooking?.estimatedTotal || 0))
    : bill.savedUnderBudget;

  const joinedNames = bill.participantLedger.map((p) => p.name);
  const topMood = getTopMood(bill.participantLedger);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onPlaceOrder();
    } finally {
      setSubmitting(false);
    }
  };

  // SUCCESS SCREEN with Feature 2: Treat Card
  if (isSuccess) {
    const friendsList = joinedNames.length > 0 ? joinedNames : [`${config.hostName || 'Host'}'s Squad`];
    const refId = isDineOut ? dineOutBooking?.bookingId : orderResult?.orderId;

    return (
      <div className="space-y-4 pb-10">
        {/* Success Hero */}
        <div className="rounded-3xl border border-emerald-200 bg-white p-5 text-center shadow-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <PartyPopper className="h-7 w-7" />
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
            {isDineOut ? 'Table Booked!' : 'Treat Order Placed!'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isDineOut
              ? `${dineOutBooking?.restaurantName} is ready for ${dineOutBooking?.guests} at ${dineOutBooking?.slot}.`
              : `${venueName} has received your group treat. ETA ${orderResult?.estimatedMinutes || '28–35 mins'}.`}
          </p>

          <div className="mt-4 flex items-center justify-center gap-3 text-xs font-bold">
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">
              {isDineOut ? `Est. ${formatINR(dineOutBooking?.estimatedTotal || 0)}` : `Total ${formatINR(bill.hostTotal)}`}
            </span>
            <span className="rounded-full bg-orange-50 px-3 py-1.5 text-brand-700">
              Saved {formatINR(displaySaved)}
            </span>
          </div>

          {/* Simulated tracker bar */}
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5 text-[11px] font-bold">
            <span className="text-emerald-700">✓ Confirmed</span>
            <span className="text-slate-300">──</span>
            <span className="text-brand-600">● {isDineOut ? 'Reserved' : 'Preparing'}</span>
            <span className="text-slate-300">──</span>
            <span className="text-slate-400">{isDineOut ? 'Seated' : 'On the way'}</span>
          </div>
        </div>

        {/* Feature 2: Celebratory Treat Card */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 px-1">
            <Sparkles className="h-4 w-4 text-brand-500" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Your Shareable Treat Card
            </h3>
          </div>
          <TreatCard
            hostName={config.hostName || 'Your Host'}
            occasion={occasionLabel}
            venueName={venueName}
            mode={config.mode}
            friends={friendsList}
            savedAmount={displaySaved}
            orderId={refId}
            topMood={topMood}
            onCopyCaption={() =>
              onCopyCaption(
                `🎉 ${config.hostName || 'I'} just threw a ${occasionLabel} treat at ${venueName} with ${friendsList.join(', ')} — and saved ${formatINR(displaySaved)} under budget using TreatMode!`
              )
            }
            onDownloaded={() => onToast('Treat Card PNG downloaded!')}
          />
        </div>

        <button
          type="button"
          onClick={onReset}
          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 text-sm font-bold text-slate-700 transition hover:border-brand-300 hover:text-brand-600"
        >
          Plan Another Treat
        </button>
      </div>
    );
  }

  // CONFIRM / ITEMISED BILL SCREEN
  if (isDineOut) {
    return (
      <div className="space-y-4 pb-8">
        <div className="rounded-3xl border border-orange-100 bg-white p-5 shadow-card">
          <h2 className="text-lg font-extrabold text-slate-900">Confirm Dine Out Treat</h2>
          {dineOutBooking ? (
            <div className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Restaurant</span>
                <span className="font-bold text-slate-900">{dineOutBooking.restaurantName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Time Slot</span>
                <span className="font-bold text-slate-900">{dineOutBooking.slot}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Guests</span>
                <span className="font-bold text-slate-900">{dineOutBooking.guests}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Estimated Bill (incl. 5% GST)</span>
                <span className="font-extrabold text-brand-600">
                  {formatINR(dineOutBooking.estimatedTotal)}
                </span>
              </div>
              <div className="flex justify-between rounded-2xl bg-emerald-50 px-3 py-2 text-emerald-800">
                <span className="font-bold">Est. Saved Under Budget</span>
                <span className="font-extrabold">{formatINR(displaySaved)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Delivery / Platform Fee</span>
                <span className="font-semibold text-emerald-700">₹0 (Dine Out)</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Actual payment happens at the restaurant after your meal (prototype simulation).
              </p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">
              No venue booked yet. Head back to Dine Out venues to pick a table.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={dineOutBooking ? handleConfirm : onBackToEdit}
          disabled={submitting}
          className="w-full rounded-2xl bg-brand-500 py-4 text-base font-extrabold text-white shadow-pop transition hover:bg-brand-600 active:scale-[0.99]"
        >
          {submitting
            ? 'Finalising...'
            : dineOutBooking
            ? 'Confirm Treat & Generate Treat Card'
            : 'Choose a Dine Out Spot'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Savings Celebration Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 text-white shadow-card">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-100">
              Saved Under Budget
            </p>
            <p className="text-3xl font-extrabold">{formatINR(bill.savedUnderBudget)}</p>
            <p className="mt-0.5 text-xs text-emerald-50">{getSavingsCallout(bill.savedUnderBudget)}</p>
          </div>
          <ShieldCheck className="h-10 w-10 shrink-0 text-emerald-100" />
        </div>
      </div>

      {/* Empty order edge case */}
      {!bill.hasOrder && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">No items have been picked yet!</p>
            <p className="mt-0.5">
              Go back to add friends or use &ldquo;Add sample friends&rdquo; on the Host Dashboard before placing the order.
            </p>
          </div>
        </div>
      )}

      {/* Itemised bill by friend */}
      <section className="space-y-3 rounded-3xl border border-orange-100 bg-white p-4 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Receipt className="h-4 w-4 text-brand-500" />
            Itemised Treat Bill
          </h2>
          <span className="text-xs font-semibold text-slate-500">{venueName}</span>
        </div>

        <div className="space-y-2.5">
          {bill.participantLedger.map((p) => (
            <div key={p.id} className="rounded-2xl bg-slate-50/80 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-800">{p.name}</span>
                {p.hasPicked ? (
                  <span className="text-xs font-extrabold text-slate-900">
                    {formatINR(p.hostCoveredFood)}
                    {p.hasExtra && (
                      <span className="ml-1 font-semibold text-brand-600">
                        (+{formatINR(p.youPayExtra)} self)
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                    <Clock className="h-3 w-3" /> Didn&apos;t pick (₹0)
                  </span>
                )}
              </div>

              {p.hasPicked && (
                <ul className="mt-1.5 space-y-1">
                  {p.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between text-[11px] text-slate-600"
                    >
                      <span className="flex items-center gap-1.5">
                        <VegBadge isVeg={item.isVeg} />
                        {item.qty > 1 ? `${item.qty}× ` : ''}
                        {item.name}
                      </span>
                      <span>{formatINR(item.price * (item.qty || 1))}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {bill.hostBonusItems.length > 0 && (
            <div className="rounded-2xl bg-amber-50/80 p-3">
              <p className="mb-1 text-xs font-extrabold text-amber-900">🎁 Host Surprise Add-on</p>
              {bill.hostBonusItems.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="flex justify-between text-[11px] text-amber-900">
                  <span>{item.name}</span>
                  <span className="font-bold">{formatINR(item.price)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Fee & Tax Summary */}
        <div className="space-y-1.5 border-t border-dashed border-slate-200 pt-3 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Host-covered food subtotal</span>
            <span className="font-semibold text-slate-900">{formatINR(bill.hostFoodSubtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Delivery fee</span>
            <span>{formatINR(bill.appliedDeliveryFee)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Platform fee</span>
            <span>{formatINR(bill.appliedPlatformFee)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Packaging fee</span>
            <span>{formatINR(bill.appliedPackagingFee)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>GST ({bill.breakdown.gstLabel})</span>
            <span>{formatINR(bill.hostGst)}</span>
          </div>
          <div className="my-2 border-t border-slate-200" />
          <div className="flex items-center justify-between text-base font-extrabold">
            <span className="text-slate-900">Host Pays</span>
            <span className="text-brand-600">{formatINR(bill.hostTotal)}</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-700">
            <span>Budget ceiling: {formatINR(bill.breakdown.budget)}</span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Verified ≤ budget
            </span>
          </div>
        </div>
      </section>

      {/* Split Extra Separate Summary */}
      {bill.extras.extraGrandTotal > 0 && (
        <section className="rounded-3xl border border-orange-200 bg-orange-50/70 p-4 text-xs">
          <h3 className="font-extrabold text-brand-800">
            Friends&apos; Split Extra (Paid Separately)
          </h3>
          <p className="mt-0.5 text-slate-600">
            Not added to the Host&apos;s {formatINR(bill.hostTotal)} bill.
          </p>
          <div className="mt-2 space-y-1">
            <div className="flex justify-between">
              <span>Extra food total</span>
              <span className="font-semibold">{formatINR(bill.extras.extraFoodTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>GST on extra (5%)</span>
              <span className="font-semibold">{formatINR(bill.extras.extraGstTotal)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900">
              <span>Total paid by friends</span>
              <span>{formatINR(bill.extras.extraGrandTotal)}</span>
            </div>
          </div>
        </section>
      )}

      {/* Actions */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!bill.hasOrder || submitting || !bill.withinBudget}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 py-4 text-base font-extrabold text-white shadow-pop transition hover:bg-brand-600 active:scale-[0.99] disabled:opacity-50"
        >
          {submitting
            ? 'Placing simulated order...'
            : `Place Treat Order · ${formatINR(displayHostTotal)}`}
        </button>
        <button
          type="button"
          onClick={onBackToEdit}
          className="flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold text-slate-500 hover:text-brand-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Host Dashboard
        </button>
      </div>
    </div>
  );
}
