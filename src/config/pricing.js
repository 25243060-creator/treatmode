/**
 * Single source of truth for all assumed fees, taxes, and budget-guard math.
 * Every screen reads from this file so the Host Total can NEVER exceed the budget.
 */

export const PRICING_CONFIG = {
  currency: '₹',
  gstRate: 0.05, // 5% GST on food subtotal (standard Indian restaurant GST)
  gstLabel: '5% GST',
  delivery: {
    deliveryFee: 39, // Flat delivery partner fee (₹)
    platformFee: 6,  // Flat platform handling fee (₹)
    packagingFee: 15, // Flat restaurant packaging fee (₹)
  },
  dineout: {
    deliveryFee: 0,
    platformFee: 0,
    packagingFee: 0,
  },
};

export function getFeeConfig(mode = 'delivery') {
  const fees = mode === 'dineout' ? PRICING_CONFIG.dineout : PRICING_CONFIG.delivery;
  const totalFixedFees = fees.deliveryFee + fees.platformFee + fees.packagingFee;
  return {
    ...fees,
    totalFixedFees,
    gstRate: PRICING_CONFIG.gstRate,
    gstLabel: PRICING_CONFIG.gstLabel,
  };
}

/**
 * Computes conservative integer GST (rounded up) so taxes never push the bill over budget.
 */
export function calcGst(amount) {
  const safe = Math.max(0, Number(amount) || 0);
  if (safe === 0) return 0;
  return Math.ceil(safe * PRICING_CONFIG.gstRate);
}

/**
 * Computes exact per-head food limit and tax/fee reserves for a given budget and headcount.
 * Invariant guaranteed:
 *   (perHeadLimit * headcount) + calcGst(perHeadLimit * headcount) + totalFixedFees <= budget
 */
export function calculateBudgetBreakdown(budget, headcount, mode = 'delivery') {
  const safeBudget = Math.max(0, Math.floor(Number(budget) || 0));
  const safeHeadcount = Math.max(1, Math.floor(Number(headcount) || 1));
  const feeCfg = getFeeConfig(mode);
  const { totalFixedFees, gstRate } = feeCfg;

  if (safeBudget <= totalFixedFees) {
    return {
      budget: safeBudget,
      headcount: safeHeadcount,
      mode,
      ...feeCfg,
      maxFoodBudget: 0,
      allocatedFoodMax: 0,
      perHeadLimit: 0,
      reservedGst: 0,
      roundingBuffer: safeBudget,
      canCoverFees: false,
      minimumRecommendedBudget: totalFixedFees + Math.ceil(100 * (1 + gstRate)) * safeHeadcount,
    };
  }

  const availableForFoodAndTax = safeBudget - totalFixedFees;
  let maxFoodBudget = Math.floor(availableForFoodAndTax / (1 + gstRate));

  // Guard against Math.ceil rounding up by 1 rupee on odd amounts.
  while (
    maxFoodBudget > 0 &&
    maxFoodBudget + calcGst(maxFoodBudget) + totalFixedFees > safeBudget
  ) {
    maxFoodBudget -= 1;
  }

  const perHeadLimit = Math.floor(maxFoodBudget / safeHeadcount);
  const allocatedFoodMax = perHeadLimit * safeHeadcount;
  const reservedGst = calcGst(allocatedFoodMax);
  const roundingBuffer = Math.max(
    0,
    safeBudget - (totalFixedFees + allocatedFoodMax + reservedGst)
  );

  return {
    budget: safeBudget,
    headcount: safeHeadcount,
    mode,
    ...feeCfg,
    maxFoodBudget,
    allocatedFoodMax,
    perHeadLimit,
    reservedGst,
    roundingBuffer,
    canCoverFees: true,
    minimumRecommendedBudget: totalFixedFees + Math.ceil(100 * (1 + gstRate)) * safeHeadcount,
  };
}

/**
 * Splits a single friend's cart subtotal between Host Limit and Split Extra (with GST on extra).
 */
export function calculateFriendSplit(itemsSubtotal, perHeadLimit) {
  const subtotal = Math.max(0, Math.round(Number(itemsSubtotal) || 0));
  const safeLimit = Math.max(0, Math.floor(Number(perHeadLimit) || 0));

  const hostCoveredFood = Math.min(subtotal, safeLimit);
  const extraFood = Math.max(0, subtotal - safeLimit);
  const extraGst = extraFood > 0 ? calcGst(extraFood) : 0;
  const youPayExtra = extraFood + extraGst;

  return {
    subtotal,
    hostCoveredFood,
    remainingLimit: Math.max(0, safeLimit - hostCoveredFood),
    extraFood,
    extraGst,
    youPayExtra,
    hasExtra: extraFood > 0,
  };
}

/**
 * Computes maximum extra food value the host can still add (e.g. Surprise Add-on)
 * without violating hostTotal <= budget.
 */
export function calculateRemainingFoodRoom(currentHostFoodSubtotal, budget, mode = 'delivery') {
  const { maxFoodBudget } = calculateBudgetBreakdown(budget, 1, mode);
  return Math.max(0, maxFoodBudget - Math.max(0, Math.round(currentHostFoodSubtotal)));
}

/**
 * Full itemised bill for Host Dashboard and Confirm screen.
 * Separates Host's guaranteed-under-budget bill from Friends' Split Extra payments.
 */
export function calculateHostBill({
  participants = [],
  hostBonusItems = [],
  budget = 0,
  headcount = 1,
  mode = 'delivery',
}) {
  const breakdown = calculateBudgetBreakdown(budget, headcount, mode);
  const { perHeadLimit, totalFixedFees, deliveryFee, platformFee, packagingFee } = breakdown;

  let hostItemsFood = 0;
  let totalRawItems = 0;
  let extraFoodTotal = 0;
  let extraGstTotal = 0;
  let extraPaidTotal = 0;
  let extraPendingTotal = 0;
  let pickedCount = 0;

  const participantLedger = participants.map((p) => {
    const items = p.items || [];
    const rawSubtotal = items.reduce((sum, item) => sum + item.price * (item.qty || 1), 0);
    const split = calculateFriendSplit(rawSubtotal, perHeadLimit);
    const hasPicked = items.length > 0;

    if (hasPicked) {
      pickedCount += 1;
    }

    hostItemsFood += split.hostCoveredFood;
    totalRawItems += rawSubtotal;
    extraFoodTotal += split.extraFood;
    extraGstTotal += split.extraGst;

    if (split.hasExtra) {
      if (p.extraPaid) {
        extraPaidTotal += split.youPayExtra;
      } else {
        extraPendingTotal += split.youPayExtra;
      }
    }

    return {
      ...p,
      hasPicked,
      ...split,
    };
  });

  const bonusFood = hostBonusItems.reduce((sum, item) => sum + item.price * (item.qty || 1), 0);
  const hostFoodSubtotal = hostItemsFood + bonusFood;
  const hasOrder = hostFoodSubtotal > 0;

  const appliedDeliveryFee = hasOrder ? deliveryFee : 0;
  const appliedPlatformFee = hasOrder ? platformFee : 0;
  const appliedPackagingFee = hasOrder ? packagingFee : 0;
  const appliedFixedFees = hasOrder ? totalFixedFees : 0;
  const hostGst = hasOrder ? calcGst(hostFoodSubtotal) : 0;
  const hostTotal = hostFoodSubtotal + hostGst + appliedFixedFees;

  const remainingFoodRoom = calculateRemainingFoodRoom(hostFoodSubtotal, budget, mode);
  const savedUnderBudget = Math.max(0, breakdown.budget - hostTotal);
  const unpickedSlots = Math.max(0, breakdown.headcount - pickedCount);
  const unpickedFoodShare = unpickedSlots * perHeadLimit;
  const budgetUsedPercent =
    breakdown.budget > 0 ? Math.min(100, Math.round((hostTotal / breakdown.budget) * 100)) : 0;

  return {
    breakdown,
    participantLedger,
    hostBonusItems,
    pickedCount,
    unpickedSlots,
    unpickedFoodShare,
    totalRawItems: totalRawItems + bonusFood,
    hostItemsFood,
    bonusFood,
    hostFoodSubtotal,
    appliedDeliveryFee,
    appliedPlatformFee,
    appliedPackagingFee,
    appliedFixedFees,
    hostGst,
    hostTotal,
    remainingFoodRoom,
    savedUnderBudget,
    budgetUsedPercent,
    hasOrder,
    withinBudget: hostTotal <= breakdown.budget,
    extras: {
      extraFoodTotal,
      extraGstTotal,
      extraGrandTotal: extraFoodTotal + extraGstTotal,
      extraPaidTotal,
      extraPendingTotal,
    },
  };
}
