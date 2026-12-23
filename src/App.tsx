import { useEffect, useRef, lazy, Suspense, type ReactNode } from 'react';
import { AccessoriesProvider } from './context/AccessoriesContext';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import ToastContainer from './components/Toast';

// Lazy-loaded pages — each page only downloads when first visited
const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const CharacterDetail = lazy(() => import('./pages/CharacterDetail'));
const Collection = lazy(() => import('./pages/Collection'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Category = lazy(() => import('./pages/Category'));
const PhoneCase = lazy(() => import('./pages/PhoneCase'));
const Keychain = lazy(() => import('./pages/Keychain'));
const AccessoryDetail = lazy(() => import('./pages/AccessoryDetail'));
const AboutUs = lazy(() => import('./pages/AboutUs'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Profile = lazy(() => import('./pages/Profile'));
const Unboxing = lazy(() => import('./pages/Unboxing'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const NotFound = lazy(() => import('./pages/NotFound'));

import { auth } from './firebaseApp';
import { useStore } from './store/useStore';
import { storeUserFromFirebase } from './lib/sessionFromFirebase';
import { loadUserData, saveUserData } from './lib/firestoreService';
import { checkIsAdmin } from './lib/adminService';
import { withCurrentIds } from './lib/seriesIds';
import { getSeriesOverrides } from './lib/productsService';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ProductOverrideSync() {
  useEffect(() => {
    getSeriesOverrides().then(overrides => useStore.getState().setSeriesOverrides(overrides));
  }, []);
  return null;
}

function FirebaseAuthSync() {
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveErrorShownRef = useRef(false);
  const didAutoRedirect = useRef(false);
  // The user whose cloud data has been loaded. Nothing is saved before that, because
  // the still-empty local state would overwrite their orders in the cloud.
  const loadedUidRef = useRef<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const scheduleSave = () => {
      const uid = useStore.getState().user?.uid;
      if (!uid || loadedUidRef.current !== uid) return;

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(async () => {
        const s = useStore.getState();
        if (!s.user?.uid || loadedUidRef.current !== s.user.uid) return;
        const saved = await saveUserData(s.user.uid, {
          profile: {
            name: s.user.name,
            email: s.user.email,
            phone: s.user.phone,
            gender: s.user.gender,
            address: s.user.address,
            country: s.user.country,
          },
          orders: s.orders,
          accessoryOrders: s.accessoryOrders,
          collection: s.collection,
          wishlist: s.wishlist,
          characterWishlist: s.characterWishlist,
          accessoryWishlist: s.accessoryWishlist,
          savedAddresses: s.savedAddresses,
          cart: s.cart,
          accessoryCart: s.accessoryCart,
        });
        if (!saved && !saveErrorShownRef.current) {
          saveErrorShownRef.current = true;
          useStore.getState().showToast('Changes saved locally — cloud sync unavailable.', 'error');
        }
        if (saved) saveErrorShownRef.current = false;
      }, 800);
    };

    const authFallback = setTimeout(() => {
      if (!useStore.getState().authReady) useStore.getState().setAuthReady();
    }, 5000);

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      loadedUidRef.current = null;
      if (firebaseUser) {
        // True once a different account has signed in (or this one signed out) while we were waiting
        const isStale = () => auth.currentUser?.uid !== firebaseUser.uid;
        const fromFb = storeUserFromFirebase(firebaseUser);
        const prev = useStore.getState().user;

        useStore.getState().login({
          ...fromFb,
          name: fromFb.name || prev?.name || 'Member',
          email: fromFb.email || prev?.email || '',
          phone: fromFb.phone || prev?.phone || '',
          gender: prev?.gender || '',
          address: prev?.address || '',
          country: fromFb.country || prev?.country || '',
        });

        // Check admin role
        const adminStatus = await checkIsAdmin(firebaseUser.uid, firebaseUser.email ?? '');
        if (isStale()) return;
        useStore.getState().setAdmin(adminStatus);
        useStore.getState().setAuthReady();

        // Auto-redirect admin to dashboard on first login only (not on every page refresh)
        if (adminStatus && !didAutoRedirect.current) {
          didAutoRedirect.current = true;
          if (!window.location.pathname.startsWith('/admin')) {
            navigate('/admin');
          }
        }

        // Load cloud data and merge into local store
        const loaded = await loadUserData(firebaseUser.uid);
        if (isStale()) return;
        if (!loaded.ok) {
          useStore.getState().showToast('Could not load your saved data. Reload the page to try again; changes stay on this device until then.', 'error');
          return;
        }
        const cloudData = loaded.data && withCurrentIds(loaded.data);
        if (cloudData) {
          const store = useStore.getState();
          useStore.setState({
            orders: cloudData.orders?.length ? cloudData.orders : store.orders,
            accessoryOrders: cloudData.accessoryOrders?.length ? cloudData.accessoryOrders : store.accessoryOrders,
            collection: cloudData.collection?.length ? cloudData.collection : store.collection,
            wishlist: cloudData.wishlist?.length ? cloudData.wishlist : store.wishlist,
            characterWishlist: cloudData.characterWishlist?.length ? cloudData.characterWishlist : store.characterWishlist,
            accessoryWishlist: cloudData.accessoryWishlist?.length ? cloudData.accessoryWishlist : store.accessoryWishlist,
            savedAddresses: cloudData.savedAddresses?.length ? cloudData.savedAddresses : store.savedAddresses,
            cart: store.cart.length ? store.cart : (cloudData.cart ?? []),
            accessoryCart: store.accessoryCart.length ? store.accessoryCart : (cloudData.accessoryCart ?? []),
          });

          if (cloudData.profile) {
            useStore.getState().updateProfile({
              name: cloudData.profile.name || fromFb.name,
              phone: cloudData.profile.phone || '',
              gender: cloudData.profile.gender || '',
              address: cloudData.profile.address || '',
              country: cloudData.profile.country || fromFb.country || '',
            });
          }
        }
        loadedUidRef.current = firebaseUser.uid;
        scheduleSave();
      } else {
        // Clear the account that was signed in. A visitor who never signed in keeps their cart.
        if (useStore.getState().user) useStore.getState().logout();
        useStore.getState().setAuthReady();
      }
    });

    // Zustand subscriber — debounced Firestore sync after any state change
    const unsubStore = useStore.subscribe(scheduleSave);

    return () => {
      clearTimeout(authFallback);
      unsubAuth();
      unsubStore();
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  return null;
}

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-stone-800" />
    </div>
  );
}

/** Shows a message instead of a blank page, and recovers when the visitor opens another page. */
function PageErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary
      key={pathname}
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-lg font-bold">This page could not load.</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-full bg-black px-6 py-3 text-sm font-bold text-white"
          >
            Reload
          </button>
        </div>
      }
    >
      {children}
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <AccessoriesProvider>
    <Router>
      <ScrollToTop />
      <FirebaseAuthSync />
      <ProductOverrideSync />
      <Routes>
        {/* Admin — own full-screen layout, no Navbar/Footer */}
        <Route
          path="/admin/*"
          element={
            <PageErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <AdminLayout />
              </Suspense>
            </PageErrorBoundary>
          }
        />

        {/* Public — with Navbar + Footer */}
        <Route
          path="/*"
          element={
            <div className="relative z-0 flex min-h-screen flex-col text-stone-900">
              <div className="page-atmosphere" aria-hidden />
              <Navbar />
              <main className="relative z-10 flex w-full flex-1 flex-col">
                <PageErrorBoundary>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/product" element={<Shop />} />
                      <Route path="/product/:id" element={<ProductDetail />} />
                      <Route path="/character/:id" element={<CharacterDetail />} />
                      <Route path="/collection" element={<Collection />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/order-confirmation" element={<OrderConfirmation />} />
                      <Route path="/category" element={<Category />} />
                      <Route path="/category/phone-case/:id" element={<AccessoryDetail kind="phone-case" />} />
                      <Route path="/category/phone-case" element={<PhoneCase />} />
                      <Route path="/category/keychain/:id" element={<AccessoryDetail kind="keychain" />} />
                      <Route path="/category/keychain" element={<Keychain />} />
                      <Route path="/about-us" element={<AboutUs />} />
                      <Route path="/wishlist" element={<Wishlist />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/unboxing" element={<Unboxing />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </PageErrorBoundary>
              </main>
              <Footer />
              <ToastContainer />
            </div>
          }
        />
      </Routes>
    </Router>
    </AccessoriesProvider>
  );
}
