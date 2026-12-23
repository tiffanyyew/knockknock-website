import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { useProducts } from '../hooks/useProducts';
import { saveGlobalOrders, saveGlobalAccessoryOrders } from '../lib/adminService';
import { useAccessories } from '../context/AccessoriesContext';
import { shuffle } from '../lib/random';
import { auth } from '../firebaseApp';
import { CreditCard, Lock, ShieldCheck, MapPin, ChevronDown, ChevronUp, Check, Info } from 'lucide-react';
import { motion } from 'motion/react';

function CheckIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  );
}

export default function Checkout() {
  const products = useProducts();
  const { phoneCases, keychains } = useAccessories();
  const { cart, accessoryCart, placeOrder, user, savedAddresses, showToast } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const selectedIds = (location.state as { selectedIds?: string[]; selectedAccessoryKeys?: string[] } | null)?.selectedIds;
  const selectedAccessoryKeys = (location.state as { selectedIds?: string[]; selectedAccessoryKeys?: string[] } | null)?.selectedAccessoryKeys;

  useEffect(() => {
    // The cart asks visitors to sign in before they can order
    if (!user) {
      navigate('/cart', { replace: true });
    }
  }, [user, navigate]);

  // Redirect to cart if user navigated directly without a selection state
  useEffect(() => {
    if (!location.state && cart.length > 0) {
      navigate('/cart', { replace: true });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) {
      setManualAddress(prev => ({
        ...prev,
        recipientName: prev.recipientName || user.name || '',
        phone: prev.phone || user.phone || '',
        addressLine: prev.addressLine || user.address || '',
        country: prev.country || user.country || 'Malaysia',
      }));
    }
  }, [user]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [addressErrors, setAddressErrors] = useState<{ phone?: string; postcode?: string }>({});

  // Shipping address state
  const defaultAddr = savedAddresses.find(a => a.isDefault) || savedAddresses[0] || null;
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(defaultAddr?.id ?? null);
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [manualAddress, setManualAddress] = useState({
    recipientName: user?.name || '',
    phone: user?.phone || '',
    addressLine: user?.address || '',
    city: '',
    postcode: '',
    country: user?.country || 'Malaysia',
  });

  const cartItems = cart
    .filter(item => !selectedIds || selectedIds.includes(item.seriesId))
    .map(item => {
      const series = products.find(p => p.id === item.seriesId);
      return { ...item, series };
    }).filter(item => item.series !== undefined);

  const allAccessoryProducts = [...phoneCases, ...keychains];
  const resolvedAccessoryItems = accessoryCart
    .filter(item => !selectedAccessoryKeys || selectedAccessoryKeys.includes(`${item.accessoryId}-${item.variantId}`))
    .map(item => {
      const product = allAccessoryProducts.find(p => p.id === item.accessoryId);
      if (!product) return null;
      const variant = product.variants?.find(v => v.id === item.variantId);
      return { ...item, product, variant };
    }).filter(Boolean) as { accessoryId: string; kind: 'phone-case' | 'keychain'; variantId: string; quantity: number; product: (typeof allAccessoryProducts)[0]; variant: { id: string; label: string } | undefined }[];

  const blindBoxSubtotal = cartItems.reduce((acc, item) => acc + (item.series!.price * item.quantity), 0);
  const accessorySubtotal = resolvedAccessoryItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const subtotal = blindBoxSubtotal + accessorySubtotal;
  const shipping = (cartItems.length > 0 || resolvedAccessoryItems.length > 0) ? 5.00 : 0;
  const tax = parseFloat((subtotal * 0.06).toFixed(2));
  const total = subtotal + shipping + tax;

  const selectedAddr = savedAddresses.find(a => a.id === selectedAddressId);

  const isAddressReady = selectedAddr
    ? true
    : manualAddress.recipientName.trim() !== '' && manualAddress.addressLine.trim() !== '' && manualAddress.city.trim() !== '';

  const handlePayment = () => {
    if (!selectedAddr) {
      const errors: { phone?: string; postcode?: string } = {};
      if (manualAddress.phone.trim().length < 8) {
        errors.phone = 'Phone number must be at least 8 characters.';
      }
      if (!/^\d+$/.test(manualAddress.postcode.trim()) || manualAddress.postcode.trim() === '') {
        errors.postcode = 'Postcode must contain digits only.';
      }
      if (Object.keys(errors).length > 0) {
        setAddressErrors(errors);
        showToast('Please fix the address errors before continuing.', 'error');
        return;
      }
      setAddressErrors({});
    }
    if (!isAddressReady) {
      showToast('Please fill in a delivery address.', 'error');
      return;
    }
    setIsProcessing(true);
    setTimeout(async () => {
      const priceMap = Object.fromEntries(products.map((p) => [p.id, p.price]));
      const prevIds = new Set(useStore.getState().orders.map((o) => o.id));
      const prevAccessoryIds = new Set(useStore.getState().accessoryOrders.map((o) => o.id));

      // For whole-box purchases, pre-shuffle unique characters so no duplicates appear within a box
      const preassigned: Record<string, string[]> = {};
      for (const item of cartItems) {
        if (item.isWholeBox && item.series) {
          const shuffled = shuffle(item.series.characters).map(c => c.id);
          preassigned[item.seriesId] = shuffled.slice(0, item.quantity);
        }
      }

      const accessoryOrderInput = resolvedAccessoryItems.map(item => ({
        accessoryId: item.accessoryId,
        kind: item.kind,
        variantId: item.variantId,
        variantLabel: item.variant?.label ?? '',
        productTitle: item.product.title,
        productImage: item.product.image ?? '',
        quantity: item.quantity,
        price: item.product.price,
      }));

      placeOrder(priceMap, preassigned, accessoryOrderInput, cartItems.map((item) => item.seriesId));

      const newOrders = useStore.getState().orders.filter((o) => !prevIds.has(o.id));
      const newAccessoryOrders = useStore.getState().accessoryOrders.filter((o) => !prevAccessoryIds.has(o.id));

      // The database rules only accept the email of the signed-in account
      const buyer = user && {
        uid: user.uid,
        name: (user.name || 'Member').slice(0, 100),
        email: auth.currentUser?.email ?? user.email,
      };
      if (buyer && newOrders.length > 0) {
        const saved = await saveGlobalOrders(newOrders, buyer, priceMap);
        if (!saved) {
          showToast('Order saved locally — cloud sync failed. Contact support if needed.', 'error');
        }
      }
      if (buyer && newAccessoryOrders.length > 0) {
        const saved = await saveGlobalAccessoryOrders(newAccessoryOrders, buyer);
        if (!saved) {
          showToast('Order saved locally — cloud sync failed. Contact support if needed.', 'error');
        }
      }
      // accessoryOrders sync to users/{uid} automatically via the Zustand subscriber in App.tsx

      setIsProcessing(false);
      navigate('/order-confirmation');
    }, 2000);
  };

  // While an order is being saved its items have already left the cart, so keep showing the form.
  if (!isProcessing && cartItems.length === 0 && resolvedAccessoryItems.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-6 flex flex-col items-center justify-center text-center">
        <h2 className="text-3xl font-display font-bold text-gray-900 mb-4">No items to checkout</h2>
        <button onClick={() => navigate('/product')} className="bg-black text-white px-8 py-4 rounded-full font-bold">
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 max-w-5xl mx-auto">
      {/* Progress Bar */}
      <div className="flex justify-center items-center mb-8 sm:mb-16">
        <div className="flex items-center">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-sm font-bold z-10">
              <CheckIcon />
            </div>
            <span className="text-xs sm:text-sm mt-2 text-gray-500">cart</span>
          </div>
          <div className="w-8 sm:w-24 h-px bg-black -mt-6 mx-2" />
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold z-10">2</div>
            <span className="text-xs sm:text-sm mt-2 text-gray-900">checkout</span>
          </div>
          <div className="w-8 sm:w-24 h-px bg-gray-300 -mt-6 mx-2" />
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-white border border-gray-300 text-gray-400 flex items-center justify-center text-sm font-bold z-10">3</div>
            <span className="text-xs sm:text-sm mt-2 text-gray-400">confirmation</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
        {/* Left: Delivery + Payment */}
        <div className="space-y-10">

          {/* Delivery Address */}
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900 mb-6">Delivery Address</h2>

            {savedAddresses.length > 0 ? (
              <div className="space-y-3">
                {/* Selected address card */}
                <div
                  onClick={() => setShowAddressPicker(!showAddressPicker)}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-xl cursor-pointer hover:border-black transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 shrink-0" />
                    {selectedAddr ? (
                      <div>
                        <p className="font-bold text-sm text-gray-900">{selectedAddr.recipientName} · {selectedAddr.phone}</p>
                        <p className="text-xs text-gray-500">{selectedAddr.addressLine}, {selectedAddr.city} {selectedAddr.postcode}, {selectedAddr.country}</p>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500">Choose a saved address</span>
                    )}
                  </div>
                  {showAddressPicker ? <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />}
                </div>

                {showAddressPicker && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100">
                    {savedAddresses.map((addr) => (
                      <div
                        key={addr.id}
                        onClick={() => { setSelectedAddressId(addr.id); setShowAddressPicker(false); }}
                        className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors ${selectedAddressId === addr.id ? 'bg-gray-50' : ''}`}
                      >
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selectedAddressId === addr.id ? 'border-black bg-black' : 'border-gray-300'}`}>
                          {selectedAddressId === addr.id && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-gray-900">{addr.label} · {addr.recipientName}</p>
                          <p className="text-xs text-gray-500">{addr.addressLine}, {addr.city} {addr.postcode}</p>
                        </div>
                      </div>
                    ))}
                    <div
                      onClick={() => { setSelectedAddressId(null); setShowAddressPicker(false); }}
                      className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${!selectedAddressId ? 'border-black bg-black' : 'border-gray-300'}`}>
                        {!selectedAddressId && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <span className="text-sm text-gray-600">Enter a different address</span>
                    </div>
                  </motion.div>
                )}
              </div>
            ) : null}

            {/* Manual address form – shown when no saved address is selected */}
            {(!selectedAddressId) && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`space-y-4 ${savedAddresses.length > 0 ? 'mt-4' : ''}`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Recipient Name</label>
                    <input type="text" value={manualAddress.recipientName}
                      onChange={e => setManualAddress({ ...manualAddress, recipientName: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
                      placeholder="Full name" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Phone</label>
                    <input type="tel" value={manualAddress.phone}
                      onChange={e => { setManualAddress({ ...manualAddress, phone: e.target.value }); setAddressErrors(prev => ({ ...prev, phone: undefined })); }}
                      className={`w-full border rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-1 transition-colors ${addressErrors.phone ? 'border-red-400 focus:border-red-400 focus:ring-red-400' : 'border-gray-200 focus:border-black focus:ring-black'}`}
                      placeholder="Phone number" />
                    {addressErrors.phone && <p className="text-xs text-red-500 mt-1">{addressErrors.phone}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Address Line</label>
                  <input type="text" value={manualAddress.addressLine}
                    onChange={e => setManualAddress({ ...manualAddress, addressLine: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
                    placeholder="Street, unit, building" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">City</label>
                    <input type="text" value={manualAddress.city}
                      onChange={e => setManualAddress({ ...manualAddress, city: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
                      placeholder="City" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Postcode</label>
                    <input type="text" value={manualAddress.postcode}
                      onChange={e => { setManualAddress({ ...manualAddress, postcode: e.target.value }); setAddressErrors(prev => ({ ...prev, postcode: undefined })); }}
                      className={`w-full border rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-1 transition-colors ${addressErrors.postcode ? 'border-red-400 focus:border-red-400 focus:ring-red-400' : 'border-gray-200 focus:border-black focus:ring-black'}`}
                      placeholder="Postcode" />
                    {addressErrors.postcode && <p className="text-xs text-red-500 mt-1">{addressErrors.postcode}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Country</label>
                    <input type="text" value={manualAddress.country}
                      onChange={e => setManualAddress({ ...manualAddress, country: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
                      placeholder="Country" />
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Payment Details */}
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900 mb-6">Payment Details</h2>
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5 text-sm text-amber-800">
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
              <span>This is a <strong>demo store</strong>. No real payment is processed. Enter any values to place a test order.</span>
            </div>
            <div className="bg-gray-50 p-4 sm:p-8 rounded-2xl border border-gray-100 mb-4">
              <div className="flex items-center gap-3 mb-6">
                <CreditCard className="w-6 h-6 text-gray-900" />
                <h3 className="font-bold text-gray-900">Credit Card</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Card Number</label>
                  <div className="relative">
                    <input type="text" placeholder="0000 0000 0000 0000"
                      className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors" />
                    <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Expiry Date</label>
                    <input type="text" placeholder="MM/YY"
                      className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">CVC</label>
                    <input type="text" placeholder="123"
                      className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Cardholder Name</label>
                  <input type="text" placeholder="Name on card"
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors" />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <ShieldCheck className="w-5 h-5 text-green-500" />
              <span>Card details typed here are never saved or sent.</span>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div>
          <div className="bg-[#f4f4f4] rounded-2xl p-4 sm:p-8 sticky top-32">
            <h3 className="text-xl font-display font-bold text-gray-900 mb-6">Order Summary</h3>
            <div className="space-y-4 mb-8 max-h-64 overflow-y-auto pr-2">
              {cartItems.map((item) => (
                <div key={item.seriesId} className="flex gap-4 items-center">
                  <div className="w-16 h-16 bg-white rounded-md p-2 shrink-0">
                    <img src={item.series!.image} alt={item.series!.name} className="w-full h-full object-contain mix-blend-multiply" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 text-sm">{item.series!.name}</h4>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <div className="font-medium text-sm">RM{(item.series!.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
              {resolvedAccessoryItems.map((item) => (
                <div key={`${item.accessoryId}-${item.variantId}`} className="flex gap-4 items-center">
                  <div className="w-16 h-16 bg-white rounded-md p-2 shrink-0">
                    {item.product.image
                      ? <img src={item.product.image} alt={item.product.title} className="w-full h-full object-contain" />
                      : <div className="w-full h-full bg-gray-100 rounded" />
                    }
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 text-sm">{item.product.title}</h4>
                    <p className="text-xs text-gray-500">{item.variant ? item.variant.label + ' · ' : ''}Qty: {item.quantity}</p>
                  </div>
                  <div className="font-medium text-sm">RM{(item.product.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>
            <div className="h-px bg-gray-300 mb-6" />
            <div className="space-y-3 mb-6 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>RM{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>RM{shipping.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (6%)</span>
                <span>RM{tax.toFixed(2)}</span>
              </div>
            </div>
            <div className="h-px bg-gray-300 mb-6" />
            <div className="flex justify-between items-center mb-8">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-2xl font-bold text-gray-900">RM{total.toFixed(2)}</span>
            </div>
            <button
              onClick={handlePayment}
              disabled={isProcessing}
              className="w-full bg-black text-white px-8 py-4 rounded-full font-bold hover:bg-gray-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {isProcessing ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                  Processing...
                </>
              ) : (
                `Pay RM${total.toFixed(2)}`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
