import { useState, Suspense, useMemo, useCallback, useRef, useEffect } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { Heart, ChevronRight, ChevronLeft, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store/useStore';
import { useProducts } from '../hooks/useProducts';
import { currentSeriesId } from '../lib/seriesIds';
import { useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Html, useProgress, ContactShadows } from '@react-three/drei';
import CircularGallery from '../components/CircularGallery';
import { NormalizedGLTFModel } from '../components/NormalizedGLTFModel';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { ModelCanvas } from '../components/ModelCanvas';
import * as THREE from 'three';

const modelError = (
  <div className="w-full h-full flex items-center justify-center bg-[#fafafa] rounded-3xl">
    <p className="text-gray-400 text-sm">Failed to load 3D model</p>
  </div>
);

function ModelLoader() {
  const { active, progress } = useProgress();
  return active ? (
    <Html center>
      <div className="text-gray-600 bg-white/90 px-4 py-2 rounded-lg text-sm font-medium shadow">
        Loading {Math.round(progress)}%
      </div>
    </Html>
  ) : null;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0, 1.5, 6);

function CameraReset({ charId }: { charId: string }) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    camera.position.copy(DEFAULT_CAM_POS);
    camera.lookAt(0, 0, 0);
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [charId, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enableZoom
      minDistance={1}
      maxDistance={2.5}
      autoRotate
      autoRotateSpeed={1}
      target={[0, 0, 0]}
    />
  );
}

const MODEL_MAP: Record<string, string> = {
  'c1-luna': '/models/web/luna.glb',
  'c2-stella': '/models/web/stella.glb',
  'c3-nova': '/models/web/nova.glb',
  'c4-aurora': '/models/web/aurora.glb',
  'c5-fern': '/models/web/keris.glb',
  'c6-rafflesia': '/models/web/dalang.glb',
};

function getModelUrl(charId: string): string | null {
  return MODEL_MAP[charId] ?? null;
}

const seriesDisplayName = (name: string) => name.replace(/^MOMO\s*[–—-]\s*/i, '');

export default function ProductDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [modelIndex, setModelIndex] = useState(0);
  const [storyIndex, setStoryIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isBoxModalOpen, setIsBoxModalOpen] = useState(false);
  const [selectedBoxes, setSelectedBoxes] = useState<number[]>([]);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const products = useProducts();
  const { addToCart, characterWishlist, toggleCharacterWishlist, wishlist, addToWishlist, removeFromWishlist, showToast } = useStore();
  const navigate = useNavigate();

  const product = products.find(p => p.id === currentSeriesId(id ?? '')) || products[0];
  const boxCount = product.characters.length;
  const currentChar = product.characters[modelIndex];
  const storyChar = product.characters[storyIndex];

  const galleryItems = useMemo(() => {
    const strip = product.galleryStrip ?? [
      { image: '/gallery-poster.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster2.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster3.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster4.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster5.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster6.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster7.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster8.webp', text: 'KNOCK KNOCK' },
    ];
    const appendChars = product.galleryAppendCharacters !== false;
    const characterSlides = appendChars
      ? product.characters.map((c) => ({ image: c.image, text: c.name.replace(' MOMO', '') }))
      : [];
    const combined = [...strip, ...characterSlides];
    for (let i = combined.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [combined[i], combined[j]] = [combined[j], combined[i]];
    }
    return combined;
  }, [product]);

  const handleDrawOne = () => {
    setSelectedBoxes([]);
    setIsBoxModalOpen(true);
  };

  const handleBuyWholeBox = () => {
    setSelectedBoxes(Array.from({ length: boxCount }, (_, i) => i));
    setIsBoxModalOpen(true);
  };

  const toggleBoxSelection = (index: number) => {
    if (selectedBoxes.includes(index)) {
      setSelectedBoxes(selectedBoxes.filter(i => i !== index));
    } else {
      setSelectedBoxes([...selectedBoxes, index]);
    }
  };

  const handleSelectAll = () => {
    if (selectedBoxes.length === boxCount) {
      setSelectedBoxes([]);
    } else {
      setSelectedBoxes(Array.from({ length: boxCount }, (_, i) => i));
    }
  };

  const handleBuyNow = () => {
    if (selectedBoxes.length === 0) return;
    const isWholeBox = selectedBoxes.length === boxCount;
    addToCart(product.id, selectedBoxes.length, isWholeBox);
    showToast(`${selectedBoxes.length}x ${product.name} added to cart!`);
    setIsBoxModalOpen(false);
    navigate('/cart');
    window.scrollTo(0, 0);
  };

  const isCharWishlisted = characterWishlist.includes(currentChar.id);

  useEffect(() => {
    if (location.hash !== '#product-3d-viewer') return;
    requestAnimationFrame(() => {
      document.getElementById('product-3d-viewer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [location.pathname, location.hash, id]);

  const nextModel = () => setModelIndex((modelIndex + 1) % product.characters.length);
  const prevModel = () => setModelIndex((modelIndex - 1 + product.characters.length) % product.characters.length);
  const modelUrl = getModelUrl(currentChar.id);

  return (
    <div className="min-h-screen pt-28 pb-24 px-6 max-w-7xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-medium text-gray-400 mb-8 uppercase tracking-wider">
        <Link to="/" className="hover:text-black transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to="/product" className="hover:text-black transition-colors">Products</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-gray-900">{seriesDisplayName(product.name)}</span>
      </div>

      {/* Top Section */}
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 mb-8 lg:mb-16">
        {/* Left: 3D Model Viewer */}
        <div id="product-3d-viewer" className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#fafafa] group scroll-mt-28">
          {modelUrl ? (
            <ErrorBoundary key={`eb-${currentChar.id}`} fallback={modelError}>
              <ModelCanvas
                camera={{ position: [0, 1.5, 6], fov: 45 }}
                picture={<img src={currentChar.image} alt={currentChar.name} className="h-full w-full object-contain p-6" />}
              >
                <ambientLight intensity={0.6} />
                <directionalLight position={[5, 10, 5]} intensity={1} />
                <Suspense fallback={<ModelLoader />}>
                  <NormalizedGLTFModel key={currentChar.id} url={modelUrl} />
                  <ContactShadows position={[0, -1.5, 0]} opacity={0.3} scale={10} blur={2} far={4} />
                </Suspense>
                {/* Reflections come from another server, so the model must not wait for them */}
                <ErrorBoundary fallback={<Suspense fallback={null}><Environment files="/hdri/studio_small_03_512.hdr" /></Suspense>}>
                  <Suspense fallback={null}>
                    <Environment preset="city" />
                  </Suspense>
                </ErrorBoundary>
                <CameraReset charId={currentChar.id} />
              </ModelCanvas>
            </ErrorBoundary>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-stone-50">
              <img
                src={currentChar.image}
                alt={currentChar.name}
                className="h-48 object-contain"
              />
              <p className="text-xs font-medium text-stone-400">3D model not available</p>
            </div>
          )}

          {/* Per-character wishlist heart */}
          <button
            onClick={() => {
              toggleCharacterWishlist(currentChar.id);
              showToast(isCharWishlisted ? `${currentChar.name} removed from wishlist` : `${currentChar.name} added to wishlist!`, isCharWishlisted ? 'info' : 'success');
            }}
            className={`absolute top-4 right-4 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm border border-gray-200 flex items-center justify-center shadow-sm z-10 transition-all ${
              isCharWishlisted ? 'text-red-500 scale-110' : 'text-gray-400 hover:text-red-500'
            }`}
          >
            <Heart className="w-[18px] h-[18px]" fill={isCharWishlisted ? "currentColor" : "none"} />
          </button>

          {/* Left/Right arrows */}
          <button
            onClick={prevModel}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-white hover:text-black transition-all shadow-sm z-10"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextModel}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-white hover:text-black transition-all shadow-sm z-10"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Character name + counter */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-sm rounded-full px-5 py-2 flex items-center gap-3 shadow-sm border border-gray-100 z-10">
            <span className="text-sm font-bold text-gray-900">{currentChar.name}</span>
            <span className="text-xs text-gray-400 font-medium">{modelIndex + 1} / {product.characters.length}</span>
          </div>
        </div>

        {/* Right: Details & Actions */}
        <div className="flex flex-col justify-center">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-900 leading-tight mb-4">
            {seriesDisplayName(product.name)}
          </h1>

          <div className="text-2xl font-bold mb-8" style={{ color: '#85e0e0' }}>RM{product.price.toFixed(2)}</div>

          <div className="h-px bg-gray-200 w-full mb-8" />

          <div className="flex flex-col gap-4 mb-6">
            <button
              onClick={handleDrawOne}
              className="w-full bg-black text-white h-14 rounded-none font-bold hover:bg-gray-800 transition-colors uppercase tracking-wider text-sm"
            >
              Draw One
            </button>
            <button
              onClick={handleBuyWholeBox}
              className="w-full bg-white text-black border-2 border-black h-14 rounded-none font-bold hover:bg-gray-50 transition-colors uppercase tracking-wider text-sm"
            >
              Buy Whole Box
            </button>
          </div>

          <div className="text-center text-xs text-gray-500 mb-4">
            No duplicates when you buy the WHOLE BOX
          </div>
          <button
            onClick={() => setShowHowToPlay(true)}
            className="w-full text-center text-xs text-gray-500 underline cursor-pointer hover:text-black transition-colors"
          >
            How to Play
          </button>
        </div>
      </div>

      {/* Character Gallery – Circular */}
      <div className="mb-24">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Gallery</h3>
          <div className="h-px flex-1 ml-4 bg-gray-100" />
        </div>
        <div style={{ height: 'clamp(220px, 55vw, 400px)', position: 'relative' }}>
          {/* The moving gallery needs 3D graphics; without them the same pictures stand in a row */}
          <ErrorBoundary
            fallback={
              <div className="flex h-full items-center gap-4 overflow-x-auto">
                {galleryItems.map((item, idx) => (
                  <button key={idx} onClick={() => setLightboxIndex(idx)} className="h-[70%] shrink-0">
                    <img src={item.image} alt={item.text} loading="lazy" className="h-full rounded-lg object-cover" />
                  </button>
                ))}
              </div>
            }
          >
            <CircularGallery
              items={galleryItems}
              bend={1}
              textColor="#85e0e0"
              borderRadius={0.05}
              scrollSpeed={2}
              scrollEase={0.05}
              onItemClick={(idx) => setLightboxIndex(idx)}
            />
          </ErrorBoundary>
        </div>
      </div>

      {/* Lightbox — image on a centered card */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[6px]"
            onClick={() => setLightboxIndex(null)}
            role="presentation"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute right-4 top-4 z-[60] flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/95 text-stone-600 shadow-lg transition-colors hover:bg-white hover:text-stone-900"
              aria-label="Close gallery"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex - 1 + galleryItems.length) % galleryItems.length);
              }}
              className="absolute left-2 top-1/2 z-[60] hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/95 text-stone-600 shadow-lg transition-colors hover:bg-white hover:text-stone-900 sm:left-4 sm:flex"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex + 1) % galleryItems.length);
              }}
              className="absolute right-2 top-1/2 z-[60] hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/95 text-stone-600 shadow-lg transition-colors hover:bg-white hover:text-stone-900 sm:right-4 sm:flex"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.div
              key={lightboxIndex}
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }}
              transition={{ type: 'spring', damping: 28, stiffness: 340 }}
              className="relative w-full max-w-[min(92vw,28rem)] rounded-[1.25rem] border border-white/80 bg-white/95 p-2 shadow-[0_20px_60px_-12px_rgba(0,0,0,0.45),0_0_0_1px_rgba(0,0,0,0.04)_inset] backdrop-blur-md md:max-w-[min(92vw,36rem)] md:p-2.5"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Gallery preview, image ${lightboxIndex + 1} of ${galleryItems.length}`}
            >
              <div className="relative flex items-center justify-center overflow-hidden rounded-[0.875rem] bg-gradient-to-b from-stone-50 to-stone-100/90 ring-1 ring-stone-200/70">
                <img
                  src={galleryItems[lightboxIndex].image}
                  alt=""
                  loading="lazy"
                  className="max-h-[min(72vh,560px)] w-full object-contain"
                />
                {galleryItems.length > 1 ? (
                  <span
                    className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full bg-stone-900/70 px-2.5 py-1 text-[11px] font-medium tabular-nums tracking-wide text-white/95 shadow-sm backdrop-blur-[2px]"
                    aria-hidden
                  >
                    {lightboxIndex + 1} / {galleryItems.length}
                  </span>
                ) : null}
              </div>

              <div className="flex justify-between gap-2 border-t border-stone-100/90 bg-white/90 px-2 py-1.5 sm:hidden">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex - 1 + galleryItems.length) % galleryItems.length);
                  }}
                  className="flex flex-1 items-center justify-center rounded-lg py-2 text-sm font-medium text-stone-600 hover:bg-stone-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % galleryItems.length);
                  }}
                  className="flex flex-1 items-center justify-center rounded-lg py-2 text-sm font-medium text-stone-600 hover:bg-stone-50"
                >
                  Next
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Character Stories */}
      <section className="max-w-6xl mx-auto pt-16 pb-12">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gray-300 mb-2">
              {seriesDisplayName(product.name)}
            </p>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-gray-900 tracking-wide">
              Character Stories
            </h2>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 flex-nowrap max-w-full">
            {product.characters.map((char, idx) => (
              <button
                key={char.id}
                onClick={() => setStoryIndex(idx)}
                className={`px-4 py-1.5 text-[13px] font-semibold transition-all shrink-0 whitespace-nowrap ${
                  storyIndex === idx
                    ? 'text-gray-900 border-b-2'
                    : 'text-gray-400 hover:text-gray-600 border-b-2 border-transparent'
                }`}
                style={storyIndex === idx ? { borderColor: '#85e0e0' } : undefined}
              >
                {char.name.replace(' MOMO', '')}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={storyIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="grid md:grid-cols-[1fr_280px] gap-8 md:gap-16 items-start"
          >
            {/* Left – Story */}
            <div className="pt-2">
              <h3 className="text-3xl font-bold text-gray-900 mb-1 tracking-tight leading-snug">{storyChar.name}</h3>
              <p className="text-[13px] text-gray-400 italic tracking-wide mb-4">
                {{
                  'c1-luna': 'The Heiress of the Beaded Silence',
                  'c2-stella': 'The Phoenix of the Crimson Horizon',
                  'c3-nova': 'The Guardian of the Gilded Peaks',
                  'c4-aurora': 'The Weaver of the Azure Void',
                  'c5-fern': 'The Shadow at the Gate',
                  'c6-rafflesia': 'The Voice Behind the Screen',
                }[storyChar.id] ?? ''}
              </p>
              <div className="w-10 h-[2px] rounded-full mb-6" style={{ backgroundColor: '#85e0e0' }} />
              <div className="space-y-4 text-gray-500 leading-[1.9] text-[15px]">
                {storyChar.story
                  .split(/\n\n+/)
                  .map((block) => block.trim())
                  .filter(Boolean)
                  .map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
              </div>
            </div>

            {/* Right – Image */}
            <div className="flex justify-center">
              <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden">
                <img
                  src={storyChar.image}
                  alt={storyChar.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* How to Play Modal */}
      <AnimatePresence>
        {showHowToPlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowHowToPlay(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="relative p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">How to Play</h2>
                <button onClick={() => setShowHowToPlay(false)} className="text-gray-400 hover:text-black transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4 text-sm text-gray-600 leading-relaxed">
                {[
                  { step: '1', title: 'Choose your boxes', desc: 'Click "Draw One" to pick a single blind box, or "Buy Whole Box" to grab the entire set of characters.' },
                  { step: '2', title: 'Select & confirm', desc: 'In the box picker, tap the slots you want. Each slot hides a random character. Take the whole box to get every character with no duplicates.' },
                  { step: '3', title: 'Head to checkout', desc: 'Your selections are added to the cart. Complete payment to officially place your order.' },
                  { step: '4', title: 'Unbox your surprise', desc: 'Go to the Unboxing Room and open each box to reveal which character you got. Rare and Secret drops include special effects!' },
                ].map(({ step, title, desc }) => (
                  <div key={step} className="flex gap-4">
                    <div className="w-7 h-7 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{step}</div>
                    <div>
                      <p className="font-bold text-gray-900 mb-0.5">{title}</p>
                      <p>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Box Selection Modal */}
      <AnimatePresence>
        {isBoxModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#fdfbf7] w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="relative p-6 text-center border-b border-gray-200 bg-white">
                <button
                  onClick={() => setIsBoxModalOpen(false)}
                  className="absolute right-6 top-6 text-gray-400 hover:text-black transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Box Status</h2>
                <p className="text-sm text-gray-500">No duplicates when you buy the WHOLE BOX</p>
              </div>

              <div className="p-4 sm:p-8 overflow-y-auto bg-[#fdfbf7]">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {Array.from({ length: boxCount }).map((_, idx) => {
                    const isSelected = selectedBoxes.includes(idx);
                    return (
                      <div
                        key={idx}
                        onClick={() => toggleBoxSelection(idx)}
                        className={`relative aspect-[4/3] border-2 cursor-pointer transition-all duration-200 flex flex-col items-center justify-center ${
                          isSelected
                            ? 'border-black bg-[#fffdf5]'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className="absolute top-0 left-0 bg-black text-white text-xs font-bold px-3 py-1">
                          {idx + 1}
                        </div>
                        <div className={`absolute top-3 right-3 w-5 h-5 rounded-full border flex items-center justify-center ${
                          isSelected ? 'border-black bg-black' : 'border-gray-300'
                        }`}>
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <span className={`text-sm font-medium ${isSelected ? 'text-black' : 'text-gray-500'}`}>
                          Select & Shake
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-6 bg-white border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                    selectedBoxes.length === boxCount ? 'bg-black border-black' : 'border-gray-300 group-hover:border-gray-400'
                  }`}>
                    {selectedBoxes.length === boxCount && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <input
                    type="checkbox"
                    className="hidden"
                    checked={selectedBoxes.length === boxCount}
                    onChange={handleSelectAll}
                  />
                  <span className="text-sm font-medium text-gray-700">Select All</span>
                </label>

                <div className="flex items-center gap-6 w-full sm:w-auto">
                  <div className="text-sm">
                    <span className="text-gray-500 mr-2">Total</span>
                    <span className="text-red-600 font-bold text-lg">
                      RM{(product.price * selectedBoxes.length).toFixed(2)}
                    </span>
                  </div>
                  <button
                    onClick={handleBuyNow}
                    disabled={selectedBoxes.length === 0}
                    className="flex-1 sm:flex-none bg-black text-white px-8 py-3 font-bold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider text-sm"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
