import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Heart, Minus, Plus } from 'lucide-react';
import Placeholder from '../components/Placeholder';
import HoverZoomImage from '../components/HoverZoomImage';
import { type AccessoryItem } from '../data/accessories';
import { useAccessories } from '../context/AccessoriesContext';
import { useStore } from '../store/useStore';
import AuthModal from '../components/AuthModal';

type Kind = 'phone-case' | 'keychain';

const listPaths: Record<Kind, string> = {
  'phone-case': '/category/phone-case',
  keychain: '/category/keychain',
};

const labels: Record<Kind, { page: string; back: string }> = {
  'phone-case': {
    page: 'Phone case',
    back: 'Phone cases',
  },
  keychain: {
    page: 'Keychain',
    back: 'Keychains',
  },
};

function galleryFor(product: AccessoryItem): string[] {
  if (product.gallery?.length) return product.gallery;
  if (product.image) return [product.image];
  return [];
}

export default function AccessoryDetail({ kind }: { kind: Kind }) {
  const { id } = useParams<{ id: string }>();
  const { phoneCases, keychains } = useAccessories();
  const list = kind === 'phone-case' ? phoneCases : keychains;
  const product = id ? list.find((p) => p.id === id) : undefined;

  const gallery = useMemo(() => (product ? galleryFor(product) : []), [product]);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSrc = gallery[activeIndex] ?? gallery[0];
  const variants = product?.variants;
  const [variantId, setVariantId] = useState('');
  const [qty, setQty] = useState(1);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { addAccessoryToCart, accessoryWishlist, toggleAccessoryWishlist, showToast, user } = useStore();
  const favorited = product ? accessoryWishlist.includes(product.id) : false;
  const navigate = useNavigate();

  const handleAddToCart = () => {
    if (variants && variants.length > 0 && !variantId) {
      showToast('Please select a variant first', 'error');
      return;
    }
    addAccessoryToCart({ accessoryId: product!.id, kind, variantId, quantity: qty });
    showToast(`${product!.title} added to cart`, 'success');
    navigate('/cart');
  };

  const handleBuyNow = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (variants && variants.length > 0 && !variantId) {
      showToast('Please select a variant first', 'error');
      return;
    }
    addAccessoryToCart({ accessoryId: product!.id, kind, variantId, quantity: qty });
    // Check out this item only; everything else stays in the cart
    navigate('/checkout', {
      state: { selectedIds: [], selectedAccessoryKeys: [`${product!.id}-${variantId}`] },
    });
  };

  useEffect(() => {
    if (!product) return;
    setActiveIndex(0);
    setQty(1);
    if (product.variants?.[0]) setVariantId(product.variants[0].id);
    else setVariantId('');
  }, [product?.id]);

  if (!product) {
    return <Navigate to={listPaths[kind]} replace />;
  }

  const { back } = labels[kind];
  const isPhoneCase = kind === 'phone-case';

  const crumbCls =
    'text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400 transition-colors hover:text-stone-700';

  return (
    <>
    <div className="min-h-screen pt-24 pb-14 md:pt-28 md:pb-20">
      <div className="layout-prose">
        <div className="mx-auto w-full max-w-[1100px]">
          <nav className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1" aria-label="Breadcrumb">
            <Link to="/category" className={crumbCls}>
              Categories
            </Link>
            <span className="text-[10px] text-stone-300" aria-hidden>
              /
            </span>
            <Link to={listPaths[kind]} className={crumbCls}>
              {back}
            </Link>
            <span className="text-[10px] text-stone-300" aria-hidden>
              /
            </span>
            <span className="line-clamp-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#2a7a7a] sm:line-clamp-none">
              {product.title}
            </span>
          </nav>

          <Link
            to={listPaths[kind]}
            className="mb-8 inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500 transition-colors hover:text-stone-900"
          >
            <ArrowLeft className="mr-2 h-3.5 w-3.5 shrink-0" />
            Back to {back}
          </Link>

          {activeSrc ? (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 lg:items-start">
                <div className="flex flex-row justify-center gap-2 overflow-x-auto pb-1 lg:col-span-1 lg:flex-col lg:items-center lg:justify-start lg:gap-2.5 lg:overflow-visible lg:pb-0 lg:pt-2">
                  {gallery.map((src, i) => (
                    <button
                      key={`${src}-${i}`}
                      type="button"
                      onClick={() => setActiveIndex(i)}
                      className={`shrink-0 rounded-md border bg-white p-px transition-colors ${
                        activeIndex === i
                          ? 'border-[#5ecfcf] ring-1 ring-[#85e0e0]/45'
                          : 'border-stone-200 hover:border-stone-400'
                      }`}
                      aria-label={`View image ${i + 1}`}
                    >
                      <img
                        src={src}
                        alt=""
                        className="aspect-square h-[52px] w-[52px] rounded-[5px] object-cover lg:h-12 lg:w-12"
                        draggable={false}
                      />
                    </button>
                  ))}
                </div>

                <div className="flex justify-center lg:col-span-6 lg:justify-center">
                  <div className="w-full max-w-[300px] lg:max-w-[340px]">
                    <HoverZoomImage src={activeSrc} alt={product.title} zoom={2.35} frame="portrait" />
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="flex items-start justify-between gap-4">
                    <h1 className="font-display text-[1.35rem] font-bold leading-snug tracking-tight text-stone-900 sm:text-2xl md:text-[1.6rem] md:leading-tight">
                      {product.title}
                    </h1>
                    <button
                      type="button"
                      onClick={() => {
                        toggleAccessoryWishlist(product.id);
                        showToast(favorited ? `${product.title} removed from wishlist` : `${product.title} added to wishlist!`, favorited ? 'info' : 'success');
                      }}
                      className="mt-0.5 shrink-0 rounded-full border border-stone-200 bg-white p-2.5 text-stone-400 transition-all hover:border-[#85e0e0]/60 hover:text-[#5ecfcf]"
                      aria-pressed={favorited}
                      aria-label={favorited ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <Heart
                        className={`h-4 w-4 ${favorited ? 'fill-[#5ecfcf] text-[#5ecfcf]' : ''}`}
                        strokeWidth={1.75}
                      />
                    </button>
                  </div>

                  <p className="mt-3 text-2xl font-bold text-stone-900">RM{product.price.toFixed(2)}</p>

                  <p className="mt-4 text-[15px] leading-[1.65] text-stone-600">{product.description}</p>

                  {variants && variants.length > 0 ? (
                    <div className="mt-8">
                      <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">
                        {isPhoneCase ? 'Size' : 'Option'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {variants.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setVariantId(v.id)}
                            className={`rounded-md border px-3.5 py-2.5 text-xs font-semibold transition-all md:text-[13px] ${
                              variantId === v.id
                                ? 'border-stone-900 bg-stone-900 text-white'
                                : 'border-stone-200 bg-white text-stone-800 hover:border-stone-400'
                            }`}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-8">
                    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">Quantity</p>
                    <div className="inline-flex items-center rounded-md border border-stone-200 bg-white">
                      <button
                        type="button"
                        className="flex h-10 w-10 items-center justify-center text-stone-600 transition-colors hover:bg-stone-50 disabled:opacity-40"
                        disabled={qty <= 1}
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[2.25rem] text-center text-sm font-semibold tabular-nums text-stone-900">
                        {qty}
                      </span>
                      <button
                        type="button"
                        className="flex h-10 w-10 items-center justify-center text-stone-600 transition-colors hover:bg-stone-50"
                        onClick={() => setQty((q) => Math.min(99, q + 1))}
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-9 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="flex h-12 items-center justify-center bg-stone-900 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-stone-800"
                    >
                      Add to cart
                    </button>
                    <button
                      type="button"
                      onClick={handleBuyNow}
                      className="flex h-12 items-center justify-center bg-[#5ecfcf] text-center text-[11px] font-bold uppercase tracking-[0.2em] text-stone-900 transition-colors hover:bg-[#4ab8b8]"
                    >
                      Buy now
                    </button>
                  </div>
                </div>
              </div>
          ) : (
              <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="mx-auto flex aspect-square w-full max-w-[400px] items-center justify-center rounded-lg border border-stone-200 bg-white lg:col-span-6">
                  <div className="h-[80%] w-[80%]">
                    <div className="aspect-[3/4] h-full rounded-lg bg-stone-50">
                      <Placeholder text="Image coming soon" className="h-full border-dashed border-stone-200 bg-white" />
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-6 lg:pl-4">
                  <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900">{product.title}</h1>
                  <p className="mt-4 text-[15px] leading-relaxed text-stone-600">{product.description}</p>
                </div>
              </div>
          )}
        </div>
      </div>
    </div>
    <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} defaultTab="login" />
    </>
  );
}
