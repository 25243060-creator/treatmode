import React, { useState } from 'react';
import { Star, MapPin, CheckCircle2, CalendarClock, Sparkles, X } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function DineOutScreen({
  venues,
  budget,
  headcount,
  selectedBooking,
  onBookTable,
  onGoToConfirm,
}) {
  const [modalVenue, setModalVenue] = useState(null);
  const [slot, setSlot] = useState('');
  const [guests, setGuests] = useState(headcount);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const openBooking = (venue) => {
    setModalVenue(venue);
    setSlot(venue.slots?.[2] || venue.slots?.[0] || '7:30 PM');
    setGuests(headcount);
    setNote('');
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!modalVenue) return;
    setSubmitting(true);
    try {
      await onBookTable({
        venue: modalVenue,
        slot,
        guests,
        note,
      });
      setModalVenue(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pb-8">
      <div className="rounded-3xl bg-gradient-to-br from-brand-500 to-orange-600 p-5 text-white shadow-pop">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
          <Sparkles className="h-3 w-3" /> Dine Out Mode
        </span>
        <h2 className="mt-2 text-2xl font-extrabold">3 Spots for Your Squad</h2>
        <p className="mt-1 text-sm text-orange-50">
          Estimated for <strong>{headcount} people</strong> inside your{' '}
          <strong>{formatINR(budget)}</strong> budget (₹0 delivery fees).
        </p>
      </div>

      {selectedBooking && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs">
          <div className="flex items-center gap-2 text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Reserved at <strong>{selectedBooking.restaurantName}</strong> · {selectedBooking.slot}
            </span>
          </div>
          <button
            type="button"
            onClick={onGoToConfirm}
            className="font-extrabold text-emerald-700 underline"
          >
            View
          </button>
        </div>
      )}

      <div className="space-y-3">
        {venues.map((venue) => {
          const isBooked = selectedBooking?.restaurantId === venue.id;
          return (
            <div
              key={venue.id}
              className={`rounded-3xl border bg-white p-4 shadow-card transition ${
                isBooked ? 'border-emerald-400 ring-2 ring-emerald-100' : 'border-orange-100'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                  {venue.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">{venue.name}</h3>
                      <p className="text-xs text-slate-500">{venue.cuisine}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                      <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
                      {venue.rating}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-brand-500" />
                      {venue.area} ({venue.distance})
                    </span>
                    {venue.vegOnly && (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-700">
                        Pure Veg
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">
                    Est. {formatINR(venue.avgPerPerson)}/head + 5% GST
                  </span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {formatINR(venue.estimatedTotal)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-brand-600">🎁 {venue.perk}</span>
                  {venue.fitsBudget ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Saves {formatINR(venue.surplusOrShortfall)}
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      {formatINR(Math.abs(venue.surplusOrShortfall))} over est.
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-2 text-[11px] text-slate-500">{venue.vibe}</p>

              <button
                type="button"
                onClick={() => openBooking(venue)}
                className={`mt-3 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold transition active:scale-[0.98] ${
                  isBooked
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-brand-500 text-white shadow-pop hover:bg-brand-600'
                }`}
              >
                <CalendarClock className="h-4 w-4" />
                {isBooked ? 'Update Table Booking' : 'Book Table (Mock)'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Booking Modal */}
      {modalVenue && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
          <form
            onSubmit={handleConfirmBooking}
            className="w-full max-w-md animate-pop-in rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Book {modalVenue.name}</h3>
                <p className="text-xs text-slate-500">Mock reservation — no real table is held.</p>
              </div>
              <button
                type="button"
                onClick={() => setModalVenue(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <span className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                  Pick Time Slot
                </span>
                <div className="flex flex-wrap gap-2">
                  {modalVenue.slots.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSlot(s)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        slot === s
                          ? 'border-brand-500 bg-brand-500 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                  Guests
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={guests}
                  onChange={(e) => setGuests(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                  Special Note (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Corner booth for birthday cake"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 w-full rounded-2xl bg-brand-500 py-3.5 text-sm font-extrabold text-white shadow-pop transition hover:bg-brand-600 disabled:opacity-60"
            >
              {submitting ? 'Confirming table...' : `Confirm Table for ${guests} · ${slot}`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
