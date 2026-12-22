import React from 'react';
import { Download, Copy, Sparkles, MapPin, Calendar } from 'lucide-react';
import { formatINR, getInitials, getOccasionMeta } from '../utils/format';
import { downloadTreatCardPNG } from '../utils/treatCardCanvas';

const AVATAR_COLORS = [
  'bg-orange-100 text-orange-700',
  'bg-amber-100 text-amber-800',
  'bg-emerald-100 text-emerald-700',
  'bg-sky-100 text-sky-700',
  'bg-rose-100 text-rose-700',
  'bg-violet-100 text-violet-700',
];

export default function TreatCard({
  hostName,
  occasion,
  venueName,
  mode,
  friends = [],
  savedAmount = 0,
  orderId = '',
  topMood = null,
  onCopyCaption,
  onDownloaded,
}) {
  const occasionMeta = getOccasionMeta(occasion);
  const dateLabel = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleDownload = () => {
    const ok = downloadTreatCardPNG({
      hostName,
      occasion,
      occasionEmoji: occasionMeta.emoji,
      venueName,
      mode,
      friends,
      savedAmount,
      orderId,
      moodLabel: topMood ? `${topMood.emoji} ${topMood.label}` : '',
    });
    if (ok && onDownloaded) onDownloaded();
  };

  return (
    <div className="space-y-3">
      {/* Celebratory gradient frame */}
      <div className="treat-card-pattern overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-500 via-brand-600 to-orange-700 p-4 shadow-pop">
        <div className="rounded-[22px] bg-white px-5 py-6 text-center shadow-inner">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-600">
            <Sparkles className="h-3 w-3" />
            TreatMode Certified
          </div>

          <div className="mt-3 text-5xl" role="img" aria-label={occasionMeta.label}>
            {occasionMeta.emoji}
          </div>

          <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            {occasionMeta.label} Treat!
          </h3>
          <p className="text-xs font-medium text-slate-500">{occasionMeta.tagline}</p>

          <div className="mt-4 rounded-2xl bg-orange-50/80 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Hosted by
            </p>
            <p className="mt-0.5 text-xl font-extrabold text-brand-600">
              {hostName || 'Your Host'}
            </p>
          </div>

          {/* Friends who joined */}
          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Friends who joined ({friends.length})
            </p>
            {friends.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                {friends.map((name, idx) => (
                  <span
                    key={`${name}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-100 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
                  >
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-extrabold ${
                        AVATAR_COLORS[idx % AVATAR_COLORS.length]
                      }`}
                    >
                      {getInitials(name)}
                    </span>
                    {name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">Squad roll-call pending</p>
            )}
          </div>

          {/* Savings pill */}
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-700">
            Saved {formatINR(savedAmount)} under budget 🎉
          </div>

          {/* Footer info */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-brand-500" />
              {venueName || 'Campus Spot'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-brand-500" />
              {dateLabel}
            </span>
            {topMood && (
              <span>
                Vibe: {topMood.emoji} {topMood.label}
              </span>
            )}
          </div>
          {orderId && (
            <p className="mt-1 text-[10px] font-semibold tracking-wider text-slate-400">
              REF: {orderId}
            </p>
          )}
        </div>
      </div>

      {/* Share actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-3 py-3 text-xs font-bold text-white transition hover:bg-slate-800 active:scale-[0.98]"
        >
          <Download className="h-4 w-4" />
          Download PNG
        </button>
        <button
          type="button"
          onClick={onCopyCaption}
          className="flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white px-3 py-3 text-xs font-bold text-brand-600 transition hover:bg-orange-50 active:scale-[0.98]"
        >
          <Copy className="h-4 w-4" />
          Copy Caption
        </button>
      </div>
    </div>
  );
}
