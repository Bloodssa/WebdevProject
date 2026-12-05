export const PROMOTION_TYPES = {
  FLASH_SALE: "flash_sale",
  REGULAR: "regular",
  CLEARANCE: "clearance",
};

export const PROMOTION_LABELS = {
  [PROMOTION_TYPES.FLASH_SALE]: "Flash deal",
  [PROMOTION_TYPES.REGULAR]: "Special offer",
  [PROMOTION_TYPES.CLEARANCE]: "Clearance",
};

// Promotions ending within 48 hours are flagged as "Ending soon".
export const ENDING_SOON_WINDOW_MS = 48 * 60 * 60 * 1000;

const toMs = (iso) => (iso ? Date.parse(iso) : NaN);

export function isPromotionActive(product, now = new Date()) {
  const promo = product?.promotion;
  if (!promo || promo.enabled !== true) return false;

  const nowMs = now instanceof Date ? now.getTime() : Number(now);
  const startMs = toMs(promo.startsAt);
  const endMs = toMs(promo.endsAt);

  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return false;
  return nowMs >= startMs && nowMs <= endMs;
}

export function isPromotionEndingSoon(promotion, now = new Date(), windowMs = ENDING_SOON_WINDOW_MS) {
  if (!promotion?.endsAt) return false;
  const nowMs = now instanceof Date ? now.getTime() : Number(now);
  const endMs = toMs(promotion.endsAt);
  if (!Number.isFinite(endMs)) return false;

  const remaining = endMs - nowMs;
  return remaining > 0 && remaining <= windowMs;
}

export function formatExpirationLabel(endsAt, now = new Date()) {
  const endMs = toMs(endsAt);
  if (!Number.isFinite(endMs)) return "";

  const nowMs = now instanceof Date ? now.getTime() : Number(now);
  const remaining = endMs - nowMs;
  if (remaining <= 0) return "Expired";

  const hours = Math.floor(remaining / (1000 * 60 * 60));
  if (hours < 24) {
    const mins = Math.max(1, Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60)));
    return hours > 0 ? `Ends in ${hours}h ${mins}m` : `Ends in ${mins}m`;
  }

  const formattedDate = new Date(endMs).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  return `Ends ${formattedDate}`;
}

export function getTimeRemaining(endsAt, now = new Date()) {
  const endMs = toMs(endsAt);
  const nowMs = now instanceof Date ? now.getTime() : Number(now);
  const diff = Number.isFinite(endMs) ? Math.max(0, endMs - nowMs) : 0;

  return {
    totalMs: diff,
    expired: diff <= 0,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

/**
 * Centralized pricing and promotion resolver for any product.
 * Components must consume this instead of duplicating discount math.
 */
export function getProductPricing(product, now = new Date()) {
  const basePrice = Number(product?.price) || 0;
  const promo = product?.promotion;
  const active = isPromotionActive(product, now);

  const promoPrice = active && Number.isFinite(promo?.promoPrice) ? Number(promo.promoPrice) : basePrice;
  const hasDiscount = active && promoPrice < basePrice && basePrice > 0;
  const discountPercent = hasDiscount
    ? Math.round(((basePrice - promoPrice) / basePrice) * 100)
    : 0;
  const savings = hasDiscount ? basePrice - promoPrice : 0;
  const endingSoon = hasDiscount && isPromotionEndingSoon(promo, now);

  return {
    currentPrice: hasDiscount ? promoPrice : basePrice,
    originalPrice: hasDiscount ? basePrice : null,
    discountPercent,
    savings,
    hasDiscount,
    isActive: hasDiscount,
    type: hasDiscount ? promo.type : null,
    typeLabel: hasDiscount ? PROMOTION_LABELS[promo.type] || "Deal" : "",
    isFlashSale: hasDiscount && promo.type === PROMOTION_TYPES.FLASH_SALE,
    isClearance: hasDiscount && promo.type === PROMOTION_TYPES.CLEARANCE,
    isRegular: hasDiscount && promo.type === PROMOTION_TYPES.REGULAR,
    isEndingSoon: endingSoon,
    endsAt: hasDiscount ? promo.endsAt : null,
    expirationLabel: hasDiscount ? formatExpirationLabel(promo.endsAt, now) : "",
  };
}

export function getActivePromotionProducts(products, now = new Date()) {
  return products.filter((p) => getProductPricing(p, now).hasDiscount);
}

export function categorizePromotions(products, now = new Date()) {
  const active = getActivePromotionProducts(products, now);
  return {
    allActiveDeals: active,
    flashDeals: active.filter((p) => getProductPricing(p, now).isFlashSale),
    regularDeals: active.filter((p) => getProductPricing(p, now).isRegular),
    clearanceDeals: active.filter((p) => getProductPricing(p, now).isClearance),
  };
}

/**
 * Featured deal sort:
 * 1. Highest discount percentage first
 * 2. Soonest campaign expiration second
 * 3. Higher rating as tie-breaker
 */
export function sortFeaturedDeals(products, now = new Date()) {
  return [...getActivePromotionProducts(products, now)].sort((a, b) => {
    const pricingA = getProductPricing(a, now);
    const pricingB = getProductPricing(b, now);

    if (pricingB.discountPercent !== pricingA.discountPercent) {
      return pricingB.discountPercent - pricingA.discountPercent;
    }

    const endA = toMs(pricingA.endsAt);
    const endB = toMs(pricingB.endsAt);
    if (endA !== endB) {
      return endA - endB;
    }

    return b.rating - a.rating;
  });
}
