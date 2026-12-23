/** Series that were renamed. Carts, orders and wishlists saved earlier still hold the old ids. */
const RENAMED: Record<string, string> = {
  's1-starry-wish': 's1-embroidered-dream',
  's2-rainforest': 's2-soul-of-nusantara',
};

export const currentSeriesId = (id: string) => RENAMED[id] ?? id;

type Saved = {
  cart?: { seriesId: string; quantity: number; isWholeBox?: boolean }[];
  orders?: { seriesId: string }[];
  wishlist?: string[];
};

/** Saved data with every old series id replaced, so nothing disappears after a rename. */
export function withCurrentIds<T extends Saved>(saved: T): T {
  const next = { ...saved };
  if (saved.cart) {
    const cart: NonNullable<Saved['cart']> = [];
    for (const item of saved.cart) {
      const seriesId = currentSeriesId(item.seriesId);
      const same = cart.find((other) => other.seriesId === seriesId);
      if (same) {
        same.quantity += item.quantity;
        same.isWholeBox = same.isWholeBox || item.isWholeBox;
      } else cart.push({ ...item, seriesId });
    }
    next.cart = cart as T['cart'];
  }
  if (saved.orders) next.orders = saved.orders.map((order) => ({ ...order, seriesId: currentSeriesId(order.seriesId) })) as T['orders'];
  if (saved.wishlist) next.wishlist = [...new Set(saved.wishlist.map(currentSeriesId))] as T['wishlist'];
  return next;
}
