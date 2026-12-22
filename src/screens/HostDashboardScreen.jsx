import React from 'react';
import {
  Users,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  Bell,
  Gift,
  Trash2,
  Edit3,
  Plus,
} from 'lucide-react';
import { formatINR, getSavingsCallout } from '../utils/format';

export default function HostDashboardScreen({
  bill,
  menuItems,
  onAddSampleFriends,
  onEditFriend,
  onRemoveFriend,
  onNudge,
  onAddSurpriseAddon,
  onRemoveBonusItem,
  onProceedToConfirm,
  onAddFriend,
}) {
  const {
    breakdown,
    participantLedger,
    hostBonusItems,
    pickedCount,
    unpickedSlots,
    unpickedFoodShare,
    hostTotal,
    savedUnderBudget,
    budgetUsedPercent,
    remainingFoodRoom,
    extras,
  } = bill;

  // Bonus feature: Host Surprise Add-on (find affordable dessert/drink from leftover pool)
  const surpriseCandidate = menuItems
    .filter((i) => (i.category === 'Desserts' || i.category === 'Drinks') && i.price <= remainingFoodRoom)
    .sort((a, b) => b.price - a.price)[0];

  return (
    <div className="space-y-4 pb-8">
      {/* Main budget progress card */}
      <div className="rounded-3xl border border-orange-100 bg-white p-5 shadow-card">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Host Total vs Budget
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-slate-900">
                {formatINR(hostTotal)}
              </span>
              <span className="text-sm font-semibold text-slate-400">
                / {formatINR(breakdown.budget)}
              </span>
            </div>
          </div>
          <span className="rounded-2xl bg-emerald-50 px-3 py-1.5 text-right">
            <span className="block text-[10px] font-bold uppercase text-emerald-700">Saved</span>
            <span className="text-sm font-extrabold text-emerald-700">
              {formatINR(savedUnderBudget)}
            </span>
          </span>
        </div>

        {/* Progress bar */}
        <div className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${budgetUsedPercent}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>{budgetUsedPercent}% of budget used</span>
          <span>{pickedCount} / {breakdown.headcount} picked</span>
        </div>

        {/* Split Extra ledger pill if any friend used Split Extra */}
        {extras.extraGrandTotal > 0 && (
          <div className="mt-3 flex items-center justify-between rounded-2xl border border-orange-200 bg-orange-50/70 px-3 py-2 text-xs">
            <span className="font-semibold text-slate-700">
              Friends&apos; Split Extra (excluded from your total):
            </span>
            <span className="font-extrabold text-brand-700">
              {formatINR(extras.extraGrandTotal)}
              {extras.extraPendingTotal === 0 ? ' · Paid' : ''}
            </span>
          </div>
        )}

        <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
          💡 {getSavingsCallout(savedUnderBudget)}
        </p>
      </div>

      {/* Demo helper & Add Friend row */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onAddSampleFriends}
          className="flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-3 py-3 text-xs font-extrabold text-white transition hover:bg-slate-800 active:scale-[0.98]"
        >
          <Sparkles className="h-4 w-4 text-amber-400" />
          Add sample friends
        </button>
        <button
          type="button"
          onClick={onAddFriend}
          className="flex items-center justify-center gap-1.5 rounded-2xl border border-orange-200 bg-white px-3 py-3 text-xs font-extrabold text-brand-600 transition hover:bg-orange-50 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Pick as friend
        </button>
      </div>

      {/* Participant status list */}
      <section className="space-y-2.5 rounded-3xl border border-orange-100 bg-white p-4 shadow-card">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Users className="h-4 w-4 text-brand-500" />
            Who has picked ({participantLedger.length} joined)
          </h3>
          <span className="text-[11px] font-semibold text-slate-400">
            Limit: {formatINR(breakdown.perHeadLimit)}/head
          </span>
        </div>

        {participantLedger.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-orange-200 bg-orange-50/40 p-5 text-center">
            <p className="text-sm font-bold text-slate-700">No friends have joined yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Tap &ldquo;Add sample friends&rdquo; above for an instant demo, or share the invite link.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {participantLedger.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900">{p.name}</span>
                      {p.hasPicked ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-2.5 w-2.5" /> Picked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          <Clock className="h-2.5 w-2.5" /> Waiting
                        </span>
                      )}
                      {p.hasExtra && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            p.extraPaid
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-orange-100 text-brand-700'
                          }`}
                        >
                          +{formatINR(p.youPayExtra)} extra {p.extraPaid ? 'paid' : 'pending'}
                        </span>
                      )}
                    </div>

                    {p.hasPicked ? (
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {p.items.map((i) => `${i.qty > 1 ? `${i.qty}× ` : ''}${i.name}`).join(', ')}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-slate-500">Hasn&apos;t picked items yet</p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900">
                      {formatINR(p.hostCoveredFood)}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400">host share</p>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-end gap-2 border-t border-slate-200/60 pt-2">
                  {!p.hasPicked && (
                    <button
                      type="button"
                      onClick={() => onNudge(p.name)}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-200"
                    >
                      <Bell className="h-3 w-3" /> Nudge
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onEditFriend(p.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200 hover:text-brand-600"
                  >
                    <Edit3 className="h-3 w-3" /> {p.hasPicked ? 'Edit' : 'Pick'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFriend(p.id)}
                    className="inline-flex items-center justify-center rounded-lg bg-white p-1.5 text-slate-400 ring-1 ring-slate-200 hover:text-red-600"
                    aria-label={`Remove ${p.name}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}

            {/* Unpicked remaining slots notice */}
            {unpickedSlots > 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-500">
                <strong className="text-slate-700">{unpickedSlots}</strong> remaining{' '}
                {unpickedSlots === 1 ? 'slot hasn’t' : 'slots haven’t'} picked yet —{' '}
                <strong className="text-emerald-700">{formatINR(unpickedFoodShare)}</strong> stays safely saved if you order now.
              </div>
            )}
          </div>
        )}
      </section>

      {/* Bonus feature: Host Surprise Add-on (Leftover Pool) */}
      {(surpriseCandidate || hostBonusItems.length > 0) && (
        <section className="space-y-2.5 rounded-3xl border border-amber-200 bg-amber-50/60 p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Gift className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-amber-900">
                  Leftover Pool Surprise
                </h3>
                <p className="text-xs text-amber-800/80">
                  You have {formatINR(remainingFoodRoom)} food room left under budget!
                </p>
              </div>
            </div>
          </div>

          {hostBonusItems.length > 0 && (
            <div className="space-y-1.5">
              {hostBonusItems.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs"
                >
                  <span className="font-bold text-slate-800">
                    🎁 {item.name} ({formatINR(item.price)})
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveBonusItem(idx)}
                    className="font-bold text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {surpriseCandidate && bill.hasOrder && (
            <button
              type="button"
              onClick={() => onAddSurpriseAddon(surpriseCandidate)}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-amber-600 active:scale-[0.98]"
            >
              <Gift className="h-3.5 w-3.5" />
              Add {surpriseCandidate.name} ({formatINR(surpriseCandidate.price)})
            </button>
          )}
        </section>
      )}

      {/* Proceed to Confirm CTA */}
      <button
        type="button"
        onClick={onProceedToConfirm}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-5 py-4 text-base font-extrabold text-white shadow-pop transition hover:bg-brand-600 active:scale-[0.99]"
      >
        <span>Review Bill &amp; Confirm ({formatINR(hostTotal)})</span>
        <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
}
