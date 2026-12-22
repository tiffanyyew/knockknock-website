import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { useStore } from '../store/useStore';
import { syncUnboxToGlobal } from '../lib/adminService';
import { useProducts } from '../hooks/useProducts';
import { motion, AnimatePresence } from 'motion/react';
import { PackageOpen, Sparkles, X } from 'lucide-react';
import FadeImg from '../components/FadeImg';

export default function Unboxing() {
  const products = useProducts();
  const navigate = useNavigate();
  const { orders, unboxItem, showToast } = useStore();
  
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [unboxingState, setUnboxingState] = useState<'idle' | 'shaking' | 'opening' | 'revealed'>('idle');
  const [revealedCharacter, setRevealedCharacter] = useState<any>(null);
  const timer1Ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timer2Ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timer3Ref = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Filter orders that are ready to unbox
  const toUnbox = orders.filter(order => order.status === 'to-unbox');
  const unboxed = orders.filter(order => order.status === 'unboxed');

  const handleStartUnbox = (orderId: string, seriesId: string) => {
    const series = products.find(p => p.id === seriesId);
    if (!series) return;

    const order = orders.find(o => o.id === orderId);
    let selectedChar = order?.preassignedCharacterId
      ? series.characters.find(c => c.id === order.preassignedCharacterId)
      : undefined;

    // Fallback: random draw for single pulls
    if (!selectedChar) {
      const rand = Math.random();
      const secrets = series.characters.filter(c => c.rarity === 'Secret');
      const rares   = series.characters.filter(c => c.rarity === 'Rare');
      const commons = series.characters.filter(c => c.rarity === 'Common');
      if (rand > 0.95 && secrets.length > 0) {
        selectedChar = secrets[Math.floor(Math.random() * secrets.length)];
      } else if (rand > 0.7 && rares.length > 0) {
        selectedChar = rares[Math.floor(Math.random() * rares.length)];
      } else if (commons.length > 0) {
        selectedChar = commons[Math.floor(Math.random() * commons.length)];
      } else {
        selectedChar = series.characters[Math.floor(Math.random() * series.characters.length)];
      }
    }

    if (!selectedChar) return;

    setActiveOrderId(orderId);
    setUnboxingState('shaking');
    setRevealedCharacter(selectedChar);
    const char = selectedChar;

    timer1Ref.current = setTimeout(() => {
      setUnboxingState('opening');
      timer2Ref.current = setTimeout(() => {
        setUnboxingState('revealed');
        unboxItem(orderId, char.id);
        syncUnboxToGlobal(orderId, char.id);
        showToast(`You got ${char.name}! (${char.rarity})`, char.rarity === 'Secret' ? 'success' : 'info');
        timer3Ref.current = setTimeout(() => {
          confetti({
            particleCount: char.rarity === 'Secret' ? 200 : char.rarity === 'Rare' ? 100 : 50,
            spread: char.rarity === 'Secret' ? 120 : char.rarity === 'Rare' ? 80 : 55,
            origin: { y: 0.5 },
            colors: char.rarity === 'Secret'
              ? ['#a855f7', '#ec4899', '#fbbf24', '#ffffff']
              : char.rarity === 'Rare'
              ? ['#85e0e0', '#fbbf24', '#ffffff']
              : ['#85e0e0', '#a8d8a8', '#d4e8d4', '#ffffff'],
          });
        }, 400);
      }, 1500);
    }, 2000);
  };

  const handleClose = () => {
    if (timer1Ref.current) clearTimeout(timer1Ref.current);
    if (timer2Ref.current) clearTimeout(timer2Ref.current);
    if (timer3Ref.current) clearTimeout(timer3Ref.current);
    setUnboxingState('idle');
    setActiveOrderId(null);
    setRevealedCharacter(null);
  };

  return (
    <div className="min-h-screen pt-28 pb-24 px-6 bg-[#18181a] text-white">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-[#85e0e0]/60 mb-2">My Orders</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
            Unboxing Room
          </h1>
          <div className="mt-4 h-px w-12 bg-[#85e0e0]" />
        </div>

        {toUnbox.length === 0 && unboxed.length === 0 ? (
          <div className="text-center py-24 bg-white/[0.06] rounded-3xl border border-white/10">
            <PackageOpen className="w-14 h-14 text-white/20 mx-auto mb-5" />
            <h2 className="text-xl font-bold text-white/70 mb-2">No boxes to open</h2>
            <p className="text-white/35 text-sm mb-8">Head to the shop to get your first blind box.</p>
            <Link to="/product" className="inline-block bg-[#85e0e0] text-stone-900 px-8 py-3 rounded-full text-sm font-bold hover:bg-white transition-colors">
              Go to Shop
            </Link>
          </div>
        ) : (
          <div className="space-y-14">
            {/* Ready to Unbox */}
            {toUnbox.length > 0 && (
              <section>
                <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#85e0e0]/70 mb-6 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#85e0e0]" />
                  Ready to Open · {toUnbox.length}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {toUnbox.map((order) => {
                    const series = products.find(p => p.id === order.seriesId);
                    if (!series) return null;
                    return (
                      <motion.div
                        key={order.id}
                        whileHover={{ y: -6 }}
                        className="bg-white/[0.07] border border-white/10 rounded-2xl overflow-hidden hover:border-[#85e0e0]/40 hover:bg-white/[0.10] transition-all cursor-pointer group"
                        onClick={() => handleStartUnbox(order.id, order.seriesId)}
                      >
                        <div className="aspect-square w-full overflow-hidden bg-white/[0.04]">
                          <FadeImg
                            src={series.image}
                            alt={series.name}
                            variant="dark"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="p-4">
                          <h3 className="font-bold text-sm text-white mb-0.5 truncate">{series.name}</h3>
                          <p className="text-[11px] text-white/35 mb-3">#{order.id.toUpperCase()}</p>
                          <button className="w-full py-2.5 bg-[#85e0e0] text-stone-900 font-bold text-xs rounded-xl hover:bg-white transition-colors">
                            OPEN NOW
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Previously Unboxed */}
            {unboxed.length > 0 && (
              <section>
                <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/30 mb-6">
                  Opened · {unboxed.length}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {unboxed.map((order) => {
                    const series = products.find(p => p.id === order.seriesId);
                    const character = series?.characters.find(c => c.id === order.characterId);
                    if (!series || !character) return null;
                    return (
                      <div key={order.id} className="bg-white/[0.06] border border-white/8 rounded-xl overflow-hidden">
                        <div className="aspect-square w-full overflow-hidden bg-white/[0.04]">
                          <FadeImg
                            src={character.image}
                            alt={character.name}
                            variant="dark"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-3">
                          <h3 className="font-bold text-xs text-white/80 truncate">{character.name}</h3>
                          <p className="text-[10px] text-white/35 truncate">{series.name}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Fullscreen Unboxing Animation Modal */}
      <AnimatePresence>
        {unboxingState !== 'idle' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/95 backdrop-blur-xl"
          >
            {/* Close Button (visible from shaking onward so user can always exit) */}
            {(unboxingState === 'shaking' || unboxingState === 'opening' || unboxingState === 'revealed') && (
              <button 
                onClick={handleClose}
                className="absolute top-8 right-8 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors text-white z-50"
              >
                <X className="w-6 h-6" />
              </button>
            )}

            {/* Shaking Box */}
            {(unboxingState === 'shaking' || unboxingState === 'opening') && (
              <motion.div
                animate={
                  unboxingState === 'shaking' 
                    ? { 
                        rotate: [0, -10, 10, -10, 10, 0],
                        scale: [1, 1.1, 1.1, 1.1, 1.1, 1],
                      } 
                    : {
                        scale: [1.1, 0],
                        opacity: [1, 0],
                        rotate: 180
                      }
                }
                transition={
                  unboxingState === 'shaking'
                    ? { duration: 0.5, repeat: Infinity, repeatType: "reverse" }
                    : { duration: 0.8, ease: "easeInOut" }
                }
                className="relative"
              >
                <PackageOpen className="w-48 h-48 text-[#85e0e0] drop-shadow-[0_0_30px_rgba(133,224,224,0.5)]" />
                
                {/* Light bursts during opening */}
                {unboxingState === 'opening' && (
                  <motion.div
                    initial={{ scale: 0, opacity: 1 }}
                    animate={{ scale: 5, opacity: 0 }}
                    transition={{ duration: 1 }}
                    className="absolute inset-0 bg-white rounded-full blur-3xl mix-blend-overlay"
                  />
                )}
              </motion.div>
            )}

            {/* Revealed Card */}
            {unboxingState === 'revealed' && revealedCharacter && (
              <motion.div
                initial={{ scale: 0.5, opacity: 0, rotateY: 180 }}
                animate={{ scale: 1, opacity: 1, rotateY: 0 }}
                transition={{ type: "spring", damping: 15, stiffness: 100, duration: 1 }}
                className="relative perspective-1000"
              >
                {/* Premium Card Design */}
                <div 
                  className="w-72 sm:w-80 md:w-96 aspect-[2.5/3.5] rounded-3xl p-1 relative overflow-hidden group"
                  style={{
                    background: `linear-gradient(135deg, ${revealedCharacter.color}40, transparent, ${revealedCharacter.color}80)`
                  }}
                >
                  {/* Holographic foil effect */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-50 transition-opacity duration-700 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.3)_50%,transparent_75%)] bg-[length:250%_250%] animate-shimmer pointer-events-none" />
                  
                  <div className="absolute inset-[2px] bg-[#111] rounded-[22px] overflow-hidden flex flex-col">
                    {/* Rarity Badge */}
                    <div className="absolute top-4 right-4 z-10">
                      <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase shadow-lg backdrop-blur-md border ${
                        revealedCharacter.rarity === 'Secret' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-white/20' :
                        revealedCharacter.rarity === 'Rare' ? 'bg-gradient-to-r from-amber-200 to-yellow-400 text-black border-yellow-200/50' :
                        'bg-white/10 text-white border-white/10'
                      }`}>
                        {revealedCharacter.rarity}
                      </span>
                    </div>

                    {/* Image Area */}
                    <div className="flex-1 relative flex items-center justify-center p-8 bg-gradient-to-b from-transparent to-black/50">
                      <motion.img 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                        src={revealedCharacter.image} 
                        alt={revealedCharacter.name} 
                        className="w-full h-full object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.5)]" 
                      />
                      
                      {/* Glow behind character */}
                      <div 
                        className="absolute inset-0 opacity-20 blur-3xl -z-10"
                        style={{ backgroundColor: revealedCharacter.color }}
                      />
                    </div>

                    {/* Info Area */}
                    <div className="p-6 bg-black/80 backdrop-blur-md border-t border-white/10">
                      <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.7, duration: 0.5 }}
                      >
                        <h3 className="text-3xl font-display font-black text-white mb-2 tracking-tight">
                          {revealedCharacter.name}
                        </h3>
                        <p className="text-sm text-gray-400 leading-relaxed line-clamp-2">
                          {revealedCharacter.story}
                        </p>
                        <div className="flex gap-3 mt-4">
                          <Link
                            to="/collection"
                            onClick={handleClose}
                            className="flex-1 py-2.5 bg-[#85e0e0] text-black text-xs font-bold rounded-full text-center hover:bg-[#6bd6d6] transition-colors"
                          >
                            View Collection
                          </Link>
                          {toUnbox.length > 0 && (
                            <button
                              onClick={handleClose}
                              className="flex-1 py-2.5 bg-white/10 text-white text-xs font-bold rounded-full hover:bg-white/20 transition-colors"
                            >
                              Unbox Another
                            </button>
                          )}
                        </div>
                        <button
                          onClick={() => { handleClose(); navigate(-1); }}
                          className="w-full mt-2 py-2.5 text-white/40 text-xs font-semibold rounded-full hover:text-white/70 hover:bg-white/5 transition-colors"
                        >
                          ← Return
                        </button>
                      </motion.div>
                    </div>
                  </div>
                </div>

                {/* Confetti / Glow effects */}
                <div 
                  className="absolute -inset-20 blur-3xl opacity-20 -z-10 rounded-full"
                  style={{ backgroundColor: revealedCharacter.color }}
                />
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
