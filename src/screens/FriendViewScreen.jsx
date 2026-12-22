import React, { useMemo, useState } from 'react';
import {
  Plus,
  Minus,
  Sparkles,
  UtensilsCrossed,
  ShieldCheck,
  AlertTriangle,
  Wallet,
  CheckCircle2,
  ArrowRight,
  UserPlus,
} from 'lucide-react';
import VegBadge from '../components/VegBadge';
import SplitExtraModal from '../components/SplitExtraModal';
import { calculateFriendSplit } from '../config/pricing';
import { generateCombos } from '../utils/combos';
import { formatINR, MOODS } from '../utils/format';

export default function FriendViewScreen({
  config,
  restaurant,
  menuItems,
  perHeadLimit,
  participants,
  activeParticipantId,
  onSelectParticipant,
  onQuickAddFriend,
  onUpdateItems,
  onToggleSplitExtra,
  onPayExtra,
  onSetMood,
  onGoToHost,
  onGoToSetup,
}) {
  const [activeTab, setActiveTab] = useState('menu'); // 'menu' | 'combos'
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showPayModal, setShowPayModal] = useState(false);

  const activeFriend = participants.find((p) => p.id === activeParticipantId) || participants[0];
  const currentItems = activeFriend?.items || [];
  const allowSplitExtra = Boolean(activeFriend?.allowSplitExtra);

  const qtyById = useMemo(() => {
    const map = {};
    for (const item of currentItems) {
      map[item.id] = item.qty || 1;
    }
    return map;
  }, [currentItems]);

  const rawSubtotal = useMemo(
    () => currentItems.reduce((sum, item) => sum + item.price * (item.qty || 1), 0),
    [currentItems]
  );

  const split = useMemo(
    () => calculateFriendSplit(rawSubtotal, perHeadLimit),
    [rawSubtotal, perHeadLimit]
  );

  const combos = useMemo(() => generateCombos(menuItems, perHeadLimit), [menuItems, perHeadLimit]);

  const cheapestItem = useMemo(
    () => (menuItems.length ? Math.min(...menuItems.map((i) => i.price)) : 0),
    [menuItems]
  );

  const categories = useMemo(() => {
    const set = new Set(menuItems.map((i) => i.category));
    return ['All', ...Array.from(set)];
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
    if (categoryFilter === 'All') return menuItems;
    return menuItems.filter((i) => i.category === categoryFilter);
  }, [menuItems, categoryFilter]);

  const handleAddItem = (item) => {
    if (!activeFriend) return;
    const nextSubtotal = rawSubtotal + item.price;
    if (!allowSplitExtra && nextSubtotal > perHeadLimit) return;

    const existing = currentItems.find((i) => i.id === item.id);
    const updated = existing
      ? currentItems.map((i) => (i.id === item.id ? { ...i, qty: (i.qty || 1) + 1 } : i))
      : [...currentItems, { ...item, qty: 1 }];
    onUpdateItems(activeFriend.id, updated);
  };

  const handleRemoveItem = (itemId) => {
    if (!activeFriend) return;
    const existing = currentItems.find((i) => i.id === itemId);
    if (!existing) return;
    const updated =
      (existing.qty || 1) > 1
        ? currentItems.map((i) => (i.id === itemId ? { ...i, qty: i.qty - 1 } : i))
        : currentItems.filter((i) => i.id !== itemId);
    onUpdateItems(activeFriend.id, updated);
  };

  const handlePickCombo = (combo) => {
    if (!activeFriend) return;
    const comboItems = combo.items.map((item) => ({ ...item, qty: 1 }));
    onUpdateItems(activeFriend.id, comboItems);
  };

  const progressPct =
    perHeadLimit > 0 ? Math.min(100, Math.round((split.hostCoveredFood / perHeadLimit) * 100)) : 0;

  if (!activeFriend) {
    return (
      <div className="space-y-4 rounded-3xl border border-orange-100 bg-white p-6 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-brand-600">
          <UserPlus className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-extrabold text-slate-900">Join to pick your meal</h2>
        <p className="text-sm text-slate-500">
          Add yourself or a friend to browse the filtered menu under {formatINR(perHeadLimit)}.
        </p>
        <button
          type="button"
          onClick={() => onQuickAddFriend()}
          className="w-full rounded-2xl bg-brand-500 py-3.5 text-sm font-extrabold text-white shadow-pop hover:bg-brand-600"
        >
          Join as Friend
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3.5 pb-28">
      {/* Restaurant header + friend switcher */}
      <div className="rounded-3xl border border-orange-100 bg-white p-4 shadow-card">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-brand-600">
              {restaurant?.name || 'Campus Kitchen'}
            </p>
            <h2 className="text-lg font-extrabold text-slate-900">
              {activeFriend.name}&apos;s Pick
            </h2>
          </div>
          <span className="shrink-0 rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-brand-700">
            {config.preference === 'veg'
              ? 'Pure Veg menu'
              : config.preference === 'nonveg'
              ? 'Non-Veg focus'
              : 'All items'}
          </span>
        </div>

        {/* Friend switcher pills */}
        <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {participants.map((p) => {
            const active = p.id === activeFriend.id;
            const hasItems = (p.items || []).length > 0;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectParticipant(p.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-brand-500 bg-brand-500 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-orange-300'
                }`}
              >
                <span>{p.name}</span>
                {hasItems && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-white' : 'bg-emerald-500'}`}
                  />
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onQuickAddFriend}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-brand-300 bg-orange-50/50 px-2.5 py-1.5 text-xs font-bold text-brand-600 hover:bg-orange-100"
          >
            <Plus className="h-3 w-3" /> Add friend
          </button>
        </div>

        {/* Mood chip row */}
        <div className="mt-2.5 flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-400">Vibe:</span>
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSetMood(activeFriend.id, m.id)}
              title={m.label}
              className={`rounded-full px-2 py-0.5 text-xs transition ${
                activeFriend.mood === m.id
                  ? 'bg-orange-100 font-bold text-brand-700 ring-1 ring-brand-300'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {m.emoji}
            </button>
          ))}
        </div>
      </div>

      {/* Remaining limit + Split Extra toggle */}
      <div className="sticky top-[118px] z-10 rounded-3xl border border-orange-200 bg-white/95 p-3.5 shadow-card backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              {split.hasExtra ? 'Host Limit Maxed Out' : 'Remaining Per-Head'}
            </p>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-2xl font-extrabold ${
                  split.hasExtra ? 'text-brand-600' : 'text-emerald-600'
                }`}
              >
                {split.hasExtra ? '₹0 left' : `${formatINR(split.remainingLimit)} left`}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                of {formatINR(perHeadLimit)}
              </span>
            </div>
          </div>

          {split.hasExtra && (
            <div className="rounded-2xl bg-orange-100 px-3 py-1.5 text-right">
              <p className="text-[10px] font-bold uppercase text-brand-700">You pay</p>
              <p className="text-base font-extrabold text-brand-700">
                {formatINR(split.youPayExtra)}
              </p>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              split.hasExtra ? 'bg-brand-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Split Extra Toggle (Feature 1) */}
        <div className="mt-2.5 flex items-center justify-between rounded-2xl bg-orange-50/70 px-3 py-2">
          <div className="pr-2">
            <p className="text-xs font-bold text-slate-800">Allow Split Extra</p>
            <p className="text-[10px] text-slate-500">
              Pick above limit &amp; pay the difference + 5% GST yourself
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={allowSplitExtra}
            onClick={() => onToggleSplitExtra(activeFriend.id, !allowSplitExtra)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
              allowSplitExtra ? 'bg-brand-500' : 'bg-slate-300'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                allowSplitExtra ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* Split Extra breakdown strip */}
        {split.hasExtra && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl border border-orange-200 bg-white px-3 py-2">
            <div className="text-[11px] leading-tight text-slate-600">
              <p>
                Extra: <strong>{formatINR(split.extraFood)}</strong> + 5% GST:{' '}
                <strong>{formatINR(split.extraGst)}</strong>
              </p>
              <p className="mt-0.5 text-emerald-700">
                Host still pays max {formatINR(split.hostCoveredFood)} (food)
              </p>
            </div>
            {activeFriend.extraPaid ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-100 px-2.5 py-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Extra Paid
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setShowPayModal(true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-slate-800 active:scale-95"
              >
                <Wallet className="h-3.5 w-3.5" />
                Pay {formatINR(split.youPayExtra)}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Edge case: budget too low for ANY item */}
      {cheapestItem > perHeadLimit && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div className="space-y-1.5">
            <p className="font-bold">
              No menu items fit inside {formatINR(perHeadLimit)} (cheapest is {formatINR(cheapestItem)}).
            </p>
            <div className="flex flex-wrap gap-2">
              {!allowSplitExtra && (
                <button
                  type="button"
                  onClick={() => onToggleSplitExtra(activeFriend.id, true)}
                  className="rounded-xl bg-brand-500 px-3 py-1.5 text-xs font-bold text-white"
                >
                  Enable Split Extra
                </button>
              )}
              <button
                type="button"
                onClick={onGoToSetup}
                className="rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-bold text-amber-900"
              >
                Adjust budget
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Menu vs Suggested Combos Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-orange-100/60 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
            activeTab === 'menu'
              ? 'bg-white text-brand-600 shadow-sm'
              : 'text-slate-600 hover:text-brand-600'
          }`}
        >
          <UtensilsCrossed className="h-3.5 w-3.5" />
          Menu ({menuItems.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('combos')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
            activeTab === 'combos'
              ? 'bg-white text-brand-600 shadow-sm'
              : 'text-slate-600 hover:text-brand-600'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Suggested Combos ({combos.length})
        </button>
      </div>

      {/* Tab: Suggested Combos (Screen 4) */}
      {activeTab === 'combos' && (
        <div className="space-y-3">
          <p className="px-1 text-xs text-slate-500">
            Smart rule-based combos generated strictly inside your{' '}
            <strong>{formatINR(perHeadLimit)}</strong> limit.
          </p>

          {combos.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-6 text-center">
              <p className="text-sm font-bold text-slate-700">No combos fit right now</p>
              <p className="mt-1 text-xs text-slate-500">
                Raise the per-head limit above {formatINR(cheapestItem)} or use Split Extra in the Menu tab.
              </p>
            </div>
          ) : (
            combos.map((combo) => (
              <div
                key={combo.id}
                className="rounded-3xl border border-orange-100 bg-white p-4 shadow-card"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-100 text-xl">
                      {combo.emoji}
                    </span>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">{combo.title}</h3>
                      <p className="text-xs text-slate-500">{combo.subtitle}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-extrabold text-brand-600">
                      {formatINR(combo.total)}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-700">
                      {combo.leftover > 0 ? `${formatINR(combo.leftover)} left` : 'Exact fit!'}
                    </p>
                  </div>
                </div>

                <ul className="mt-3 space-y-1.5 rounded-2xl bg-slate-50 p-3">
                  {combo.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        <VegBadge isVeg={item.isVeg} />
                        {item.name}
                      </span>
                      <span className="font-semibold text-slate-600">{formatINR(item.price)}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handlePickCombo(combo)}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-brand-500 py-3 text-xs font-extrabold text-white transition hover:bg-brand-600 active:scale-[0.98]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Pick this combo ({formatINR(combo.total)})
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab: Full Filtered Menu (Screen 3) */}
      {activeTab === 'menu' && (
        <div className="space-y-3">
          {/* Category chips */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  categoryFilter === cat
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-orange-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu list */}
          <div className="space-y-2.5">
            {filteredMenu.map((item) => {
              const qty = qtyById[item.id] || 0;
              const projectedSubtotal = rawSubtotal + item.price;
              const wouldExceed = projectedSubtotal > perHeadLimit;
              const disabled = !allowSplitExtra && wouldExceed;
              const overflowAmount = Math.max(0, projectedSubtotal - perHeadLimit);

              // Extra with GST if added under Split Extra
              const projectedSplit = calculateFriendSplit(projectedSubtotal, perHeadLimit);
              const incrementalExtra = Math.max(0, projectedSplit.youPayExtra - split.youPayExtra);

              return (
                <div
                  key={item.id}
                  className={`rounded-3xl border p-4 transition ${
                    disabled
                      ? 'border-slate-200 bg-slate-50/80 opacity-65'
                      : qty > 0
                      ? 'border-brand-300 bg-orange-50/30 shadow-card'
                      : 'border-orange-100 bg-white shadow-card'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <VegBadge isVeg={item.isVeg} />
                        {item.bestseller && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-amber-800">
                            Bestseller
                          </span>
                        )}
                      </div>
                      <h4 className="mt-1 text-sm font-bold text-slate-900">{item.name}</h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                        {item.description}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900">
                          {formatINR(item.price)}
                        </span>
                        {disabled && (
                          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            Crosses limit by {formatINR(overflowAmount)}
                          </span>
                        )}
                        {allowSplitExtra && wouldExceed && (
                          <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                            +{formatINR(incrementalExtra)} extra (incl. GST)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity / Add button */}
                    <div className="shrink-0">
                      {qty > 0 ? (
                        <div className="flex items-center gap-2 rounded-xl border border-brand-500 bg-white px-1.5 py-1 shadow-sm">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-brand-600 hover:bg-orange-50"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-4 text-center text-xs font-extrabold text-slate-900">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddItem(item)}
                            disabled={disabled}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-white hover:bg-brand-600 disabled:bg-slate-300"
                            aria-label={`Add another ${item.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddItem(item)}
                          disabled={disabled}
                          className={`min-w-[78px] rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                            disabled
                              ? 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
                              : allowSplitExtra && wouldExceed
                              ? 'border border-brand-500 bg-orange-50 text-brand-700 hover:bg-orange-100'
                              : 'border border-brand-500 bg-white text-brand-600 shadow-sm hover:bg-brand-500 hover:text-white active:scale-95'
                          }`}
                        >
                          {allowSplitExtra && wouldExceed ? 'SPLIT +' : 'ADD'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating Bottom Summary Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-orange-100 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-slate-500">
              {currentItems.reduce((s, i) => s + (i.qty || 1), 0)} items ·{' '}
              {split.hasExtra ? (
                <span className="font-bold text-brand-600">
                  You pay {formatINR(split.youPayExtra)}
                </span>
              ) : (
                <span className="font-bold text-emerald-700">100% covered</span>
              )}
            </p>
            <p className="truncate text-base font-extrabold text-slate-900">
              {formatINR(rawSubtotal)}
              {split.hasExtra && (
                <span className="ml-1.5 text-xs font-semibold text-slate-400">
                  (Host: {formatINR(split.hostCoveredFood)})
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToHost}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-brand-500 px-5 py-3 text-sm font-extrabold text-white shadow-pop transition hover:bg-brand-600 active:scale-[0.98]"
          >
            <span>Done · Host View</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <SplitExtraModal
        open={showPayModal}
        friendName={activeFriend.name}
        split={split}
        onClose={() => setShowPayModal(false)}
        onConfirmPay={(app) => {
          onPayExtra(activeFriend.id, app);
          setShowPayModal(false);
        }}
      />
    </div>
  );
}
