import React from 'react';

/**
 * Standard Indian FSSAI-style veg (green dot) / non-veg (red triangle/dot) square indicator.
 */
export default function VegBadge({ isVeg = true, size = 'sm' }) {
  const outer = size === 'sm' ? 'h-3.5 w-3.5 rounded-[3px]' : 'h-4 w-4 rounded-[3px]';
  const inner = size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2';
  const border = isVeg ? 'border-emerald-600' : 'border-red-600';
  const dot = isVeg ? 'bg-emerald-600' : 'bg-red-600';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border-[1.5px] bg-white ${outer} ${border}`}
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span className={`rounded-full ${inner} ${dot}`} />
    </span>
  );
}
