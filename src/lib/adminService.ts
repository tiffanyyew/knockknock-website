import { db } from '../firebaseApp';
import {
  collection,
  doc,
  deleteDoc,
  getDoc,
  getDocs,
  setDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import type { OrderItem, AccessoryOrderItem } from '../store/useStore';

export interface GlobalOrder {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  seriesId: string;
  date: string;
  status: 'to-unbox' | 'unboxed' | 'cancelled';
  shippingStatus?: 'processing' | 'shipped' | 'delivered';
  characterId?: string;
  price: number;
}

export interface GlobalAccessoryOrder {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  accessoryId: string;
  kind: 'phone-case' | 'keychain';
  variantId: string;
  variantLabel: string;
  productTitle: string;
  productImage: string;
  quantity: number;
  price: number;
  date: string;
  shippingStatus: 'processing' | 'shipped' | 'delivered';
}

export async function checkIsAdmin(uid: string, _email: string): Promise<boolean> {
  // Retry up to 3 times — Firestore connection may not be ready on cold start.
  // Each attempt uses a parallel read for speed; only retry on network errors,
  // not on a clean "not found" result.
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise(r => setTimeout(r, attempt * 800));
    try {
      const [adminSnap, userSnap] = await Promise.all([
        getDoc(doc(db, 'admins', uid)),
        getDoc(doc(db, 'users', uid)),
      ]);
      if (adminSnap.exists()) return true;
      if (userSnap.exists() && userSnap.data()?.isAdmin === true) return true;
      return false; // reads succeeded — this user is simply not admin
    } catch {
      // Network/Firestore not ready yet — retry after delay
    }
  }
  return false;
}

export async function saveGlobalOrders(
  orders: OrderItem[],
  user: { uid: string; name: string; email: string },
  priceMap: Record<string, number>
): Promise<boolean> {
  try {
    await Promise.all(
      orders.map((order) =>
        setDoc(doc(db, 'orders', order.id), {
          id: order.id,
          userId: user.uid,
          userName: user.name,
          userEmail: user.email,
          seriesId: order.seriesId,
          date: order.date,
          status: order.status,
          shippingStatus: order.shippingStatus ?? 'processing',
          price: priceMap[order.seriesId] ?? 0,
        })
      )
    );
    return true;
  } catch {
    return false;
  }
}

export async function updateOrderShippingStatus(
  orderId: string,
  userId: string,
  shippingStatus: 'processing' | 'shipped' | 'delivered'
): Promise<boolean> {
  try {
    await setDoc(doc(db, 'orders', orderId), { shippingStatus }, { merge: true });

    // Sync into the user's own document so their Profile tab reflects the change
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      const updatedOrders = ((data.orders as OrderItem[]) ?? []).map((o) =>
        o.id === orderId ? { ...o, shippingStatus } : o
      );
      await setDoc(userRef, { orders: updatedOrders }, { merge: true });
    }
    return true;
  } catch {
    return false;
  }
}

export async function syncUnboxToGlobal(
  orderId: string,
  characterId: string
): Promise<void> {
  try {
    await setDoc(
      doc(db, 'orders', orderId),
      { status: 'unboxed', characterId },
      { merge: true }
    );
  } catch {
    // Non-blocking
  }
}

export async function getAllOrders(): Promise<GlobalOrder[]> {
  if (import.meta.env.DEV && (window as any).__adminMock?.orders) {
    return (window as any).__adminMock.orders;
  }
  const snap = await getDocs(
    query(collection(db, 'orders'), orderBy('date', 'desc'))
  );
  return snap.docs.map((d) => d.data() as GlobalOrder);
}

export async function deleteGlobalOrder(orderId: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, 'orders', orderId));
    return true;
  } catch {
    return false;
  }
}

// Marks a user's own order as cancelled (uses update permission, no admin required)
export async function cancelGlobalOrder(orderId: string): Promise<boolean> {
  try {
    await setDoc(doc(db, 'orders', orderId), { status: 'cancelled' }, { merge: true });
    return true;
  } catch {
    return false;
  }
}

export async function saveGlobalAccessoryOrders(
  accessoryOrders: AccessoryOrderItem[],
  user: { uid: string; name: string; email: string }
): Promise<boolean> {
  try {
    await Promise.all(
      accessoryOrders.map((order) =>
        setDoc(doc(db, 'accessoryOrders', order.id), {
          id: order.id,
          userId: user.uid,
          userName: user.name,
          userEmail: user.email,
          accessoryId: order.accessoryId,
          kind: order.kind,
          variantId: order.variantId,
          variantLabel: order.variantLabel,
          productTitle: order.productTitle,
          productImage: order.productImage,
          quantity: order.quantity,
          price: order.price,
          date: order.date,
          shippingStatus: order.shippingStatus ?? 'processing',
        })
      )
    );
    return true;
  } catch {
    return false;
  }
}

export async function getAllAccessoryOrders(): Promise<GlobalAccessoryOrder[]> {
  if (import.meta.env.DEV && (window as any).__adminMock?.accessoryOrders) {
    return (window as any).__adminMock.accessoryOrders;
  }
  const snap = await getDocs(
    query(collection(db, 'accessoryOrders'), orderBy('date', 'desc'))
  );
  return snap.docs.map((d) => d.data() as GlobalAccessoryOrder);
}

export async function updateAccessoryOrderShippingStatus(
  orderId: string,
  userId: string,
  shippingStatus: 'processing' | 'shipped' | 'delivered'
): Promise<boolean> {
  try {
    await setDoc(doc(db, 'accessoryOrders', orderId), { shippingStatus }, { merge: true });

    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      const updatedOrders = ((data.accessoryOrders as AccessoryOrderItem[]) ?? []).map((o) =>
        o.id === orderId ? { ...o, shippingStatus } : o
      );
      await setDoc(userRef, { accessoryOrders: updatedOrders }, { merge: true });
    }
    return true;
  } catch {
    return false;
  }
}

if (import.meta.env.DEV) (window as any).__adminMock = null;
