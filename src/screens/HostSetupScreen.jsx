import React from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  Bike,
  Utensils,
  AlertTriangle,
  Star,
  Clock,
  Sparkles,
} from 'lucide-react';
import { formatINR, OCCASIONS } from '../utils/format';
import BudgetGuardBanner from '../components/BudgetGuardBanner';

const BUDGET_PRESETS = [600, 1000, 1500, 2500, 4000];
const PREFERENCES = [
  { id: 'veg', label: 'Pure Veg', dot: 'bg-emerald-500' },
  { id: 'nonveg', label: 'Non-Veg', dot: 'bg-red-500' },
  { id: 'both', label: 'Both', dot: 'bg-amber-500' },
];

export default function HostSetupScreen({
  config,
  breakdown,
  restaurants,
  cheapestItemPrice,
  onChange,
  onContinue,
}) {
  const {
    hostName,
    occasion,
    customOccasion,
    budget,
    friendsCount,
    includeHost,
    preference,
    mode,
    selectedRestaurantId,
  } = config;

  const totalPeople = breakdown.headcount;
  const budgetTooLowForFees = !breakdown.canCoverFees;
  const budgetTooLowForAnyItem =
    mode === 'delivery' &&
    breakdown.canCoverFees &&
    cheapestItemPrice > 0 &&
    breakdown.perHeadLimit < cheapestItemPrice;

  const handleFriendsDelta = (delta) => {
    const next = Math.min(15, Math.max(1, friendsCount + delta));
    onChange({ friendsCount: next });
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Hero intro card */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 via-brand-500 to-orange-600 p-5 text-white shadow-pop">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold backdrop-blur-sm">
          <Sparkles className="h-3 w-3" /> Zero bill anxiety
        </span>
        <h1 className="mt-2.5 text-2xl font-extrabold leading-tight tracking-tight">
          Give a treat without blowing your budget.
        </h1>
        <p className="mt-1 text-sm text-orange-50">
          Set one fixed budget. Friends pick their own food inside their per-head limit.
        </p>
      </div>

      {/* Host name & Occasion */}
      <section className="space-y-3 rounded-3xl border border-orange-100 bg-white p-4 shadow-card">
        <div>
          <label
            htmlFor="host-name"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500"
          >
            Your Name (Host)
          </label>
          <input
            id="host-name"
            type="text"
            value={hostName}
            onChange={(e) => onChange({ hostName: e.target.value })}
            placeholder="e.g., Arjun"
            maxLength={28}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Occasion
          </span>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((item) => {
              const selected = occasion === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChange({ occasion: item.id })}
                  className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-bold transition ${
                    selected
                      ? 'border-brand-500 bg-brand-500 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-orange-50'
                  }`}
                >
                  <span>{item.emoji}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onChange({ occasion: 'Custom' })}
              className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-bold transition ${
                occasion === 'Custom'
                  ? 'border-brand-500 bg-brand-500 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-orange-50'
              }`}
            >
              <span>✨</span>
              <span>Other</span>
            </button>
          </div>
          {occasion === 'Custom' && (
            <input
              type="text"
              value={customOccasion}
              onChange={(e) => onChange({ customOccasion: e.target.value })}
              placeholder="e.g., First Hackathon Win"
              maxLength={32}
              className="mt-2.5 w-full rounded-2xl border border-orange-200 bg-orange-50/40 px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-brand-500 focus:bg-white"
            />
          )}
        </div>
      </section>

      {/* Budget & Headcount */}
      <section className="space-y-4 rounded-3xl border border-orange-100 bg-white p-4 shadow-card">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="treat-budget"
              className="text-xs font-bold uppercase tracking-wide text-slate-500"
            >
              Total Budget (All Inclusive)
            </label>
            <span className="text-lg font-extrabold text-brand-600">{formatINR(budget)}</span>
          </div>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-extrabold text-slate-400">
              ₹
            </span>
            <input
              id="treat-budget"
              type="number"
              min="0"
              max="50000"
              step="10"
              value={budget === 0 ? '' : budget}
              onChange={(e) =>
                onChange({ budget: Math.max(0, Math.min(50000, Number(e.target.value) || 0)) })
              }
              placeholder="Enter budget"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-9 pr-4 text-lg font-extrabold text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {BUDGET_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChange({ budget: preset })}
                className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                  budget === preset
                    ? 'bg-orange-100 text-brand-700 ring-1 ring-brand-400'
                    : 'bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-brand-600'
                }`}
              >
                {formatINR(preset)}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Number of Friends
              </p>
              <p className="text-xs text-slate-500">
                {includeHost
                  ? `${friendsCount} friends + you = ${totalPeople} people`
                  : `${friendsCount} friends (${totalPeople} plates)`}
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => handleFriendsDelta(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-700 shadow-sm transition hover:bg-orange-50 hover:text-brand-600 active:scale-95"
                aria-label="Decrease friends"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-6 text-center text-base font-extrabold text-slate-900">
                {friendsCount}
              </span>
              <button
                type="button"
                onClick={() => handleFriendsDelta(1)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm transition hover:bg-brand-600 active:scale-95"
                aria-label="Increase friends"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <label className="mt-3 flex cursor-pointer items-center justify-between rounded-2xl bg-orange-50/60 px-3.5 py-2.5">
            <span className="text-xs font-semibold text-slate-700">
              Include me (Host) in the treat limit
            </span>
            <input
              type="checkbox"
              checked={includeHost}
              onChange={(e) => onChange({ includeHost: e.target.checked })}
              className="h-4 w-4 rounded accent-brand-500"
            />
          </label>
        </div>
      </section>

      {/* Preference & Mode */}
      <section className="space-y-4 rounded-3xl border border-orange-100 bg-white p-4 shadow-card">
        <div>
          <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Food Preference
          </span>
          <div className="grid grid-cols-3 gap-2">
            {PREFERENCES.map((pref) => {
              const selected = preference === pref.id;
              return (
                <button
                  key={pref.id}
                  type="button"
                  onClick={() => onChange({ preference: pref.id })}
                  className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-xs font-bold transition ${
                    selected
                      ? 'border-brand-500 bg-orange-50 text-brand-700 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-orange-200'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${pref.dot}`} />
                  <span>{pref.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Treat Mode
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onChange({ mode: 'delivery' })}
              className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition ${
                mode === 'delivery'
                  ? 'border-brand-500 bg-orange-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-orange-200'
              }`}
            >
              <Bike className="h-4 w-4" />
              <span>Delivery</span>
            </button>
            <button
              type="button"
              onClick={() => onChange({ mode: 'dineout' })}
              className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition ${
                mode === 'dineout'
                  ? 'border-brand-500 bg-orange-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-orange-200'
              }`}
            >
              <Utensils className="h-4 w-4" />
              <span>Dine Out</span>
            </button>
          </div>
        </div>

        {/* Restaurant choice for Delivery */}
        {mode === 'delivery' && restaurants.length > 0 && (
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Choose Restaurant
            </span>
            <div className="space-y-2">
              {restaurants.map((rest) => {
                const selected = selectedRestaurantId === rest.id;
                return (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => onChange({ selectedRestaurantId: rest.id })}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                      selected
                        ? 'border-brand-500 bg-orange-50/70 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-orange-200'
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-100/80 text-xl">
                      {rest.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-bold text-slate-900">{rest.name}</p>
                        {rest.vegOnly && (
                          <span className="shrink-0 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-700">
                            Veg
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-500">{rest.cuisine}</p>
                      <div className="mt-1 flex items-center gap-2.5 text-[11px] font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-0.5 text-emerald-700">
                          <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
                          {rest.rating}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <Clock className="h-3 w-3 text-slate-400" />
                          {rest.deliveryTime}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                        selected ? 'border-brand-500 bg-brand-500 ring-2 ring-orange-200' : 'border-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Live Per-Head Limit Result */}
      <section className="space-y-3 rounded-3xl border-2 border-brand-200 bg-white p-4 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Per-Head Food Limit
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              After keeping aside {formatINR(breakdown.totalFixedFees)} fees &amp;{' '}
              {formatINR(breakdown.reservedGst)} GST
            </p>
          </div>
          <div className="text-right">
            <p
              className={`text-3xl font-extrabold tracking-tight ${
                breakdown.perHeadLimit > 0 ? 'text-brand-600' : 'text-red-600'
              }`}
            >
              {formatINR(breakdown.perHeadLimit)}
            </p>
            <p className="text-[11px] font-semibold text-slate-500">
              × {totalPeople} {totalPeople === 1 ? 'person' : 'people'}
            </p>
          </div>
        </div>

        <BudgetGuardBanner breakdown={breakdown} />

        {/* Edge-case warnings */}
        {budgetTooLowForFees && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="font-bold">Budget too low to cover fees ({formatINR(breakdown.totalFixedFees)})</p>
              <p className="mt-0.5">
                Increase budget to at least{' '}
                <button
                  type="button"
                  onClick={() => onChange({ budget: breakdown.minimumRecommendedBudget })}
                  className="font-bold underline"
                >
                  {formatINR(breakdown.minimumRecommendedBudget)}
                </button>{' '}
                or switch to Dine Out (₹0 delivery fees).
              </p>
            </div>
          </div>
        )}

        {budgetTooLowForAnyItem && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">
                Per-head limit ({formatINR(breakdown.perHeadLimit)}) is below the cheapest item ({formatINR(cheapestItemPrice)})
              </p>
              <p className="mt-0.5">
                Friends can still use <strong>Split Extra</strong> to cover the difference, or you can{' '}
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      budget:
                        breakdown.totalFixedFees +
                        Math.ceil(cheapestItemPrice * totalPeople * (1 + breakdown.gstRate)) +
                        5,
                    })
                  }
                  className="font-bold underline"
                >
                  auto-bump budget
                </button>
                .
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Primary CTA */}
      <button
        type="button"
        onClick={onContinue}
        disabled={budget <= 0}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-5 py-4 text-base font-extrabold text-white shadow-pop transition hover:bg-brand-600 active:scale-[0.99] disabled:opacity-50"
      >
        <span>{mode === 'dineout' ? 'Create Invite & View Venues' : 'Create Treat Invite Link'}</span>
        <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
}
