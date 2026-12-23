import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronDown } from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  sendEmailVerification,
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { useStore } from '../store/useStore';
import { formatFirebaseAuthError } from '../lib/firebaseAuthErrors';
import { auth } from '../firebaseApp';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'signup';
}

const COUNTRIES = [
  { code: 'MY', name: 'Malaysia', flag: 'https://flagcdn.com/w20/my.png' },
  { code: 'SG', name: 'Singapore', flag: 'https://flagcdn.com/w20/sg.png' },
  { code: 'ID', name: 'Indonesia', flag: 'https://flagcdn.com/w20/id.png' },
  { code: 'TH', name: 'Thailand', flag: 'https://flagcdn.com/w20/th.png' },
  { code: 'CN', name: 'China', flag: 'https://flagcdn.com/w20/cn.png' },
  { code: 'US', name: 'United States', flag: 'https://flagcdn.com/w20/us.png' },
];

const BATIK_BG = {
  backgroundImage: "url('/batik-tile-dark.svg')",
  backgroundSize: '72px 72px',
  backgroundRepeat: 'repeat' as const,
};

const inputCls =
  'w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 transition-all focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10';

export default function AuthModal({ isOpen, onClose, defaultTab = 'signup' }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>(defaultTab);
  const [view, setView] = useState<'auth' | 'reset'>('auth');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const { login, showToast } = useStore();

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(defaultTab);
    setError(null);
    setLoading(false);
    setView('auth');
    setResetSent(false);
  }, [isOpen]);

  // Clear all input fields when the modal is closed
  useEffect(() => {
    if (isOpen) return;
    setEmail('');
    setPassword('');
    setDisplayName('');
  }, [isOpen]);

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError('Enter your email address first.'); return; }
    setLoading(true);
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSent(true);
    } catch (err: unknown) {
      // Same answer whether or not the account exists, so nobody can probe for registered emails
      if (err instanceof FirebaseError && err.code === 'auth/user-not-found') {
        setResetSent(true);
      } else {
        setError(formatFirebaseAuthError(err, false));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) { setError('Please enter email and password.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setError(null);
    setLoading(true);
    try {
      if (activeTab === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const name = displayName.trim() || trimmedEmail.split('@')[0] || 'Member';
        try { await updateProfile(cred.user, { displayName: name }); } catch { /* optional */ }
        try { await sendEmailVerification(cred.user); } catch { /* non-blocking */ }
        login({ uid: cred.user.uid, name, email: cred.user.email ?? trimmedEmail, phone: '', gender: '', address: '', country: selectedCountry.name });
        onClose(); setEmail(''); setPassword(''); setDisplayName('');
        showToast('Account created! Check your email to verify your account.', 'success');
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        const u = cred.user;
        login({ uid: u.uid, name: u.displayName || u.email?.split('@')[0] || 'Member', email: u.email || trimmedEmail, phone: u.phoneNumber || '', gender: '', address: '', country: 'Malaysia' });
        onClose(); setEmail(''); setPassword('');
      }
    } catch (err: unknown) {
      setError(formatFirebaseAuthError(err, activeTab === 'signup'));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 16 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex w-full max-w-[800px] overflow-hidden rounded-3xl shadow-2xl max-h-[calc(100dvh-2rem)]"
        >

          {/* ── Left brand panel ─────────────────────────────── */}
          <div
            className="relative hidden flex-col justify-between bg-[#0c0c0a] p-10 md:flex md:w-[42%]"
            style={BATIK_BG}
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c0c0a]/70 via-[#0c0c0a]/20 to-[#0c0c0a]/85" aria-hidden />

            {/* Top: Logo + intro */}
            <div className="relative z-10 space-y-4">
              <div>
                <span className="font-logo text-2xl font-bold tracking-wide" style={{ color: '#85e0e0' }}>
                  KNOCKKNOCK
                </span>
              </div>

              <p className="text-[13.5px] leading-relaxed text-white/55 max-w-[220px]">
                Malaysia's first blind box collectible brand — rooted in Nusantara art, crafted for a new generation of collectors.
              </p>

              {/* Feature highlights */}
              <div className="space-y-3 pt-2">
                {[
                  { icon: '◈', label: 'Blind box', desc: 'Every box hides a surprise character' },
                  { icon: '◉', label: 'Heritage art', desc: 'Batik, wayang, keris & more' },
                  { icon: '◎', label: 'Collect & complete', desc: 'Common · Rare · Secret rarities' },
                ].map(({ icon, label, desc }) => (
                  <div key={label} className="flex items-start gap-3">
                    <span className="mt-0.5 text-[#85e0e0]/70 text-base leading-none">{icon}</span>
                    <div>
                      <p className="text-[11px] font-bold text-white/75 tracking-wide">{label}</p>
                      <p className="text-[10.5px] text-white/35 leading-snug">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom: quote */}
            <div className="relative z-10">
              <div className="h-px w-8 bg-[#85e0e0]/30 mb-5" />
              <p className="font-serif text-[1.4rem] italic leading-[1.3] text-white/70">
                "Collect the<br />soul of<br />Malaysia."
              </p>
              <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.5em] text-white/20">
                Akar Budaya · Warisan Nusantara
              </p>
            </div>
          </div>

          {/* ── Right form panel ─────────────────────────────── */}
          <div className="relative flex flex-1 flex-col justify-center bg-white px-6 py-8 overflow-y-auto md:px-10 md:py-10">

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-800"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            {/* ── Reset Password View ── */}
            {view === 'reset' && (
              <div className="w-full max-w-sm mx-auto">
                <button
                  onClick={() => { setView('auth'); setError(null); setResetSent(false); }}
                  className="mb-6 flex items-center gap-1 text-xs font-bold text-stone-400 transition-colors hover:text-stone-800"
                >
                  ← Back
                </button>
                <h2 className="font-display text-2xl font-bold text-stone-900">Reset password</h2>
                <p className="mt-1.5 text-[13px] text-stone-500">We'll send a reset link to your inbox.</p>

                {resetSent ? (
                  <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
                    <p className="font-bold text-green-700">Check your email</p>
                    <p className="mt-1 text-sm text-green-600">If that address has an account, a reset link is on its way.</p>
                    <button
                      onClick={() => { setView('auth'); setResetSent(false); }}
                      className="mt-4 text-sm font-bold text-stone-800 underline"
                    >
                      Back to login
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handlePasswordReset} className="mt-8 space-y-4">
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="Your email address"
                      required
                      className={inputCls}
                    />
                    {error && <p className="text-xs text-red-600">{error}</p>}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-stone-900 py-3.5 text-sm font-bold text-white transition-colors hover:bg-stone-700 disabled:opacity-50"
                    >
                      {loading ? 'Sending…' : 'Send reset link'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* ── Auth View ── */}
            {view === 'auth' && (
              <div className="w-full max-w-sm mx-auto">

                {/* Heading */}
                <div className="mb-7">
                  <h2 className="font-display text-2xl font-bold text-stone-900">
                    {activeTab === 'signup' ? 'Create account' : 'Welcome back'}
                  </h2>
                  <p className="mt-1 text-[13px] text-stone-500">
                    {activeTab === 'signup'
                      ? 'Start your KNOCK collection today.'
                      : 'Sign in to your collection.'}
                  </p>
                </div>

                {/* Tab switcher — underline style */}
                <div className="mb-7 flex gap-6 border-b border-stone-100">
                  {(['signup', 'login'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`-mb-px pb-3 text-sm font-bold transition-all border-b-2 ${
                        activeTab === tab
                          ? 'border-stone-900 text-stone-900'
                          : 'border-transparent text-stone-400 hover:text-stone-600'
                      }`}
                    >
                      {tab === 'signup' ? 'Sign up' : 'Log in'}
                    </button>
                  ))}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-3">

                  {/* Country — signup only */}
                  {activeTab === 'signup' && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsCountryOpen(!isCountryOpen)}
                        className="flex w-full items-center rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm transition-all hover:border-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                      >
                        <img src={selectedCountry.flag} alt="" className="mr-3 h-4 w-5 rounded-sm object-cover" />
                        <span className="flex-1 text-left text-stone-800">{selectedCountry.name}</span>
                        <ChevronDown className={`h-4 w-4 text-stone-400 transition-transform ${isCountryOpen ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence>
                        {isCountryOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="absolute left-0 right-0 top-full z-20 mt-1.5 max-h-52 overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-xl"
                          >
                            {COUNTRIES.map((c) => (
                              <button
                                key={c.code}
                                type="button"
                                onClick={() => { setSelectedCountry(c); setIsCountryOpen(false); }}
                                className="flex w-full items-center px-4 py-3 text-sm text-stone-800 transition-colors hover:bg-stone-50"
                              >
                                <img src={c.flag} alt="" className="mr-3 h-4 w-5 rounded-sm object-cover" />
                                {c.name}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Display name — signup only */}
                  {activeTab === 'signup' && (
                    <input
                      type="text"
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="Display name (optional)"
                      autoComplete="name"
                      className={inputCls}
                    />
                  )}

                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Email"
                    autoComplete="email"
                    required
                    className={inputCls}
                  />

                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Password (min. 6 characters)"
                    autoComplete={activeTab === 'login' ? 'current-password' : 'new-password'}
                    required
                    minLength={6}
                    className={inputCls}
                  />

                  {/* Error */}
                  {error && (
                    <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-600" role="alert">
                      {error}
                    </p>
                  )}

                  {/* Forgot password */}
                  {activeTab === 'login' && (
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() => { setView('reset'); setError(null); }}
                        className="text-xs text-stone-400 underline underline-offset-2 transition-colors hover:text-stone-700"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-stone-900 py-3.5 text-sm font-bold text-white transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-55 mt-1"
                  >
                    {loading
                      ? 'Please wait…'
                      : activeTab === 'signup'
                        ? 'Create account'
                        : 'Log in'}
                  </button>
                </form>

                {/* Switch hint */}
                <p className="mt-5 text-center text-xs text-stone-400">
                  {activeTab === 'signup' ? 'Already have an account? ' : "Don't have an account? "}
                  <button
                    type="button"
                    onClick={() => setActiveTab(activeTab === 'signup' ? 'login' : 'signup')}
                    className="font-bold text-stone-700 underline underline-offset-2 hover:text-stone-900"
                  >
                    {activeTab === 'signup' ? 'Log in' : 'Sign up'}
                  </button>
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
