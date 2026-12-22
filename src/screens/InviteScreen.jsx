import React, { useState } from 'react';
import {
  Copy,
  Check,
  UserPlus,
  Users,
  MapPin,
  Share2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { formatINR, getOccasionMeta, MOODS } from '../utils/format';

export default function InviteScreen({
  config,
  breakdown,
  shareCode,
  selectedRestaurant,
  participants,
  onJoinAsFriend,
  onGoToHost,
  onGoToDineOut,
  onCopy,
}) {
  const [friendName, setFriendName] = useState('');
  const [friendMood, setFriendMood] = useState('spicy');
  const [copied, setCopied] = useState(false);

  const occasionLabel =
    config.occasion === 'Custom'
      ? config.customOccasion?.trim() || 'Special Treat'
      : config.occasion;
  const occasionMeta = getOccasionMeta(occasionLabel);
  const mockLink = `https://treatmode.app/join/${shareCode}`;

  const whatsappPreview = `Hey gang! ${config.hostName || 'I'} is giving a ${occasionMeta.emoji} ${occasionLabel} treat (${
    config.mode === 'dineout' ? 'Dine Out' : selectedRestaurant?.name || 'Delivery'
  })! Pick your food under ${formatINR(breakdown.perHeadLimit)}/head so our bill never blows up: ${mockLink}`;

  const handleCopyLink = () => {
    onCopy(mockLink, 'Invite link copied!');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const cleaned = friendName.trim() || `Friend ${participants.length + 1}`;
    onJoinAsFriend(cleaned, friendMood);
    setFriendName('');
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Treat invite card */}
      <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-card">
        <div className="bg-gradient-to-br from-brand-500 to-orange-600 p-5 text-white">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                <Sparkles className="h-3 w-3" /> Treat Ready!
              </span>
              <h2 className="mt-2 text-2xl font-extrabold">
                {occasionMeta.emoji} {occasionLabel} Treat
              </h2>
              <p className="mt-0.5 text-sm text-orange-50">
                Hosted by <strong>{config.hostName || 'Your Host'}</strong>
              </p>
            </div>
            <div className="rounded-2xl bg-white/20 px-3 py-2 text-right backdrop-blur-sm">
              <p className="text-[10px] font-bold uppercase tracking-wider text-orange-100">
                Per-head
              </p>
              <p className="text-xl font-extrabold">{formatINR(breakdown.perHeadLimit)}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-white/15 px-3 py-1">
              {config.mode === 'dineout' ? 'Dine Out' : selectedRestaurant?.name || 'Delivery'}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1">
              {config.preference === 'veg'
                ? 'Pure Veg'
                : config.preference === 'nonveg'
                ? 'Non-Veg'
                : 'Veg & Non-Veg'}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1">
              {breakdown.headcount} people
            </span>
          </div>
        </div>

        {/* Mock Share Link */}
        <div className="space-y-3 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Mock Share Link
          </p>
          <div className="flex items-center gap-2 rounded-2xl border border-orange-200 bg-orange-50/50 p-2 pl-3.5">
            <span className="min-w-0 flex-1 truncate font-mono text-xs font-semibold text-slate-700">
              {mockLink}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-600 active:scale-95"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          {/* WhatsApp message preview */}
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                Group chat message preview
              </span>
              <button
                type="button"
                onClick={() => onCopy(whatsappPreview, 'WhatsApp message copied!')}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
              >
                <Share2 className="h-3 w-3" /> Copy text
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-700">{whatsappPreview}</p>
          </div>
        </div>
      </div>

      {/* Join as friend card */}
      <form
        onSubmit={handleJoinSubmit}
        className="space-y-3 rounded-3xl border border-orange-100 bg-white p-4 shadow-card"
      >
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-brand-600">
            <UserPlus className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Try the Friend Experience</h3>
            <p className="text-xs text-slate-500">
              {config.mode === 'dineout'
                ? 'Join the guest list for the Treat Card & Dine Out vote.'
                : 'Jump right into the filtered menu with your per-head limit.'}
            </p>
          </div>
        </div>

        <input
          type="text"
          value={friendName}
          onChange={(e) => setFriendName(e.target.value)}
          placeholder="Enter friend's name (e.g., Priya)"
          maxLength={24}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
        />

        {/* Bonus feature: Quick Craving Mood Vote */}
        <div>
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">
            What&apos;s your craving vibe? (Optional)
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setFriendMood(m.id)}
                className={`flex flex-col items-center rounded-xl border py-2 text-[11px] font-semibold transition ${
                  friendMood === m.id
                    ? 'border-brand-500 bg-orange-50 text-brand-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-orange-200'
                }`}
              >
                <span className="text-base">{m.emoji}</span>
                <span className="mt-0.5 leading-tight">{m.label.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-pop transition hover:bg-brand-600 active:scale-[0.99]"
        >
          <UserPlus className="h-4 w-4" />
          <span>Join as friend</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {/* Secondary host navigation */}
      {config.mode === 'dineout' ? (
        <button
          type="button"
          onClick={onGoToDineOut}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white px-4 py-3.5 text-sm font-bold text-brand-600 transition hover:bg-orange-50"
        >
          <MapPin className="h-4 w-4" />
          <span>Explore 3 Dine Out Restaurants</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onGoToHost}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white px-4 py-3.5 text-sm font-bold text-brand-600 transition hover:bg-orange-50"
        >
          <Users className="h-4 w-4" />
          <span>Open Host Dashboard ({participants.length} joined)</span>
        </button>
      )}
    </div>
  );
}
