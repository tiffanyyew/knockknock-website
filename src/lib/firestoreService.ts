import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebaseApp';
import type { OrderItem, SavedAddress, AccessoryCartItem, AccessoryOrderItem } from '../store/useStore';

export interface FirestoreUserData {
  profile: {
    name: string;
    email: string;
    phone: string;
    gender: string;
    address: string;
    country: string;
  };
  orders: OrderItem[];
  accessoryOrders: AccessoryOrderItem[];
  collection: string[];
  wishlist: string[];
  characterWishlist: string[];
  /** Missing for people whose data was saved before accessories could be wishlisted. */
  accessoryWishlist?: string[];
  savedAddresses: SavedAddress[];
  cart: { seriesId: string; quantity: number; isWholeBox?: boolean }[];
  accessoryCart: AccessoryCartItem[];
}

/** `ok: false` means the data could not be read, which is different from a new user (`data: null`). */
export type LoadResult = { ok: true; data: FirestoreUserData | null } | { ok: false };

export async function loadUserData(uid: string): Promise<LoadResult> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return { ok: true, data: snap.exists() ? (snap.data() as FirestoreUserData) : null };
  } catch {
    return { ok: false };
  }
}

export async function saveUserData(uid: string, data: FirestoreUserData): Promise<boolean> {
  try {
    await setDoc(doc(db, 'users', uid), data, { merge: true });
    return true;
  } catch {
    return false;
  }
}
