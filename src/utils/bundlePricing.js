// No bundle discounts — all quantities pay the same unit price.
export const tierDiscount = (_qty) => 0;

export const bundleUnitPrice = (basePrice, _qty) =>
  +(basePrice * 1).toFixed(2);

export const bundleTotal = (basePrice, qty) =>
  +(basePrice * qty).toFixed(2);

export const getTiers = (basePrice) =>
  [1, 2, 3].map((qty) => ({
    qty,
    label: `Buy ${qty}`,
    discount: 0,
    badge: null,
    ribbon: qty === 2 ? 'Most Popular' : null,
    total: bundleTotal(basePrice, qty),
    unit: basePrice,
    original: null,
  }));

const isTierKey = (key) => typeof key === 'string' && key.startsWith('tier_');

// Carts written before this change stored the discounted unit price in the size
// key ("tier_864"). Fold those onto 'default' so one product is one line.
export const normalizeCart = (cartItems) => {
  const normalized = {};
  for (const [itemId, sizes] of Object.entries(cartItems || {})) {
    const merged = {};
    for (const [size, qty] of Object.entries(sizes || {})) {
      const key = isTierKey(size) || size === 'undefined' ? 'default' : size;
      merged[key] = +(merged[key] || 0) + Number(qty || 0);
    }
    normalized[itemId] = merged;
  }
  return normalized;
};

// Cart lines used to carry a synthetic "tier_<price>" size key; orders saved
// before the change still have it, so render a readable label for both shapes.
export const sizeLabel = (size, qty) => {
  if (typeof size === 'string' && size.startsWith('tier_')) return 'Bundle';
  return qty > 1 ? `Buy ${qty} Bundle` : 'Single';
};
