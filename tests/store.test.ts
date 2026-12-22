import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { useStore } from '../src/store/useStore';
import { shuffle } from '../src/lib/random';

const store = () => useStore.getState();
const accessory = (accessoryId: string, variantId = '') => ({
  accessoryId,
  kind: 'keychain' as const,
  variantId,
  quantity: 1,
});
const accessoryOrder = (accessoryId: string, variantId = '') => ({
  ...accessory(accessoryId, variantId),
  variantLabel: '',
  productTitle: accessoryId,
  productImage: '',
  price: 12,
});

beforeEach(() => store().logout());

test('checkout orders only the selected series and keeps the rest in the cart', () => {
  store().addToCart('series-a', 2);
  store().addToCart('series-b', 1);

  store().placeOrder({ 'series-a': 35, 'series-b': 35 }, {}, [], ['series-a']);

  assert.deepEqual(store().orders.map((o) => o.seriesId), ['series-a', 'series-a']);
  assert.deepEqual(store().cart.map((i) => i.seriesId), ['series-b']);
});

test('checkout keeps accessories that were not selected', () => {
  store().addAccessoryToCart(accessory('kc-1'));
  store().addAccessoryToCart(accessory('kc-2'));

  store().placeOrder({}, {}, [accessoryOrder('kc-1')], []);

  assert.deepEqual(store().accessoryOrders.map((o) => o.accessoryId), ['kc-1']);
  assert.deepEqual(store().accessoryCart.map((i) => i.accessoryId), ['kc-2']);
});

test('without a selection the whole cart is ordered', () => {
  store().addToCart('series-a', 1);
  store().addToCart('series-b', 1);

  store().placeOrder({ 'series-a': 35, 'series-b': 40 });

  assert.deepEqual(store().orders.map((o) => o.price), [35, 40]);
  assert.equal(store().cart.length, 0);
});

test('every order gets its own id', () => {
  store().addToCart('series-a', 50);
  store().placeOrder({ 'series-a': 35 });
  assert.equal(new Set(store().orders.map((o) => o.id)).size, 50);
});

test('shuffle keeps every item and leaves the original alone', () => {
  const original = [1, 2, 3, 4];
  assert.deepEqual(shuffle(original).sort(), original);
  assert.deepEqual(original, [1, 2, 3, 4]);
});
