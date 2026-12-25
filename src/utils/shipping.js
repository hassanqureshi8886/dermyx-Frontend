// Free shipping threshold removed — flat fee applies to all orders.
export const FREE_SHIPPING_THRESHOLD = Infinity;

export const shippingFeeFor = (subtotal, deliveryFee) =>
    subtotal === 0 ? 0 : deliveryFee;
