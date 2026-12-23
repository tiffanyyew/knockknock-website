import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { useProducts } from '../hooks/useProducts';
import { useAccessories } from '../context/AccessoriesContext';
import { Heart, X } from 'lucide-react';

export default function Wishlist() {
  const products = useProducts();
  const { wishlist, removeFromWishlist, characterWishlist, toggleCharacterWishlist, accessoryWishlist, toggleAccessoryWishlist, showToast } = useStore();
  const { phoneCases, keychains, loaded: accessoriesLoaded } = useAccessories();

  // Detect and clean up wishlist entries whose products no longer exist
  const cleanedRef = useRef(false);
  useEffect(() => {
    if (!products.length || cleanedRef.current) return;
    cleanedRef.current = true;

    const missingSeriesIds = wishlist.filter(id => !products.some(p => p.id === id));
    const missingCharIds = characterWishlist.filter(
      charId => !products.some(s => s.characters.some(c => c.id === charId))
    );

    if (missingSeriesIds.length > 0 || missingCharIds.length > 0) {
      missingSeriesIds.forEach(removeFromWishlist);
      missingCharIds.forEach(toggleCharacterWishlist);
      showToast('Some wishlist items are no longer available and have been removed.', 'info');
    }
  }, [products]); // eslint-disable-line react-hooks/exhaustive-deps

  // Same for accessories, once the shop's current list has arrived
  useEffect(() => {
    if (!accessoriesLoaded) return;
    const missing = accessoryWishlist.filter(id => ![...phoneCases, ...keychains].some(item => item.id === id));
    if (missing.length === 0) return;
    missing.forEach(toggleAccessoryWishlist);
    showToast('Some wishlist items are no longer available and have been removed.', 'info');
  }, [accessoriesLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const wishlistItems = wishlist
    .map(id => products.find(p => p.id === id))
    .filter(item => item !== undefined);

  const charWishlistItems = characterWishlist
    .map(charId => {
      for (const series of products) {
        const char = series.characters.find(c => c.id === charId);
        if (char) return { character: char, series };
      }
      return null;
    })
    .filter(item => item !== null);

  const accessoryItems = [
    ...phoneCases.map((item) => ({ ...item, kind: 'phone-case', kindLabel: 'Phone case' })),
    ...keychains.map((item) => ({ ...item, kind: 'keychain', kindLabel: 'Keychain' })),
  ].filter((item) => accessoryWishlist.includes(item.id));

  const isEmpty = wishlistItems.length === 0 && charWishlistItems.length === 0 && accessoryItems.length === 0;

  if (isEmpty) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-6 flex flex-col items-center justify-center text-center">
        <div className="bg-gray-50 p-12 rounded-3xl max-w-lg w-full">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="w-10 h-10 text-gray-500" />
          </div>
          <h2 className="text-3xl font-display font-bold text-gray-900 mb-4">Your wishlist is empty</h2>
          <p className="text-gray-600 mb-8">
            Save your favorite blind boxes and characters here.
          </p>
          <Link
            to="/product"
            className="bg-black text-white px-8 py-4 rounded-full font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all inline-block"
          >
            Discover Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 max-w-5xl mx-auto">
      <div className="text-center mb-16">
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-display font-black text-black uppercase tracking-tight">
          MY WISHLIST
        </h1>
      </div>

      {/* Character Wishlist */}
      {charWishlistItems.length > 0 && (
        <div className="mb-16">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">
              Characters
            </h2>
            <span className="text-sm font-semibold text-black">
              {charWishlistItems.length} {charWishlistItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="border-t border-gray-200">
            {charWishlistItems.map(({ character, series }) => (
              <div key={character.id} className="flex flex-col sm:flex-row py-8 border-b border-gray-200 gap-6 relative group">
                <Link to={`/product/${series.id}`} className="shrink-0">
                  <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden">
                    <img
                      src={character.image}
                      alt={character.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </Link>

                <div className="flex-1 flex flex-col justify-center">
                  <Link to={`/product/${series.id}`}>
                    <h3 className="text-lg font-bold text-black hover:underline">
                      {character.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-gray-400 mt-1">{series.name.replace(/^MOMO\s*[–—-]\s*/i, '')}</p>
                  <div className="flex items-center gap-3 mt-3">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${
                      character.rarity === 'Secret' ? 'bg-yellow-50 text-yellow-600'
                      : character.rarity === 'Rare' ? 'bg-purple-50 text-purple-500'
                      : 'bg-gray-100 text-gray-400'
                    }`}>
                      {character.rarity}
                    </span>
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: character.color }} />
                  </div>
                  <p className="text-sm text-gray-500 mt-3 line-clamp-2 leading-relaxed">{character.story}</p>
                </div>

                <button
                  onClick={() => { toggleCharacterWishlist(character.id); showToast(`${character.name} removed from wishlist`, 'info'); }}
                  className="absolute top-8 right-0 w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Series Wishlist */}
      {wishlistItems.length > 0 && (
        <div className={accessoryItems.length > 0 ? 'mb-16' : undefined}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">
              Series
            </h2>
            <span className="text-sm font-semibold text-black">
              {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="border-t border-gray-200">
            {wishlistItems.map((item) => (
              <div key={item!.id} className="flex flex-col sm:flex-row py-8 border-b border-gray-200 gap-8 relative group">
                <Link to={`/product/${item!.id}`} className="shrink-0">
                  <div className="w-48 h-48 bg-[#f5f5f5] flex items-center justify-center p-4">
                    <img
                      src={item!.image}
                      alt={item!.name}
                      className="max-w-full max-h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </Link>

                <div className="flex-1 flex flex-col justify-start pt-2">
                  <Link to={`/product/${item!.id}`}>
                    <h3 className="text-lg font-bold text-black hover:underline">
                      {item!.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-gray-500 mt-1">1 Set</p>
                  <div className="text-xl font-medium text-gray-900 mt-4">
                    RM{item!.price.toFixed(2)}
                  </div>
                </div>

                <button
                  onClick={() => { removeFromWishlist(item!.id); showToast(`${item!.name} removed from wishlist`, 'info'); }}
                  className="absolute top-8 right-0 w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Accessory Wishlist */}
      {accessoryItems.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">
              Accessories
            </h2>
            <span className="text-sm font-semibold text-black">
              {accessoryItems.length} {accessoryItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="border-t border-gray-200">
            {accessoryItems.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row py-8 border-b border-gray-200 gap-8 relative group">
                <Link to={`/category/${item.kind}/${item.id}`} className="shrink-0">
                  <div className="w-48 h-48 bg-[#f5f5f5] flex items-center justify-center p-4">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="max-w-full max-h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                </Link>

                <div className="flex-1 flex flex-col justify-start pt-2 pr-14">
                  <Link to={`/category/${item.kind}/${item.id}`}>
                    <h3 className="text-lg font-bold text-black hover:underline">
                      {item.title}
                    </h3>
                  </Link>
                  <p className="text-sm text-gray-500 mt-1">{item.kindLabel}</p>
                  <div className="text-xl font-medium text-gray-900 mt-4">
                    RM{item.price.toFixed(2)}
                  </div>
                </div>

                <button
                  onClick={() => { toggleAccessoryWishlist(item.id); showToast(`${item.title} removed from wishlist`, 'info'); }}
                  aria-label={`Remove ${item.title} from wishlist`}
                  className="absolute top-8 right-0 w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
