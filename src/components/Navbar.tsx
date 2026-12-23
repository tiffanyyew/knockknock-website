import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Heart, User, Menu, X, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/useStore';
import AuthModal from './AuthModal';
import { motion, AnimatePresence } from 'motion/react';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Product', to: '/product' },
  { label: 'Category', to: '/category' },
  { label: 'Collection', to: '/collection' },
  { label: 'Unboxing', to: '/unboxing' },
  { label: 'About Us', to: '/about-us' },
];

const DIAMOND_BG = {
  backgroundImage: [
    'repeating-linear-gradient(45deg,rgba(255,255,255,0.025) 0px,rgba(255,255,255,0.025) 1px,transparent 1px,transparent 50%)',
    'repeating-linear-gradient(-45deg,rgba(255,255,255,0.025) 0px,rgba(255,255,255,0.025) 1px,transparent 1px,transparent 50%)',
  ].join(','),
  backgroundSize: '28px 28px',
};

export default function Navbar() {
  const cart = useStore((state) => state.cart);
  const accessoryCart = useStore((state) => state.accessoryCart);
  const wishlist = useStore((state) => state.wishlist);
  const characterWishlist = useStore((state) => state.characterWishlist);
  const accessoryWishlist = useStore((state) => state.accessoryWishlist);
  const user = useStore((state) => state.user);
  const isAdmin = useStore((state) => state.isAdmin);
  const cartCount = [...cart, ...accessoryCart].reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlist.length + characterWishlist.length + accessoryWishlist.length;
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMobileMenuOpen]);

  const handleUserClick = () => {
    if (user) navigate('/profile');
    else setIsAuthModalOpen(true);
  };

  return (
    <>
      {/* ── Top accent line ────────────────────────────────── */}
      <div className="fixed top-0 left-0 right-0 z-[51] h-[2px] bg-gradient-to-r from-transparent via-[#85e0e0]/55 to-transparent" />

      {/* ── Main navbar ────────────────────────────────────── */}
      <nav className="fixed top-[2px] left-0 right-0 z-50 border-b border-stone-200/50 bg-[color-mix(in_srgb,_rgb(250_249_247)_75%,_transparent)] backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-[color-mix(in_srgb,_rgb(250_249_247)_60%,_transparent)]">
        <div className="layout-prose flex h-[4.25rem] max-w-full items-center justify-between px-5 md:h-[4.5rem] md:px-6">

          {/* Logo */}
          <Link to="/" className="flex items-start leading-none">
            <span className="font-logo text-[1.35rem] sm:text-[1.6rem] font-bold tracking-wide" style={{ color: '#85e0e0' }}>
              KNOCKKNOCK
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden items-center gap-7 md:flex lg:gap-9">
            {NAV_LINKS.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative pb-0.5 text-[12.5px] font-semibold tracking-wide transition-colors hover:text-stone-950 ${
                    isActive ? 'text-stone-950' : 'text-stone-500'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-[#85e0e0]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right icons */}
          <div className="flex items-center gap-4 md:gap-5">
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden md:flex items-center gap-1.5 rounded-full border border-[#85e0e0]/30 bg-[#85e0e0]/8 px-3 py-1.5 text-[11px] font-bold text-[#85e0e0] transition-all hover:bg-[#85e0e0]/15"
                aria-label="Admin"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            <Link
              to="/wishlist"
              className="relative p-2.5 text-stone-500 transition-colors hover:text-stone-950"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-stone-900 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {user ? (
              <button
                type="button"
                onClick={handleUserClick}
                className="hidden md:flex items-center gap-2 rounded-full border border-stone-200 bg-white/80 px-3 py-1.5 text-[12px] font-semibold text-stone-700 transition-all hover:border-[#85e0e0]/60 hover:bg-[#85e0e0]/8 hover:text-stone-900"
                aria-label="Account"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#85e0e0]/25 text-[10px] font-bold text-[#2d7a7a]">
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </span>
                Hi, {user.name?.split(' ')[0] || 'there'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleUserClick}
                className="hidden md:flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-[12px] font-semibold text-stone-500 transition-all hover:border-stone-400 hover:text-stone-900"
                aria-label="Sign in"
              >
                <User className="w-3.5 h-3.5" />
                Sign in
              </button>
            )}
            {/* Mobile: keep plain icon */}
            <button
              type="button"
              onClick={handleUserClick}
              className="relative p-2.5 text-stone-500 transition-colors hover:text-stone-950 md:hidden"
              aria-label={user ? 'Account' : 'Sign in'}
            >
              <User className="w-[18px] h-[18px]" />
              {user && (
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#5ecfcf] ring-2 ring-white" />
              )}
            </button>

            <Link
              to="/cart"
              className="relative p-2.5 text-stone-500 transition-colors hover:text-stone-950"
              aria-label="Cart"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-stone-900 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Hamburger */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-950 md:hidden"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile menu ────────────────────────────────────── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 z-40 flex w-72 max-w-[85vw] flex-col bg-[#0c0c0a] text-white shadow-2xl md:hidden"
              style={DIAMOND_BG}
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent to-[#0c0c0a]/70" aria-hidden />

              {/* Drawer header */}
              <div className="relative z-10 flex items-center justify-between border-b border-white/[0.07] px-6 py-5">
                <div className="flex flex-col leading-none">
                  <span className="font-logo text-xl font-bold tracking-wide" style={{ color: '#85e0e0' }}>
                    KNOCKKNOCK
                  </span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 hover:bg-white/8 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Drawer body */}
              <div className="relative z-10 flex-1 overflow-y-auto px-4 py-6">

                {/* User greeting */}
                {user ? (
                  <div className="mb-6 rounded-xl border border-white/[0.07] bg-white/[0.04] px-4 py-3 flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#85e0e0]/20 text-sm font-bold text-[#85e0e0]">
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-white/30">Hello,</p>
                      <p className="mt-0.5 text-sm font-bold text-white truncate">{user.name?.split(' ')[0] || 'there'} 👋</p>
                    </div>
                  </div>
                ) : (
                  <div className="mb-6 rounded-xl border border-white/[0.07] bg-white/[0.04] px-4 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-white/30">Welcome</p>
                    <p className="mt-1 text-sm font-semibold text-white/60">Sign in to your collection</p>
                  </div>
                )}

                {/* Nav links */}
                <nav className="space-y-0.5">
                  {NAV_LINKS.map((item, i) => {
                    const isActive = location.pathname === item.to;
                    return (
                      <motion.div
                        key={item.to}
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04, duration: 0.25 }}
                      >
                        <Link
                          to={item.to}
                          className={`flex items-center justify-between rounded-xl px-4 py-3 text-[14px] font-semibold transition-colors ${
                            isActive
                              ? 'bg-[#85e0e0]/10 text-[#85e0e0]'
                              : 'text-white/60 hover:bg-white/[0.06] hover:text-white'
                          }`}
                        >
                          {item.label}
                          {isActive && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#85e0e0]" />
                          )}
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>

                {/* Bottom actions */}
                <div className="mt-6 space-y-0.5 border-t border-white/[0.07] pt-6">
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-semibold text-[#85e0e0] hover:bg-[#85e0e0]/10 transition-colors"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Panel
                    </Link>
                  )}
                  {user ? (
                    <Link
                      to="/profile"
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-semibold text-white/60 hover:bg-white/[0.06] hover:text-white transition-colors"
                    >
                      <User className="h-4 w-4" />
                      My Profile
                    </Link>
                  ) : (
                    <button
                      onClick={() => { setIsMobileMenuOpen(false); setIsAuthModalOpen(true); }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#85e0e0]/12 border border-[#85e0e0]/20 px-4 py-3 text-[13px] font-bold text-[#85e0e0] hover:bg-[#85e0e0]/20 transition-colors"
                    >
                      <User className="h-4 w-4" />
                      Sign In / Sign Up
                    </button>
                  )}
                </div>
              </div>

              {/* Drawer footer */}
              <div className="relative z-10 border-t border-white/[0.07] px-6 py-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/18 text-center">
                  Akar Budaya · Malaysian Heritage
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  );
}
