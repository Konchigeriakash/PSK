import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowedOrderStatuses, checkoutAttemptFor } from './orderRules.js';

test('admin status options follow the fulfillment workflow', () => {
  assert.deepEqual(allowedOrderStatuses('PLACED'), ['PLACED', 'CONFIRMED', 'CANCELLED']);
  assert.deepEqual(allowedOrderStatuses('PACKED'), ['PACKED', 'SHIPPED', 'CANCELLED']);
  assert.deepEqual(allowedOrderStatuses('SHIPPED'), ['SHIPPED', 'DELIVERED']);
  assert.deepEqual(allowedOrderStatuses('CANCELLED'), ['CANCELLED']);
});

test('unchanged checkout details keep the same key, changed details create another', () => {
  let count = 0;
  const makeKey = () => String(++count);
  const details = { deliveryAddress: 'Address', phone: '1234567890', paymentMode: 'COD' };
  const first = checkoutAttemptFor(null, details, makeKey);
  assert.equal(checkoutAttemptFor(first, { ...details }, makeKey), first);
  const second = checkoutAttemptFor(first, { ...details, phone: '1234567891' }, makeKey);
  assert.notEqual(first.key, second.key);
  assert.equal(count, 2);
});
