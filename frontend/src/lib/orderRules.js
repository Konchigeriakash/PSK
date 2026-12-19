/** @typedef {'PLACED' | 'CONFIRMED' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'} OrderStatus */
/** @typedef {{ deliveryAddress: string, phone: string, paymentMode: string }} CheckoutDetails */
/** @typedef {{ fingerprint: string, key: string }} CheckoutAttempt */

/** @type {Record<OrderStatus, readonly OrderStatus[]>} */
const NEXT_STATUSES = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

/** @param {OrderStatus} status */
export function allowedOrderStatuses(status) {
  return [status, ...(NEXT_STATUSES[status] || [])];
}

/**
 * @param {CheckoutAttempt | null} previous
 * @param {CheckoutDetails} details
 * @param {() => string} makeKey
 * @returns {CheckoutAttempt}
 */
export function checkoutAttemptFor(previous, details, makeKey) {
  const fingerprint = JSON.stringify(details);
  return previous?.fingerprint === fingerprint ? previous : { fingerprint, key: makeKey() };
}
