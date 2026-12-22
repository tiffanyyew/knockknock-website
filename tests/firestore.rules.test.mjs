// Runs against the Firestore emulator: npm run test:rules
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, setLogLevel } from 'firebase/firestore';

let env;
const EMAIL = 'buyer@example.com';
const buyer = () => env.authenticatedContext('buyer', { email: EMAIL }).firestore();
const stranger = () => env.authenticatedContext('stranger', { email: 'x@example.com' }).firestore();
const admin = () => env.authenticatedContext('boss', { email: 'boss@example.com' }).firestore();
const visitor = () => env.unauthenticatedContext().firestore();

const order = (changes = {}) => ({
  id: 'order-1',
  userId: 'buyer',
  userName: 'Buyer',
  userEmail: EMAIL,
  seriesId: 'series-a',
  date: '2026-01-01T00:00:00.000Z',
  status: 'to-unbox',
  shippingStatus: 'processing',
  price: 35,
  ...changes,
});
const accessoryOrder = (changes = {}) => ({
  id: 'acc-1',
  userId: 'buyer',
  userName: 'Buyer',
  userEmail: EMAIL,
  accessoryId: 'kc-1',
  kind: 'keychain',
  variantId: '',
  variantLabel: '',
  productTitle: 'Key charm',
  productImage: '/keychain-1.webp',
  quantity: 1,
  price: 12,
  date: '2026-01-01T00:00:00.000Z',
  shippingStatus: 'processing',
  ...changes,
});
const seed = (path, data) =>
  env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), path), data));

before(async () => {
  setLogLevel('silent');
  env = await initializeTestEnvironment({
    projectId: 'demo-knockknock',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await seed('admins/boss', { role: 'admin' });
  await seed('seriesConfig/series-a', { price: 35 });
  await seed('accessories/kc-1', { id: 'kc-1', price: 12 });
});

test('a buyer can place an order at the saved price', async () => {
  await assertSucceeds(setDoc(doc(buyer(), 'orders/order-1'), order()));
  await assertSucceeds(setDoc(doc(buyer(), 'accessoryOrders/acc-1'), accessoryOrder()));
});

test('an item without a saved price can still be ordered', async () => {
  await assertSucceeds(setDoc(doc(buyer(), 'orders/order-1'), order({ seriesId: 'new-series' })));
  await seed('seriesConfig/featured-only', { featured: true });
  await assertSucceeds(setDoc(doc(buyer(), 'orders/order-1b'), order({ id: 'order-1b', seriesId: 'featured-only' })));
});

test('a buyer cannot choose their own price', async () => {
  for (const price of [0, -5, 0.01, 34.99, '35']) {
    await assertFails(setDoc(doc(buyer(), 'orders/order-1'), order({ price })));
  }
  await assertFails(setDoc(doc(buyer(), 'accessoryOrders/acc-1'), accessoryOrder({ price: 1 })));
});

test('a buyer cannot create an order that is already shipped, opened or has extra fields', async () => {
  await assertFails(setDoc(doc(buyer(), 'orders/order-1'), order({ shippingStatus: 'delivered' })));
  await assertFails(setDoc(doc(buyer(), 'orders/order-1'), order({ status: 'unboxed' })));
  await assertFails(setDoc(doc(buyer(), 'orders/order-1'), order({ discount: 100 })));
  await assertFails(setDoc(doc(buyer(), 'accessoryOrders/acc-1'), accessoryOrder({ quantity: 0 })));
});

test('nobody can order in another account’s name', async () => {
  await assertFails(setDoc(doc(stranger(), 'orders/order-1'), order()));
  await assertFails(setDoc(doc(buyer(), 'orders/order-1'), order({ userEmail: 'boss@example.com' })));
  await assertFails(setDoc(doc(visitor(), 'orders/order-1'), order()));
});

test('a buyer can open a box once', async () => {
  await seed('orders/order-1', order());
  const ref = doc(buyer(), 'orders/order-1');
  await assertSucceeds(setDoc(ref, { status: 'unboxed', characterId: 'c1' }, { merge: true }));
  await assertFails(setDoc(ref, { status: 'unboxed', characterId: 'secret' }, { merge: true }));
  await assertFails(setDoc(ref, { status: 'cancelled' }, { merge: true }));
});

test('a buyer can cancel only before the order ships', async () => {
  await seed('orders/order-1', order());
  await assertSucceeds(setDoc(doc(buyer(), 'orders/order-1'), { status: 'cancelled' }, { merge: true }));
  await seed('orders/order-2', order({ id: 'order-2', shippingStatus: 'shipped' }));
  await assertFails(setDoc(doc(buyer(), 'orders/order-2'), { status: 'cancelled' }, { merge: true }));
});

test('a buyer cannot change price or shipping, or touch other people’s orders', async () => {
  await seed('orders/order-1', order());
  await seed('accessoryOrders/acc-1', accessoryOrder());
  await assertFails(setDoc(doc(buyer(), 'orders/order-1'), { price: 1 }, { merge: true }));
  await assertFails(setDoc(doc(buyer(), 'orders/order-1'), { shippingStatus: 'delivered' }, { merge: true }));
  await assertFails(setDoc(doc(buyer(), 'accessoryOrders/acc-1'), { price: 1 }, { merge: true }));
  await assertFails(setDoc(doc(stranger(), 'orders/order-1'), { status: 'cancelled' }, { merge: true }));
  await assertFails(getDoc(doc(stranger(), 'orders/order-1')));
  await assertFails(getDocs(collection(buyer(), 'orders')));
  await assertFails(deleteDoc(doc(buyer(), 'orders/order-1')));
});

test('a user can save their own profile but not make themselves an admin', async () => {
  await assertSucceeds(setDoc(doc(buyer(), 'users/buyer'), { orders: [] }, { merge: true }));
  await assertFails(setDoc(doc(buyer(), 'users/buyer'), { isAdmin: true }, { merge: true }));
  await assertFails(setDoc(doc(buyer(), 'admins/buyer'), { role: 'admin' }));
  await assertFails(getDoc(doc(stranger(), 'users/buyer')));
});

test('an admin can manage orders and prices, and shoppers cannot', async () => {
  await seed('orders/order-1', order());
  await seed('accessoryOrders/acc-1', accessoryOrder());
  await assertSucceeds(getDocs(collection(admin(), 'orders')));
  await assertSucceeds(setDoc(doc(admin(), 'orders/order-1'), { shippingStatus: 'shipped' }, { merge: true }));
  await assertSucceeds(setDoc(doc(admin(), 'accessoryOrders/acc-1'), { shippingStatus: 'shipped' }, { merge: true }));
  await assertSucceeds(setDoc(doc(admin(), 'seriesConfig/series-a'), { price: 40 }, { merge: true }));
  await assertFails(setDoc(doc(buyer(), 'seriesConfig/series-a'), { price: 1 }, { merge: true }));
  await assertSucceeds(getDoc(doc(visitor(), 'seriesConfig/series-a')));
});
