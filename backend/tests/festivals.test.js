import assert from 'node:assert/strict';
import test from 'node:test';
import router from '../src/routes/setting.route.js';
import { adminOnly, protectRoute } from '../src/middleware/auth.middleware.js';
import { defaultFestivals, storefrontEffect } from '../src/utils/festivals.js';

test('reading and changing the festival configuration require a verified admin', () => {
  for (const method of ['get', 'put']) {
    const routes = router.stack.filter(({ route }) =>
      route?.path === '/festivals' && route.methods[method]);
    assert.equal(routes.length, 1);
    const handlers = routes[0].route.stack.map(layer => layer.handle);
    assert.equal(handlers[0], protectRoute);
    assert.equal(handlers[1], adminOnly);
  }
});

test('customer, CA and shipping roles cannot manage festivals', () => {
  for (const role of ['user', 'ca', 'shipping', 'admin']) {
    let result;
    const res = { status(code) { result = code; return this; }, json() {} };
    adminOnly({ user: { role } }, res, () => { result = 'allowed'; });
    assert.equal(result, role === 'admin' ? 'allowed' : 403);
  }
});

test('public response contains only the current effect, never admin settings', () => {
  const config = { ...defaultFestivals, overrides: {
    diwali: { start: '2027-10-28', end: '2027-10-30' },
  }};
  assert.deepEqual(storefrontEffect(config, '2027-10-28'), { festival: 'diwali', intensity: 'light' });
  assert.deepEqual(storefrontEffect(config, '2027-11-06'), { festival: null });
  assert.deepEqual(storefrontEffect({ ...config, mode: 'off' }, '2027-10-28'), { festival: null });
});
