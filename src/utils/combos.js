/**
 * Rule-based combo generator (zero API keys, zero network calls).
 * Always guarantees every suggested combo fits inside the friend's per-head limit.
 */

export function generateCombos(menuItems = [], perHeadLimit = 0) {
  if (!menuItems.length || perHeadLimit <= 0) {
    return [];
  }

  const affordable = menuItems.filter((item) => item.price <= perHeadLimit);
  if (!affordable.length) {
    return [];
  }

  const byPriceAsc = (a, b) => a.price - b.price;
  const byPriceDesc = (a, b) => b.price - a.price;

  const mains = affordable.filter((i) => i.category === 'Mains');
  const sides = affordable.filter((i) => i.category === 'Sides');
  const drinks = affordable.filter((i) => i.category === 'Drinks');
  const desserts = affordable.filter((i) => i.category === 'Desserts');

  const combos = [];
  const usedSignatures = new Set();

  const addCombo = (id, title, subtitle, emoji, items) => {
    if (!items || items.length === 0) return;
    const total = items.reduce((sum, item) => sum + item.price, 0);
    if (total > perHeadLimit) return;
    const sig = items
      .map((i) => i.id)
      .sort()
      .join('|');
    if (usedSignatures.has(sig)) return;
    usedSignatures.add(sig);

    combos.push({
      id,
      title,
      subtitle,
      emoji,
      items,
      total,
      leftover: perHeadLimit - total,
    });
  };

  // Helper: find best pairing for a base item without crossing limit
  const pickBestAddon = (basePrice, candidates, preferBestseller = false) => {
    const fitting = candidates.filter((c) => basePrice + c.price <= perHeadLimit);
    if (!fitting.length) return null;
    if (preferBestseller) {
      const best = fitting.filter((c) => c.bestseller).sort(byPriceDesc);
      if (best.length) return best[0];
    }
    return [...fitting].sort(byPriceDesc)[0];
  };

  // 1. Classic Meal: Bestseller/cheapest Main + Drink (or Side)
  const mainCandidates = [...mains].sort((a, b) => {
    if (a.bestseller !== b.bestseller) return a.bestseller ? -1 : 1;
    return a.price - b.price;
  });
  for (const main of mainCandidates) {
    const drink = pickBestAddon(main.price, drinks, true);
    if (drink) {
      addCombo('classic', 'Classic Combo', 'Main + chilled drink', '🥤', [main, drink]);
      break;
    }
    const side = pickBestAddon(main.price, sides, false);
    if (side) {
      addCombo('classic', 'Classic Combo', 'Main + crunchy side', '🍟', [main, side]);
      break;
    }
  }

  // 2. Max Value / Full Belly: highest total under limit using Main + Side/Drink
  const pairs = [];
  const allBases = mains.length ? mains : affordable;
  const allExtras = [...sides, ...drinks, ...desserts];
  for (const b of allBases) {
    for (const e of allExtras) {
      if (b.id === e.id) continue;
      if (b.price + e.price <= perHeadLimit) {
        pairs.push([b, e]);
      }
    }
  }
  pairs.sort((a, b) => {
    const totalA = a[0].price + a[1].price;
    const totalB = b[0].price + b[1].price;
    return totalB - totalA;
  });
  for (const pair of pairs) {
    const sig = pair
      .map((i) => i.id)
      .sort()
      .join('|');
    if (!usedSignatures.has(sig)) {
      // Bonus: try adding a 3rd cheap item if room remains!
      const pairTotal = pair[0].price + pair[1].price;
      const third = allExtras
        .filter((x) => x.id !== pair[0].id && x.id !== pair[1].id && pairTotal + x.price <= perHeadLimit)
        .sort(byPriceAsc)[0];
      const finalItems = third ? [...pair, third] : pair;
      addCombo(
        'value',
        'Max Value Feast',
        third ? '3 items packed under budget' : 'Closest fill to your limit',
        '🔥',
        finalItems
      );
      break;
    }
  }

  // 3. Sweet Treat / Craving Combo: Main or Side + Dessert
  const treatBases = [...mains, ...sides].sort((a, b) => a.price - b.price);
  for (const base of treatBases) {
    const dessert = pickBestAddon(base.price, desserts, true);
    if (dessert) {
      addCombo('sweet', 'Sweet Ending', 'Bite + dessert treat', '🍰', [base, dessert]);
      break;
    }
  }

  // Fallback fill to always try returning up to 3 useful combos even on tight budgets
  const fallbackPool = [
    ...affordable.filter((i) => i.bestseller).sort(byPriceDesc),
    ...affordable.sort(byPriceAsc),
  ];

  const fallbackMeta = [
    ['solo-pick', 'Solo Hit', 'Top bestseller in budget', '⭐'],
    ['light-bite', 'Quick Bite', 'Easy light pick', '✨'],
    ['saver-pick', 'Pocket Saver', 'Leaves extra room', '💸'],
  ];

  let metaIdx = 0;
  for (const item of fallbackPool) {
    if (combos.length >= 3) break;
    const [id, title, subtitle, emoji] = fallbackMeta[metaIdx] || ['pick', 'Budget Pick', 'Fits your limit', '🍽️'];
    const before = combos.length;
    addCombo(`${id}-${item.id}`, title, subtitle, emoji, [item]);
    if (combos.length > before) metaIdx += 1;
  }

  return combos.slice(0, 3);
}
