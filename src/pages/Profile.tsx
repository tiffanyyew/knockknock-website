import { useState, useEffect } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  LogOut,
  Star,
  Package,
  User as UserIcon,
  MapPin,
  ChevronRight,
  FileText,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Gift,
  Zap,
} from 'lucide-react';
import { signOut, updateProfile as fbUpdateProfile } from 'firebase/auth';
import { useStore } from '../store/useStore';
import { auth } from '../firebaseApp';
import { useProducts } from '../hooks/useProducts';
import { cancelGlobalOrder } from '../lib/adminService';
import type { SavedAddress } from '../store/useStore';

type TabType = 'orders' | 'profile' | 'address' | 'rewards';
type OrderTabType = 'to-unbox' | 'unboxed' | 'accessories';

export default function Profile() {
  const products = useProducts();
  const { user, logout, updateProfile, orders, accessoryOrders, collection, savedAddresses, addSavedAddress, updateSavedAddress, deleteSavedAddress, setDefaultAddress, cancelOrder, showToast } = useStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('orders');
  const [activeOrderTab, setActiveOrderTab] = useState<OrderTabType>('to-unbox');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    gender: user?.gender || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  const blankAddr = { label: 'Home', recipientName: '', phone: '', addressLine: '', city: '', postcode: '', country: user?.country || 'Malaysia', isDefault: false };
  const [addrForm, setAddrForm] = useState<Omit<SavedAddress, 'id'>>(blankAddr);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        gender: user.gender || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  if (!user) return <Navigate to="/" replace />;

  const handleLogout = async () => {
    await signOut(auth);
    logout();
    navigate('/');
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData);
    if (auth.currentUser && formData.name !== auth.currentUser.displayName) {
      try {
        await fbUpdateProfile(auth.currentUser, { displayName: formData.name });
      } catch { /* non-blocking */ }
    }
    showToast('Profile saved successfully!');
  };

  const handleOpenAddressForm = (addr?: SavedAddress) => {
    if (addr) {
      setEditingAddressId(addr.id);
      setAddrForm({ label: addr.label, recipientName: addr.recipientName, phone: addr.phone, addressLine: addr.addressLine, city: addr.city, postcode: addr.postcode, country: addr.country, isDefault: addr.isDefault });
    } else {
      setEditingAddressId(null);
      setAddrForm(blankAddr);
    }
    setShowAddressForm(true);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAddressId) {
      updateSavedAddress(editingAddressId, addrForm);
      showToast('Address updated!');
    } else {
      addSavedAddress(addrForm);
      showToast('Address added!');
    }
    setShowAddressForm(false);
  };

  const toUnboxOrders = orders.filter(o => o.status === 'to-unbox');
  const unboxedOrders = orders.filter(o => o.status === 'unboxed');
  const displayedOrders = activeOrderTab === 'to-unbox' ? toUnboxOrders : unboxedOrders;

  // ── Rewards computation ────────────────────────────────────────────────────
  // Lucky Points: +10 per unbox, +25 bonus when a Secret character is revealed
  const luckyPoints = unboxedOrders.reduce((total, order) => {
    const series = products.find(p => p.id === order.seriesId);
    const character = series?.characters.find(c => c.id === order.characterId);
    return total + 10 + (character?.rarity === 'Secret' ? 25 : 0);
  }, 0);

  // Stars: +20 for first purchase, +50 for every fully completed series
  const firstPurchaseStars = unboxedOrders.length > 0 ? 20 : 0;
  const completedSeriesStars = products.filter(
    series => series.characters.length > 0 &&
      series.characters.every(char => collection.includes(char.id))
  ).length * 50;
  const stars = firstPurchaseStars + completedSeriesStars;

  // Vouchers: referral system not yet live
  const vouchers = 0;

  const menuItems = [
    { id: 'orders', label: 'My Orders', icon: FileText, desc: 'Manage your orders' },
    { id: 'profile', label: 'Edit Profile', icon: UserIcon, desc: 'Update your information' },
    { id: 'address', label: 'Address Book', icon: MapPin, desc: 'Manage delivery addresses' },
    { id: 'rewards', label: 'Earned Rewards', icon: Star, desc: 'View your rewards' },
  ];

  const orderTabs: { id: OrderTabType; label: string; count: number }[] = [
    { id: 'to-unbox', label: 'To Unbox', count: toUnboxOrders.length },
    { id: 'unboxed', label: 'Unboxed', count: unboxedOrders.length },
    { id: 'accessories', label: 'Accessories', count: accessoryOrders.length },
  ];

  return (
    <div className="min-h-screen pt-24 lg:pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-8">

        {/* Sidebar */}
        <div className="w-full lg:w-80 shrink-0 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
            <button onClick={handleLogout} className="absolute top-6 right-6 text-xs font-semibold text-gray-500 hover:text-black transition-colors underline underline-offset-4">
              Log out
            </button>
            <div className="flex items-center gap-4 mb-6 mt-2">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200">
                <UserIcon className="w-8 h-8 text-gray-400" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-black uppercase tracking-wide">{user.name}</h2>
                <div className="flex gap-3 mt-1 text-xs font-medium text-gray-500">
                  <button onClick={() => setActiveTab('profile')} className="hover:text-black transition-colors">EDIT PROFILE</button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-100">
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">My Points</p>
                <div className="flex items-center text-xl font-display font-bold">{luckyPoints} <ChevronRight className="w-4 h-4 ml-1 text-gray-400" /></div>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Orders</p>
                <div className="flex items-center text-xl font-display font-bold">{orders.length} <ChevronRight className="w-4 h-4 ml-1 text-gray-400" /></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 grid grid-cols-2 gap-y-8 gap-x-4 text-center">
            <div>
              <p className="text-2xl font-display font-bold text-black mb-1">{vouchers}</p>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Vouchers</p>
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-black mb-1">{luckyPoints}</p>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Lucky Points</p>
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-black mb-1">{stars}</p>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Stars</p>
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-black mb-1">{collection.length}</p>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Collected</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as TabType)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl transition-all ${isActive ? 'bg-gray-50' : 'hover:bg-gray-50'}`}
                >
                  <div className="flex items-center gap-4">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-[#2d7a7a]' : 'text-gray-400'}`} />
                    <div className="text-left">
                      <p className={`font-bold text-sm ${isActive ? 'text-[#2d7a7a]' : 'text-black'}`}>{item.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${isActive ? 'text-[#2d7a7a]' : 'text-gray-300'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-8 min-h-[600px]">

          {/* ── My Orders ── */}
          {activeTab === 'orders' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="h-full flex flex-col">
              <h1 className="text-2xl font-display font-bold text-black mb-8">My Orders</h1>

              <div className="flex border-b border-gray-100 mb-8 gap-0 overflow-x-auto">
                {orderTabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveOrderTab(tab.id)}
                    className={`px-4 sm:px-6 py-3 sm:py-4 text-sm font-bold whitespace-nowrap transition-colors relative shrink-0 ${activeOrderTab === tab.id ? 'text-[#2d7a7a]' : 'text-gray-500 hover:text-black'}`}
                  >
                    {tab.label}
                    {tab.count > 0 && (
                      <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-bold ${activeOrderTab === tab.id ? 'bg-[#85e0e0]/20 text-[#2d7a7a]' : 'bg-gray-100 text-gray-500'}`}>
                        {tab.count}
                      </span>
                    )}
                    {activeOrderTab === tab.id && (
                      <motion.div layoutId="activeOrderTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2d7a7a]" />
                    )}
                  </button>
                ))}
              </div>

              {activeOrderTab === 'accessories' ? (
                accessoryOrders.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                      <Package className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500 font-medium">No accessory orders yet.</p>
                    <Link to="/category" className="mt-4 text-sm font-bold text-black underline underline-offset-4">Browse Accessories</Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {accessoryOrders.map((order) => {
                      const shippingBadge = order.shippingStatus === 'delivered'
                        ? { label: 'Delivered', cls: 'bg-green-100 text-green-700' }
                        : order.shippingStatus === 'shipped'
                          ? { label: 'Shipped', cls: 'bg-blue-100 text-blue-700' }
                          : { label: 'Processing', cls: 'bg-yellow-100 text-yellow-700' };
                      return (
                        <div key={order.id} className="border border-gray-100 rounded-xl overflow-hidden">
                          <div className="flex items-center gap-4 p-4">
                            <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center p-2 shrink-0">
                              {order.productImage
                                ? <img src={order.productImage} alt={order.productTitle} className="w-full h-full object-contain" />
                                : <Package className="w-6 h-6 text-gray-400" />
                              }
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-sm text-black truncate">{order.productTitle}</p>
                              {order.variantLabel && <p className="text-xs text-gray-500">{order.variantLabel}</p>}
                              <p className="text-xs text-gray-400 mt-0.5">Order #{order.id.toUpperCase()}</p>
                              <p className="text-xs text-gray-400">{new Date(order.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className="text-xs text-gray-500">Qty: {order.quantity} · RM{(order.price * order.quantity).toFixed(2)}</span>
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${shippingBadge.cls}`}>
                                  {shippingBadge.label}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : displayedOrders.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                    <Package className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">No {activeOrderTab === 'to-unbox' ? 'boxes waiting to be opened' : 'unboxed items yet'}.</p>
                  {activeOrderTab === 'to-unbox' && (
                    <Link to="/product" className="mt-4 text-sm font-bold text-black underline underline-offset-4">Shop Now</Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedOrders.map((order) => {
                    const series = products.find(p => p.id === order.seriesId);
                    const character = series?.characters.find(c => c.id === order.characterId);
                    if (!series) return null;
                    const shippingBadge = order.shippingStatus === 'delivered'
                      ? { label: 'Delivered', cls: 'bg-green-100 text-green-700' }
                      : order.shippingStatus === 'shipped'
                        ? { label: 'Shipped', cls: 'bg-blue-100 text-blue-700' }
                        : order.shippingStatus === 'processing'
                          ? { label: 'Processing', cls: 'bg-yellow-100 text-yellow-700' }
                          : null;
                    return (
                      <div key={order.id} className="border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors overflow-hidden">
                        <div className="flex items-center gap-4 p-4">
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center p-2 shrink-0">
                            <img
                              src={character?.image || series.image}
                              alt={series.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm text-black truncate">{series.name}</p>
                            <p className="text-xs text-gray-400 mt-0.5">Order #{order.id.toUpperCase()}</p>
                            <p className="text-xs text-gray-400">{new Date(order.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                            {character && (
                              <p className="text-xs text-purple-500 font-bold mt-1">Got: {character.name} ({character.rarity})</p>
                            )}
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              {order.price != null && (
                                <span className="text-xs text-gray-500">RM{order.price.toFixed(2)}</span>
                              )}
                              {shippingBadge && (
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${shippingBadge.cls}`}>
                                  {shippingBadge.label}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="shrink-0 text-right flex flex-col items-end gap-2">
                            {order.status === 'to-unbox' ? (
                              <Link to="/unboxing" className="inline-block px-4 py-2 bg-[#85e0e0] text-black text-xs font-bold rounded-full hover:bg-[#5ecfcf] transition-colors">
                                OPEN NOW
                              </Link>
                            ) : (
                              <span className="inline-block px-4 py-2 bg-green-50 text-green-600 text-xs font-bold rounded-full">
                                UNBOXED
                              </span>
                            )}
                            {order.status === 'to-unbox' && order.shippingStatus === 'processing' && (
                              <button
                                onClick={() => setCancelConfirmId(cancelConfirmId === order.id ? null : order.id)}
                                className="text-xs text-red-400 hover:text-red-600 font-medium underline underline-offset-2 transition-colors"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                        {cancelConfirmId === order.id && (
                          <div className="flex items-center justify-between gap-3 px-4 py-3 bg-red-50 border-t border-red-100">
                            <p className="text-xs text-red-700 font-medium">Cancel this order?</p>
                            <div className="flex gap-2">
                              <button
                                onClick={async () => {
                                  setCancelConfirmId(null);
                                  if (await cancelGlobalOrder(order.id)) {
                                    cancelOrder(order.id);
                                    showToast('Order cancelled.', 'info');
                                  } else {
                                    showToast('Could not cancel. The order may have shipped already, or you are offline.', 'error');
                                  }
                                }}
                                className="px-3 py-1.5 bg-red-500 text-white text-xs font-bold rounded-full hover:bg-red-600 transition-colors"
                              >
                                Yes, cancel
                              </button>
                              <button
                                onClick={() => setCancelConfirmId(null)}
                                className="px-3 py-1.5 bg-white text-gray-700 text-xs font-bold rounded-full border border-gray-200 hover:bg-gray-50 transition-colors"
                              >
                                Keep
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ── Edit Profile ── */}
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <h1 className="text-2xl font-display font-bold text-black mb-8">Edit Profile</h1>
              <form onSubmit={handleProfileUpdate} className="max-w-2xl space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Full Name</label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all text-black font-medium"
                      placeholder="Enter your name" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Gender</label>
                    <select value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all text-black font-medium appearance-none bg-white">
                      <option value="">Select Gender</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Email Address</label>
                    <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all text-black font-medium"
                      placeholder="Enter your email" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Phone Number</label>
                    <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all text-black font-medium"
                      placeholder="Enter your phone number" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Delivery Address</label>
                  <textarea value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows={4} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all text-black font-medium resize-none"
                    placeholder="Enter your full delivery address" />
                </div>
                <div className="pt-6">
                  <button type="submit" className="bg-black text-white px-8 py-4 rounded-full font-bold hover:bg-gray-800 transition-colors shadow-lg shadow-black/10">
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* ── Address Book ── */}
          {activeTab === 'address' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-display font-bold text-black">Address Book</h1>
                <button onClick={() => handleOpenAddressForm()}
                  className="flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-full text-sm font-bold hover:bg-gray-800 transition-colors">
                  <Plus className="w-4 h-4" /> Add Address
                </button>
              </div>

              {showAddressForm && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-50 border border-gray-200 rounded-2xl p-6 mb-8">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-bold text-black">{editingAddressId ? 'Edit Address' : 'New Address'}</h3>
                    <button onClick={() => setShowAddressForm(false)} className="text-gray-400 hover:text-black">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <form onSubmit={handleSaveAddress} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Label</label>
                      <select value={addrForm.label} onChange={e => setAddrForm({ ...addrForm, label: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-black text-black font-medium">
                        <option>Home</option><option>Office</option><option>Other</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Recipient Name</label>
                      <input required value={addrForm.recipientName} onChange={e => setAddrForm({ ...addrForm, recipientName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black text-black font-medium" placeholder="Full name" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Phone</label>
                      <input required value={addrForm.phone} onChange={e => setAddrForm({ ...addrForm, phone: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black text-black font-medium" placeholder="Phone number" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Country</label>
                      <input required value={addrForm.country} onChange={e => setAddrForm({ ...addrForm, country: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black text-black font-medium" placeholder="Country" />
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Address Line</label>
                      <input required value={addrForm.addressLine} onChange={e => setAddrForm({ ...addrForm, addressLine: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black text-black font-medium" placeholder="Street, unit, building" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">City</label>
                      <input required value={addrForm.city} onChange={e => setAddrForm({ ...addrForm, city: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black text-black font-medium" placeholder="City" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Postcode</label>
                      <input required value={addrForm.postcode} onChange={e => setAddrForm({ ...addrForm, postcode: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-black text-black font-medium" placeholder="Postcode" />
                    </div>
                    <div className="md:col-span-2 flex items-center gap-3 pt-2">
                      <input type="checkbox" id="isDefault" checked={addrForm.isDefault} onChange={e => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                        className="w-4 h-4 rounded" />
                      <label htmlFor="isDefault" className="text-sm font-medium text-gray-700">Set as default address</label>
                    </div>
                    <div className="md:col-span-2 flex gap-3 pt-2">
                      <button type="submit" className="bg-black text-white px-6 py-3 rounded-full font-bold text-sm hover:bg-gray-800 transition-colors">
                        {editingAddressId ? 'Update Address' : 'Save Address'}
                      </button>
                      <button type="button" onClick={() => setShowAddressForm(false)}
                        className="border border-gray-300 text-gray-700 px-6 py-3 rounded-full font-bold text-sm hover:bg-gray-50 transition-colors">
                        Cancel
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {savedAddresses.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-16">
                  <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                    <MapPin className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">No saved addresses yet.</p>
                  <p className="text-sm text-gray-400 mt-1">Add an address to speed up checkout.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedAddresses.map((addr) => (
                    <div key={addr.id} className={`border rounded-2xl p-5 ${addr.isDefault ? 'border-black bg-gray-50' : 'border-gray-200'}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 bg-gray-200 rounded-full text-gray-700">{addr.label}</span>
                            {addr.isDefault && (
                              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 bg-black text-white rounded-full flex items-center gap-1">
                                <Check className="w-3 h-3" /> Default
                              </span>
                            )}
                          </div>
                          <p className="font-bold text-black">{addr.recipientName}</p>
                          <p className="text-sm text-gray-600 mt-1">{addr.phone}</p>
                          <p className="text-sm text-gray-600">{addr.addressLine}, {addr.city} {addr.postcode}, {addr.country}</p>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                          <button onClick={() => handleOpenAddressForm(addr)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => { deleteSavedAddress(addr.id); showToast('Address removed'); }} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {!addr.isDefault && (
                        <button onClick={() => { setDefaultAddress(addr.id); showToast('Default address updated!'); }}
                          className="mt-3 text-xs font-bold text-gray-500 hover:text-black underline underline-offset-4 transition-colors">
                          Set as Default
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ── Earned Rewards ── */}
          {activeTab === 'rewards' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <h1 className="text-2xl font-display font-bold text-black mb-8">Earned Rewards</h1>

              {/* Points summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
                {[
                  { icon: Zap, label: 'Lucky Points', value: luckyPoints, desc: 'Earn by unboxing' },
                  { icon: Gift, label: 'Vouchers', value: vouchers, desc: 'Redeemable coupons' },
                  { icon: Star, label: 'Stars', value: stars, desc: 'Loyalty programme' },
                ].map(({ icon: Icon, label, value, desc }) => (
                  <div key={label} className="bg-gray-50 border border-gray-100 rounded-2xl p-5 text-center">
                    <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center mx-auto mb-3">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <p className="text-3xl font-display font-bold text-black">{value}</p>
                    <p className="text-sm font-bold text-black mt-1">{label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                  </div>
                ))}
              </div>

              {/* How to earn */}
              <div className="border border-gray-100 rounded-2xl p-6">
                <h3 className="font-bold text-black mb-4">How to Earn Rewards</h3>
                <div className="space-y-3">
                  {[
                    { action: 'Unbox a blind box', points: '+10 Lucky Points' },
                    { action: 'Complete your collection', points: '+50 Stars' },
                    { action: 'Get a Secret rarity', points: '+25 Lucky Points' },
                    { action: 'First purchase', points: '+20 Stars' },
                    { action: 'Refer a friend', points: '+1 Voucher' },
                  ].map(({ action, points }) => (
                    <div key={action} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                      <span className="text-sm text-gray-700 font-medium">{action}</span>
                      <span className="text-sm font-bold text-[#5ecfcf]">{points}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-4">Lucky Points and Stars are calculated from your activity. Referral vouchers are coming soon.</p>
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
