import assert from 'node:assert/strict';

const origin = new URL(process.env.PSK_SMOKE_API ?? 'http://127.0.0.1:8081');
if (!['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname)) {
  throw new Error('The smoke test only runs against a disposable loopback API.');
}
const api = new URL('/api/', origin);
const testPassword = 'local-fixture-password';
const fixtureIds = [];

async function request(path, { method = 'GET', token, data, status = 200 } = {}) {
  const response = await fetch(new URL(path, api), {
    method,
    headers: {
      ...(data !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  assert.equal(response.status, status, `${method} ${path}`);
  const body = await response.text();
  return body ? JSON.parse(body) : null;
}

async function login(email, password) {
  const result = await request('auth/login', { method: 'POST', data: { email, password } });
  assert.ok(result.token);
  return result.token;
}

async function customer(suffix) {
  const email = `ci-${Date.now()}-${suffix}@example.test`;
  await request('auth/signup', {
    method: 'POST',
    data: { name: 'Local CI fixture', email, password: testPassword, role: 'CUSTOMER' },
  });
  return login(email, testPassword);
}

const health = await request('health');
assert.equal(health.status, 'ok');
assert.equal(health.demoMode, true);

const admin = await login('admin@oilshop.com', 'adminpassword');
const orderData = {
  deliveryAddress: 'Local smoke test only',
  phone: '0000000000',
  paymentMode: 'COD',
};

try {
  const catalog = await request('products');
  assert.ok(catalog.content.length > 0);

  await request('auth/signup', {
    method: 'POST',
    data: {
      name: 'Rejected fixture',
      email: `admin-probe-${Date.now()}@example.test`,
      password: testPassword,
      role: 'ADMIN',
    },
    status: 400,
  });

  const product = await request('admin/products', {
    method: 'POST',
    token: admin,
    data: {
      name: 'Local smoke test product',
      description: 'Disposable test fixture',
      pricePerUnit: 10,
      unit: '1L',
      stockQuantity: 1,
      imageUrl: 'https://example.test/oil.webp',
      category: 'OTHER',
      isActive: true,
    },
  });
  fixtureIds.push(product.id);

  const [first, second] = await Promise.all([customer('first'), customer('second')]);
  await request('admin/dashboard/summary', { token: first, status: 403 });
  for (const token of [first, second]) {
    const cart = await request('cart', {
      token, method: 'POST', data: { productId: product.id, quantity: 1 },
    });
    assert.equal(cart.items[0].quantity, 1);
  }

  await request('orders', {
    token: first, method: 'POST', data: { ...orderData, paymentMode: 'RAZORPAY' }, status: 400,
  });
  assert.equal((await request('cart', { token: first })).items.length, 1);

  const checkout = await Promise.all([first, second].map(token =>
    fetch(new URL('orders', api), {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    }),
  ));
  assert.deepEqual(checkout.map(response => response.status).sort(), [200, 400]);
  const winner = checkout[0].ok ? first : second;
  const loser = checkout[0].ok ? second : first;
  const orders = await request('orders/my', { token: winner });
  assert.equal(orders.length, 1);
  assert.equal(orders[0].paymentMode, 'COD');
  assert.equal((await request('orders/my', { token: loser })).length, 0);
  assert.equal((await request(`products/${product.id}`)).stockQuantity, 0);
  assert.equal((await request('cart', { token: winner })).items.length, 0);
  assert.equal((await request('cart', { token: loser })).items.length, 1);
  await request('admin/orders', { token: admin });
  console.log('Local catalog, signup, permissions, cart, COD checkout, and concurrent inventory checks passed.');
} finally {
  for (const id of fixtureIds) {
    await request(`admin/products/${id}`, { method: 'DELETE', token: admin });
    await request(`products/${id}`, { status: 404 });
  }
}
