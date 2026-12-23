import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useStore } from '../store/useStore';
import { useProducts } from '../hooks/useProducts';
import { useAccessories } from '../context/AccessoriesContext';
import { Check, ShoppingBag } from 'lucide-react';
import AuthModal from '../components/AuthModal';

export default function Cart() {
  const products = useProducts();
  const { phoneCases, keychains } = useAccessories();
  const { cart, removeFromCart, updateQuantity, accessoryCart, removeFromAccessoryCart, updateAccessoryQuantity, user, showToast } = useStore();
  const navigate = useNavigate();
  const [selectedItems, setSelectedItems] = useState<string[]>(cart.map(item => item.seriesId));
  const [selectedAccessoryKeys, setSelectedAccessoryKeys] = useState<string[]>(
    accessoryCart.map(item => `${item.accessoryId}-${item.variantId}`)
  );

  useEffect(() => {
    const cartIds = new Set(cart.map(item => item.seriesId));
    setSelectedItems(prev => prev.filter(id => cartIds.has(id)));
  }, [cart]);

  useEffect(() => {
    const keys = new Set(accessoryCart.map(item => `${item.accessoryId}-${item.variantId}`));
    setSelectedAccessoryKeys(prev => prev.filter(k => keys.has(k)));
  }, [accessoryCart]);

  const [showAuthModal, setShowAuthModal] = useState(false);

  const cartItems = cart.map(item => {
    const series = products.find(p => p.id === item.seriesId);
    return { ...item, series };
  }).filter(item => item.series !== undefined);

  const allAccessoryProducts = [...phoneCases, ...keychains];
  const resolvedAccessoryItems = accessoryCart.map(item => {
    const product = allAccessoryProducts.find(p => p.id === item.accessoryId);
    if (!product) return null;
    const variant = product.variants?.find(v => v.id === item.variantId);
    return { ...item, product, variant };
  }).filter(Boolean) as { accessoryId: string; kind: string; variantId: string; quantity: number; product: (typeof allAccessoryProducts)[0]; variant: { id: string; label: string } | undefined }[];

  const selectedCartItems = cartItems.filter(item => selectedItems.includes(item.seriesId));
  const selectedAccessoryItems = resolvedAccessoryItems.filter(item =>
    selectedAccessoryKeys.includes(`${item.accessoryId}-${item.variantId}`)
  );

  const blindBoxSubtotal = selectedCartItems.reduce((acc, item) => acc + (item.series!.price * item.quantity), 0);
  const accessorySubtotal = selectedAccessoryItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const subtotal = blindBoxSubtotal + accessorySubtotal;
  const shipping = (selectedCartItems.length > 0 || selectedAccessoryItems.length > 0) ? 5.00 : 0;
  const tax = parseFloat((subtotal * 0.06).toFixed(2));
  const total = subtotal + shipping + tax;

  const handleSelectAll = () => {
    if (selectedItems.length === cartItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(cartItems.map(item => item.seriesId));
    }
  };

  const toggleItemSelection = (seriesId: string) => {
    if (selectedItems.includes(seriesId)) {
      setSelectedItems(selectedItems.filter(id => id !== seriesId));
    } else {
      setSelectedItems([...selectedItems, seriesId]);
    }
  };

  const toggleAccessorySelection = (key: string) => {
    setSelectedAccessoryKeys(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handleCheckout = () => {
    if (selectedCartItems.length === 0 && selectedAccessoryItems.length === 0) return;
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    navigate('/checkout', { state: { selectedIds: selectedItems, selectedAccessoryKeys } });
  };

  const handleRemove = (seriesId: string, seriesName: string) => {
    removeFromCart(seriesId);
    showToast(`"${seriesName}" removed from cart`, 'info');
  };

  if (cartItems.length === 0 && accessoryCart.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-6 flex flex-col items-center justify-center text-center">
        <div className="bg-gray-50 p-12 rounded-3xl max-w-lg w-full">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-10 h-10 text-gray-500" />
          </div>
          <h2 className="text-3xl font-display font-bold text-gray-900 mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-8">
            Looks like you haven't added any blind boxes yet. Discover the magic waiting for you!
          </p>
          <Link to="/product"
            className="bg-black text-white px-8 py-4 rounded-full font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all inline-block">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 max-w-6xl mx-auto">

      {/* Progress Bar */}
      <div className="flex justify-center items-center mb-8 sm:mb-16">
        <div className="flex items-center">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold z-10">1</div>
            <span className="text-xs sm:text-sm mt-2 text-gray-900">cart</span>
          </div>
          <div className="w-8 sm:w-24 h-px bg-gray-300 -mt-6 mx-2" />
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-white border border-black text-black flex items-center justify-center text-sm font-bold z-10">2</div>
            <span className="text-xs sm:text-sm mt-2 text-gray-500">checkout</span>
          </div>
          <div className="w-8 sm:w-24 h-px bg-gray-300 -mt-6 mx-2" />
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-white border border-gray-300 text-gray-400 flex items-center justify-center text-sm font-bold z-10">3</div>
            <span className="text-xs sm:text-sm mt-2 text-gray-400">confirmation</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={handleSelectAll}
              className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${selectedItems.length === cartItems.length ? 'bg-[#222] border-[#222]' : 'border-gray-300'}`}
            >
              {selectedItems.length === cartItems.length && <Check className="w-4 h-4 text-white" />}
            </button>
            <span className="font-medium text-gray-900">Select All</span>
          </div>

          <div className="space-y-8">
            {cartItems.map((item) => (
              <motion.div key={item.seriesId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-4 sm:gap-6">
                <button
                  onClick={() => toggleItemSelection(item.seriesId)}
                  className={`w-6 h-6 mt-2 rounded-full flex items-center justify-center border transition-colors shrink-0 ${selectedItems.includes(item.seriesId) ? 'bg-[#222] border-[#222]' : 'border-gray-300'}`}
                >
                  {selectedItems.includes(item.seriesId) && <Check className="w-4 h-4 text-white" />}
                </button>

                <div className="w-24 h-24 sm:w-40 sm:h-40 bg-[#f4f4f4] rounded-lg overflow-hidden shrink-0 flex items-center justify-center p-2 sm:p-4">
                  <img src={item.series!.image} alt={item.series!.name} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                </div>

                <div className="flex-1 pt-1 sm:pt-2 min-w-0">
                  <h3 className="text-base sm:text-2xl font-serif font-bold text-gray-900 mb-1 sm:mb-2 truncate">{item.series!.name}</h3>
                  <p className="text-sm sm:text-lg font-semibold text-gray-700 mb-3 sm:mb-6">RM{item.series!.price.toFixed(2)} each</p>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateQuantity(item.seriesId, item.quantity - 1)}
                        className="w-10 h-10 flex items-center justify-center text-gray-400 border border-gray-300 hover:bg-gray-50 transition-colors">
                        -
                      </button>
                      <div className="min-w-[1.5rem] flex items-center justify-center font-bold text-gray-900">{item.quantity}</div>
                      <button
                        onClick={() => updateQuantity(item.seriesId, item.quantity + 1)}
                        className="w-10 h-10 flex items-center justify-center text-gray-900 border border-gray-900 hover:bg-gray-50 transition-colors">
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => handleRemove(item.seriesId, item.series!.name)}
                      className="text-xs font-medium text-[#4a6b8c] hover:text-[#2c4259] underline uppercase tracking-wider">
                      REMOVE
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}

            {resolvedAccessoryItems.length > 0 && (
              <>
                {cartItems.length > 0 && <div className="h-px bg-gray-200 my-4" />}
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Accessories</p>
                {resolvedAccessoryItems.map((item) => (
                  <motion.div
                    key={`${item.accessoryId}-${item.variantId}`}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-4 sm:gap-6"
                  >
                    <button
                      onClick={() => toggleAccessorySelection(`${item.accessoryId}-${item.variantId}`)}
                      className={`w-6 h-6 mt-2 rounded-full flex items-center justify-center border transition-colors shrink-0 ${selectedAccessoryKeys.includes(`${item.accessoryId}-${item.variantId}`) ? 'bg-[#222] border-[#222]' : 'border-gray-300'}`}
                    >
                      {selectedAccessoryKeys.includes(`${item.accessoryId}-${item.variantId}`) && <Check className="w-4 h-4 text-white" />}
                    </button>
                    <div className="w-24 h-24 sm:w-40 sm:h-40 bg-[#f4f4f4] rounded-lg overflow-hidden shrink-0 flex items-center justify-center p-2 sm:p-4">
                      {item.product.image
                        ? <img src={item.product.image} alt={item.product.title} className="max-w-full max-h-full object-contain" />
                        : <div className="text-gray-300 text-xs text-center">No image</div>
                      }
                    </div>
                    <div className="flex-1 pt-1 sm:pt-2 min-w-0">
                      <h3 className="text-base sm:text-xl font-serif font-bold text-gray-900 mb-1 truncate">{item.product.title}</h3>
                      {item.variant && (
                        <p className="text-sm text-gray-500 mb-1">{item.variant.label}</p>
                      )}
                      <p className="text-sm sm:text-lg font-semibold text-gray-700 mb-3 sm:mb-6">RM{item.product.price.toFixed(2)} each</p>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updateAccessoryQuantity(item.accessoryId, item.variantId, item.quantity - 1)}
                            className="w-10 h-10 flex items-center justify-center text-gray-400 border border-gray-300 hover:bg-gray-50 transition-colors">
                            -
                          </button>
                          <div className="min-w-[1.5rem] flex items-center justify-center font-bold text-gray-900">{item.quantity}</div>
                          <button
                            onClick={() => updateAccessoryQuantity(item.accessoryId, item.variantId, item.quantity + 1)}
                            className="w-10 h-10 flex items-center justify-center text-gray-900 border border-gray-900 hover:bg-gray-50 transition-colors">
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            removeFromAccessoryCart(item.accessoryId, item.variantId);
                            showToast(`"${item.product.title}" removed from cart`, 'info');
                          }}
                          className="text-xs font-medium text-[#4a6b8c] hover:text-[#2c4259] underline uppercase tracking-wider">
                          REMOVE
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-[#f4f4f4] rounded-xl p-4 sm:p-8 sticky top-32">
            <button
              onClick={handleCheckout}
              disabled={selectedCartItems.length === 0 && selectedAccessoryItems.length === 0}
              className="w-full bg-[#85e0e0] text-black px-8 py-4 rounded-md font-bold hover:bg-[#6bd6d6] transition-colors mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {user ? 'Place Order' : 'Sign in to Checkout'}
            </button>

            <p className="text-sm text-gray-500 mb-8 leading-relaxed">
              This is a demo store. No real payment is processed.
            </p>

            <div className="h-px bg-gray-300 mb-8" />
            <h3 className="text-xl font-display font-medium text-gray-900 mb-6">Order Summary</h3>

            <div className="space-y-4 mb-8 text-sm text-gray-500">
              <div className="flex justify-between">
                <span>Items ({selectedCartItems.reduce((acc, item) => acc + item.quantity, 0) + selectedAccessoryItems.reduce((acc, item) => acc + item.quantity, 0)})</span>
                <span>RM{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping and handling:</span>
                <span>RM{shipping.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (6%):</span>
                <span>RM{tax.toFixed(2)}</span>
              </div>
            </div>

            <div className="h-px bg-gray-300 mb-6" />
            <div className="flex justify-between items-center">
              <span className="text-lg font-medium text-gray-900">Order Total:</span>
              <span className="text-xl font-medium text-gray-900">RM{total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} defaultTab="login" />
    </div>
  );
}
