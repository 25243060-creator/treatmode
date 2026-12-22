import React from 'react';
import { SlidersHorizontal, Link2, UtensilsCrossed, Users, CheckCircle2, MapPin } from 'lucide-react';

export default function StepBar({ screen, mode, onNavigate, pickedCount = 0, orderConfirmed = false }) {
  const steps =
    mode === 'dineout'
      ? [
          { id: 'setup', label: 'Setup', icon: SlidersHorizontal },
          { id: 'invite', label: 'Invite', icon: Link2 },
          { id: 'dineout', label: 'Venues', icon: MapPin },
          { id: 'confirm', label: 'Confirm', icon: CheckCircle2 },
        ]
      : [
          { id: 'setup', label: 'Setup', icon: SlidersHorizontal },
          { id: 'invite', label: 'Invite', icon: Link2 },
          { id: 'friend', label: 'Menu', icon: UtensilsCrossed },
          { id: 'host', label: 'Host', icon: Users, badge: pickedCount > 0 ? pickedCount : null },
          { id: 'confirm', label: 'Bill', icon: CheckCircle2 },
        ];

  return (
    <nav
      className="sticky top-[65px] z-20 border-b border-orange-100/80 bg-white/90 backdrop-blur"
      aria-label="TreatMode steps"
    >
      <div className="no-scrollbar mx-auto flex max-w-lg items-center gap-1 overflow-x-auto px-3 py-2">
        {steps.map((step) => {
          const Icon = step.icon;
          const active = screen === step.id || (screen === 'success' && step.id === 'confirm');
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onNavigate(step.id)}
              className={`relative flex flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-orange-50 hover:text-brand-600'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{step.label}</span>
              {step.badge != null && (
                <span
                  className={`ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                    active ? 'bg-white text-brand-600' : 'bg-brand-100 text-brand-700'
                  }`}
                >
                  {step.badge}
                </span>
              )}
              {orderConfirmed && step.id === 'confirm' && !active && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
