import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { randomId } from '../lib/random';
import { withCurrentIds } from '../lib/seriesIds';

export interface Character {
  id: string;
  name: string;
  seriesId: string;
  rarity: 'Common' | 'Rare' | 'Secret';
  story: string;
  image: string;
  silhouette: string;
  color: string;
}

export interface Series {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  characters: Character[];
  featured?: boolean;
  /** Circular gallery art strip (per series). Character portraits are appended in ProductDetail unless galleryAppendCharacters is false. */
  galleryStrip?: { image: string; text: string }[];
  /** When false, circular gallery uses only galleryStrip (no character portraits appended). Default true. */
  galleryAppendCharacters?: boolean;
  active?: boolean;
}

export interface User {
  uid: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  address: string;
  country: string;
}

export interface SavedAddress {
  id: string;
  label: string; // "Home", "Office", etc.
  recipientName: string;
  phone: string;
  addressLine: string;
  city: string;
  postcode: string;
  country: string;
  isDefault: boolean;
}

export interface OrderItem {
  id: string;
  seriesId: string;
  date: string;
  status: 'to-unbox' | 'unboxed';
  shippingStatus?: 'processing' | 'shipped' | 'delivered';
  characterId?: string;
  price?: number;
  preassignedCharacterId?: string; // set for whole-box orders; guarantees no duplicates within the box
}

export interface AccessoryCartItem {
  accessoryId: string;
  kind: 'phone-case' | 'keychain';
  variantId: string;
  quantity: number;
}

export interface AccessoryOrderItem {
  id: string;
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

interface StoreState {
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  seriesOverrides: Record<string, { price?: number; featured?: boolean; active?: boolean }>;
  cart: { seriesId: string; quantity: number; isWholeBox?: boolean }[];
  accessoryCart: AccessoryCartItem[];
  accessoryOrders: AccessoryOrderItem[];
  collection: string[]; // Character IDs
  wishlist: string[]; // Series IDs
  characterWishlist: string[]; // Character IDs
  accessoryWishlist: string[]; // Accessory IDs
  orders: OrderItem[]; // Purchased boxes
  savedAddresses: SavedAddress[];
  toasts: { id: string; message: string; type: 'success' | 'error' | 'info' }[];
  login: (user: User) => void;
  logout: () => void;
  setAdmin: (val: boolean) => void;
  setAuthReady: () => void;
  setSeriesOverrides: (overrides: Record<string, { price?: number; featured?: boolean }>) => void;
  setSeriesOverride: (seriesId: string, data: { price?: number; featured?: boolean; active?: boolean }) => void;
  updateProfile: (data: Partial<User>) => void;
  addToCart: (seriesId: string, quantity: number, isWholeBox?: boolean) => void;
  removeFromCart: (seriesId: string) => void;
  updateQuantity: (seriesId: string, quantity: number) => void;
  clearCart: () => void;
  addAccessoryToCart: (item: AccessoryCartItem) => void;
  removeFromAccessoryCart: (accessoryId: string, variantId: string) => void;
  updateAccessoryQuantity: (accessoryId: string, variantId: string, quantity: number) => void;
  clearAccessoryCart: () => void;
  placeOrder: (
    priceMap: Record<string, number>,
    preassigned?: Record<string, string[]>,
    accessoryItems?: Omit<AccessoryOrderItem, 'id' | 'date' | 'shippingStatus'>[],
    /** Series being bought. Everything else stays in the cart. Defaults to the whole cart. */
    seriesIds?: string[]
  ) => void;
  cancelOrder: (orderId: string) => void;
  unboxItem: (orderId: string, characterId: string) => void;
  unlockCharacter: (characterId: string) => void;
  addToWishlist: (seriesId: string) => void;
  removeFromWishlist: (seriesId: string) => void;
  toggleCharacterWishlist: (characterId: string) => void;
  toggleAccessoryWishlist: (accessoryId: string) => void;
  addSavedAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  updateSavedAddress: (id: string, data: Partial<SavedAddress>) => void;
  deleteSavedAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      user: null,
      isAdmin: false,
      authReady: false,
      seriesOverrides: {},
      cart: [],
      accessoryCart: [],
      accessoryOrders: [],
      collection: [],
      wishlist: [],
      characterWishlist: [],
      accessoryWishlist: [],
      orders: [],
      savedAddresses: [],
      toasts: [],
      login: (user) => set({ user }),
      logout: () =>
        set({
          user: null,
          isAdmin: false,
          cart: [],
          accessoryCart: [],
          accessoryOrders: [],
          orders: [],
          collection: [],
          wishlist: [],
          characterWishlist: [],
          accessoryWishlist: [],
          savedAddresses: [],
        }),
      setAdmin: (val) => set({ isAdmin: val }),
      setAuthReady: () => set({ authReady: true }),
      setSeriesOverrides: (overrides) => set({ seriesOverrides: overrides }),
      setSeriesOverride: (seriesId, data) =>
        set((state) => ({
          seriesOverrides: {
            ...state.seriesOverrides,
            [seriesId]: { ...state.seriesOverrides[seriesId], ...data },
          },
        })),
      updateProfile: (data) => 
        set((state) => ({ 
          user: state.user ? { ...state.user, ...data } : null 
        })),
      addToCart: (seriesId, quantity, isWholeBox) =>
        set((state) => {
          const existing = state.cart.find((item) => item.seriesId === seriesId);
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.seriesId === seriesId
                  ? { ...item, quantity: item.quantity + quantity, isWholeBox: isWholeBox ?? item.isWholeBox }
                  : item
              ),
            };
          }
          return { cart: [...state.cart, { seriesId, quantity, isWholeBox: isWholeBox ?? false }] };
        }),
      removeFromCart: (seriesId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.seriesId !== seriesId),
        })),
      updateQuantity: (seriesId, quantity) =>
        set((state) => ({
          cart: state.cart.map((item) =>
            item.seriesId === seriesId
              ? { ...item, quantity: Math.max(1, quantity) }
              : item
          ),
        })),
      clearCart: () => set({ cart: [] }),
      addAccessoryToCart: (item) =>
        set((state) => {
          const existing = state.accessoryCart.find(
            (i) => i.accessoryId === item.accessoryId && i.variantId === item.variantId
          );
          if (existing) {
            return {
              accessoryCart: state.accessoryCart.map((i) =>
                i.accessoryId === item.accessoryId && i.variantId === item.variantId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };
          }
          return { accessoryCart: [...state.accessoryCart, item] };
        }),
      removeFromAccessoryCart: (accessoryId, variantId) =>
        set((state) => ({
          accessoryCart: state.accessoryCart.filter(
            (i) => !(i.accessoryId === accessoryId && i.variantId === variantId)
          ),
        })),
      updateAccessoryQuantity: (accessoryId, variantId, quantity) =>
        set((state) => ({
          accessoryCart: state.accessoryCart.map((i) =>
            i.accessoryId === accessoryId && i.variantId === variantId
              ? { ...i, quantity: Math.max(1, quantity) }
              : i
          ),
        })),
      clearAccessoryCart: () => set({ accessoryCart: [] }),
      placeOrder: (priceMap, preassigned = {}, accessoryItems = [], seriesIds) =>
        set((state) => {
          const isOrdered = (seriesId: string) => !seriesIds || seriesIds.includes(seriesId);
          const orderedAccessories = new Set(
            accessoryItems.map((item) => `${item.accessoryId}-${item.variantId}`)
          );
          const newOrders = state.cart.filter((item) => isOrdered(item.seriesId)).flatMap((item) => {
            const chars = preassigned[item.seriesId] ?? [];
            return Array.from({ length: item.quantity }).map((_, idx) => ({
              id: randomId(),
              seriesId: item.seriesId,
              date: new Date().toISOString(),
              status: 'to-unbox' as const,
              shippingStatus: 'processing' as const,
              price: priceMap[item.seriesId] ?? 0,
              ...(chars[idx] ? { preassignedCharacterId: chars[idx] } : {}),
            }));
          });
          const newAccessoryOrders: AccessoryOrderItem[] = accessoryItems.map((item) => ({
            ...item,
            id: randomId(),
            date: new Date().toISOString(),
            shippingStatus: 'processing' as const,
          }));
          return {
            cart: state.cart.filter((item) => !isOrdered(item.seriesId)),
            accessoryCart: state.accessoryCart.filter(
              (item) => !orderedAccessories.has(`${item.accessoryId}-${item.variantId}`)
            ),
            accessoryOrders: [...state.accessoryOrders, ...newAccessoryOrders],
            orders: [...state.orders, ...newOrders],
          };
        }),
      cancelOrder: (orderId) =>
        set((state) => ({
          orders: state.orders.filter((o) => o.id !== orderId),
        })),
      unboxItem: (orderId, characterId) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId
              ? { ...order, status: 'unboxed', characterId }
              : order
          ),
          collection: state.collection.includes(characterId)
            ? state.collection
            : [...state.collection, characterId],
        })),
      unlockCharacter: (characterId) =>
        set((state) => ({
          collection: state.collection.includes(characterId)
            ? state.collection
            : [...state.collection, characterId],
        })),
      addToWishlist: (seriesId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(seriesId)
            ? state.wishlist
            : [...state.wishlist, seriesId],
        })),
      removeFromWishlist: (seriesId) =>
        set((state) => ({
          wishlist: state.wishlist.filter((id) => id !== seriesId),
        })),
      toggleCharacterWishlist: (characterId) =>
        set((state) => ({
          characterWishlist: state.characterWishlist.includes(characterId)
            ? state.characterWishlist.filter((id) => id !== characterId)
            : [...state.characterWishlist, characterId],
        })),
      toggleAccessoryWishlist: (accessoryId) =>
        set((state) => ({
          accessoryWishlist: state.accessoryWishlist.includes(accessoryId)
            ? state.accessoryWishlist.filter((id) => id !== accessoryId)
            : [...state.accessoryWishlist, accessoryId],
        })),
      addSavedAddress: (addr) =>
        set((state) => {
          const isFirst = state.savedAddresses.length === 0;
          const willBeDefault = isFirst || addr.isDefault;
          const newAddr: SavedAddress = {
            ...addr,
            id: randomId(),
            isDefault: willBeDefault,
          };
          const base = willBeDefault
            ? state.savedAddresses.map((a) => ({ ...a, isDefault: false }))
            : state.savedAddresses;
          return { savedAddresses: [...base, newAddr] };
        }),
      updateSavedAddress: (id, data) =>
        set((state) => {
          if (data.isDefault) {
            return {
              savedAddresses: state.savedAddresses.map((a) =>
                a.id === id ? { ...a, ...data } : { ...a, isDefault: false }
              ),
            };
          }
          return {
            savedAddresses: state.savedAddresses.map((a) =>
              a.id === id ? { ...a, ...data } : a
            ),
          };
        }),
      deleteSavedAddress: (id) =>
        set((state) => {
          const remaining = state.savedAddresses.filter((a) => a.id !== id);
          if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
            return { savedAddresses: remaining.map((a, i) => ({ ...a, isDefault: i === 0 })) };
          }
          return { savedAddresses: remaining };
        }),
      setDefaultAddress: (id) =>
        set((state) => ({
          savedAddresses: state.savedAddresses.map((a) => ({
            ...a,
            isDefault: a.id === id,
          })),
        })),
      showToast: (message, type = 'success') =>
        set((state) => {
          const id = randomId();
          return { toasts: [...state.toasts, { id, message, type }] };
        }),
      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),
    }),
    {
      name: 'momo-blind-box-storage',
      merge: (saved, state) => ({ ...state, ...withCurrentIds((saved ?? {}) as Partial<StoreState>) }),
      partialize: (state) => {
        const { toasts: _toasts, authReady: _authReady, seriesOverrides: _seriesOverrides, isAdmin: _isAdmin, ...rest } = state;
        return rest;
      },
    }
  )
);

// Screenshot helper — dev only, never reaches production build
if (import.meta.env?.DEV) (window as any).__store = useStore;
