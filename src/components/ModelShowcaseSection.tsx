import { useRef, useState, useEffect, Suspense, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, useGLTF } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import type { Group } from 'three';
import type { MutableRefObject } from 'react';
import { NormalizedGLTFModel } from './NormalizedGLTFModel';
import { ErrorBoundary } from './ErrorBoundary';
import { ModelCanvas } from './ModelCanvas';
import { productsData } from '../data/products';

interface ShowcaseItem {
  modelUrl: string;
  seriesId: string;
  seriesName: string;
  seriesNum: string;
  characterName: string;
  subtitle: string;
  glowColor: string;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  { modelUrl: '/models/web/luna.glb', seriesId: 's1-embroidered-dream', seriesName: 'EMBROIDERED DREAM',  seriesNum: '01', characterName: 'PEONY',    subtitle: 'Keeper of Whispers',   glowColor: 'rgba(255,210,60,0.25)' },
  { modelUrl: '/models/web/keris.glb', seriesId: 's2-soul-of-nusantara',  seriesName: 'SOUL OF NUSANTARA', seriesNum: '02', characterName: 'KERIS',    subtitle: 'Silent Guardian',      glowColor: 'rgba(178,216,178,0.18)' },
  { modelUrl: '/models/web/dalang.glb', seriesId: 's2-soul-of-nusantara',  seriesName: 'SOUL OF NUSANTARA', seriesNum: '02', characterName: 'DALANG',   subtitle: 'Weaver of Fate',       glowColor: 'rgba(201,162,87,0.18)'  },
  { modelUrl: '/models/web/aurora.glb', seriesId: 's1-embroidered-dream', seriesName: 'EMBROIDERED DREAM',  seriesNum: '01', characterName: 'INDIGO',   subtitle: 'Weaver of Stars',      glowColor: 'rgba(155,142,196,0.22)' },
  { modelUrl: '/models/web/nova.glb', seriesId: 's1-embroidered-dream', seriesName: 'EMBROIDERED DREAM',  seriesNum: '01', characterName: 'EMERALD',  subtitle: 'Spirit of the Canopy', glowColor: 'rgba(166,214,166,0.18)' },
  { modelUrl: '/models/web/stella.glb', seriesId: 's1-embroidered-dream', seriesName: 'EMBROIDERED DREAM',  seriesNum: '01', characterName: 'CINNABAR', subtitle: 'The Red Navigator',    glowColor: 'rgba(255,182,193,0.22)' },
];

// ── Rotating model ────────────────────────────────────────────────────────────
// rotDeltaRef  — accumulated pixel-delta from current drag frame
// rotVelRef    — inertia velocity; decays automatically each frame
function RotatingModel({
  url,
  rotDeltaRef,
  rotVelRef,
  onReady,
}: {
  url: string;
  rotDeltaRef: React.RefObject<number>;
  rotVelRef: React.RefObject<number>;
  onReady?: () => void;
}) {
  const groupRef = useRef<Group>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    onReady?.();
  }, []);
  useFrame((_, dt) => {
    if (!groupRef.current) return;
    const vel = rotVelRef as MutableRefObject<number>;
    groupRef.current.rotation.y += dt * 0.4 + rotDeltaRef.current + vel.current;
    (rotDeltaRef as MutableRefObject<number>).current = 0;
    // Inertia decay — ~0.5 s half-life at 60 fps
    vel.current *= 0.88;
    if (Math.abs(vel.current) < 0.0001) vel.current = 0;
  });
  return (
    <group rotation={[0.18, 0, 0]}>
      <group ref={groupRef}>
        <NormalizedGLTFModel url={url} />
      </group>
    </group>
  );
}

// ── Still picture for browsers that cannot show 3D ────────────────────────────
function CharacterPicture({ item, onReady }: { item: ShowcaseItem; onReady: () => void }) {
  useEffect(onReady, [item.modelUrl]); // eslint-disable-line react-hooks/exhaustive-deps
  const character = productsData.flatMap(s => s.characters).find(c => c.name.toUpperCase() === item.characterName);
  return (
    <div className="absolute inset-x-0 top-[12%] flex h-[50%] justify-center">
      <img src={character?.image} alt={item.characterName} className="h-full max-w-[80vw] rounded-2xl object-cover" />
    </div>
  );
}

// ── Turntable-ring rotate hint — pointer-events-none ─────────────────────────
// A flat elliptical orbital ring below the model.
// Front arc = solid (near viewer), back arc = dashed (behind model).
// Communicates rotation axis without any text.
function RotateHint({ active }: { active: boolean }) {
  const W  = 360;
  const cx = W / 2;   // 180 — centre
  const cy = 28;      // ellipse centre y
  const rx = 148;     // horizontal radius — wide, flat
  const ry = 21;      // vertical radius
  const lx = cx - rx; // left extreme (32)
  const rx2 = cx + rx; // right extreme (328)
  const by = cy + ry;  // bottom node y (49)

  // Front half arc (solid): left → bottom → right  — sweep=1 clockwise
  const frontD = `M ${lx} ${cy} A ${rx} ${ry} 0 0 1 ${rx2} ${cy}`;
  // Back half arc (dashed): left → top → right — sweep=0 counter-clockwise
  const backD  = `M ${lx} ${cy} A ${rx} ${ry} 0 0 0 ${rx2} ${cy}`;

  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
      style={{ top: '60%', width: 'min(360px, 88vw)', zIndex: 23 }}
    >
      <svg
        viewBox={`0 0 ${W} 88`}
        style={{ width: '100%', height: 'auto', overflow: 'visible' }}
      >
        {/* Platform fill — very subtle disc */}
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry}
          style={{
            fill: active ? 'rgba(133,224,224,0.035)' : 'rgba(255,255,255,0.012)',
            transition: 'fill 0.5s ease',
          }}
        />

        {/* Back arc — dashed, receding depth */}
        <path d={backD} fill="none" strokeWidth="0.75" strokeDasharray="2 10" strokeLinecap="round"
          style={{
            stroke: active ? 'rgba(133,224,224,0.18)' : 'rgba(255,255,255,0.07)',
            transition: 'stroke 0.5s ease',
          }}
        />

        {/* Front arc — solid, prominent */}
        <path d={frontD} fill="none" strokeWidth="1.4" strokeLinecap="round"
          style={{
            stroke: active ? 'rgba(133,224,224,0.65)' : 'rgba(255,255,255,0.24)',
            transition: 'stroke 0.5s ease',
          }}
        />

        {/* Left endpoint dot */}
        <circle cx={lx} cy={cy} r={1.8}
          style={{
            fill: active ? 'rgba(133,224,224,0.7)' : 'rgba(255,255,255,0.2)',
            transition: 'fill 0.4s ease',
          }}
        />
        {/* Right endpoint dot */}
        <circle cx={rx2} cy={cy} r={1.8}
          style={{
            fill: active ? 'rgba(133,224,224,0.7)' : 'rgba(255,255,255,0.2)',
            transition: 'fill 0.4s ease',
          }}
        />

        {/* Left double-chevron — pointing left (drag this way) */}
        <g style={{ opacity: active ? 1 : 0.28, transition: 'opacity 0.4s ease' }}>
          <polyline points={`${lx - 7},${cy - 4.5} ${lx - 12},${cy} ${lx - 7},${cy + 4.5}`}
            fill="none" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"
            style={{ stroke: active ? '#85e0e0' : 'white' }} />
          <polyline points={`${lx - 13},${cy - 4.5} ${lx - 18},${cy} ${lx - 13},${cy + 4.5}`}
            fill="none" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"
            style={{ stroke: active ? 'rgba(133,224,224,0.5)' : 'rgba(255,255,255,0.45)' }} />
        </g>

        {/* Right double-chevron — pointing right */}
        <g style={{ opacity: active ? 1 : 0.28, transition: 'opacity 0.4s ease' }}>
          <polyline points={`${rx2 + 7},${cy - 4.5} ${rx2 + 12},${cy} ${rx2 + 7},${cy + 4.5}`}
            fill="none" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"
            style={{ stroke: active ? '#85e0e0' : 'white' }} />
          <polyline points={`${rx2 + 13},${cy - 4.5} ${rx2 + 18},${cy} ${rx2 + 13},${cy + 4.5}`}
            fill="none" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"
            style={{ stroke: active ? 'rgba(133,224,224,0.5)' : 'rgba(255,255,255,0.45)' }} />
        </g>

        {/* Idle pulse ring — breathes to invite interaction */}
        <motion.circle
          cx={cx} cy={by} initial={{ r: 6, opacity: 0 }}
          fill="rgba(133,224,224,0.07)"
          animate={!active ? { r: [6, 14, 6], opacity: [0, 0.9, 0] } : { r: 0, opacity: 0 }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Front node — glows when active */}
        <motion.circle
          cx={cx} cy={by} initial={{ r: 4 }}
          animate={{ r: active ? 6 : 4 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          style={{
            fill: active ? '#85e0e0' : 'rgba(255,255,255,0.5)',
            filter: active ? 'drop-shadow(0 0 6px rgba(133,224,224,0.9))' : 'none',
            transition: 'fill 0.3s ease, filter 0.3s ease',
          }}
        />

        {/* Specular shine on node */}
        {active && (
          <circle cx={cx - 2} cy={by - 2} r={1.8} fill="rgba(255,255,255,0.65)" />
        )}
      </svg>
    </div>
  );
}

// ── Arc navigator — drag to switch model ──────────────────────────────────────
const ARC_R    = 900;
const ARC_H    = 104;
const HALF_RAD = (30 * Math.PI) / 180;

function arcPt(phi: number, W: number) {
  return {
    x: W / 2 + ARC_R * Math.sin(phi),
    y: ARC_H - ARC_R * (1 - Math.cos(phi)),
  };
}

interface ArcNavProps {
  items: ShowcaseItem[];
  activeIdx: number;
  onSwitch: (newIdx: number) => void;
}

function ArcNavigator({ items, activeIdx, onSwitch }: ArcNavProps) {
  const wrapRef               = useRef<HTMLDivElement>(null);
  const [W, setW]             = useState(1200);
  const prevX                 = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [dragAngle, setDragAngle] = useState(0);

  const count    = items.length;
  const STEP_RAD = count > 1 ? (HALF_RAD * 2) / (count - 1) : 0;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    setW(el.offsetWidth);
    return () => ro.disconnect();
  }, []);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    prevX.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prevX.current === null) return;
    setDragAngle(a => a + (e.clientX - prevX.current!) / ARC_R);
    prevX.current = e.clientX;
  };
  const onUp = () => {
    const steps = Math.round(dragAngle / STEP_RAD);
    if (steps !== 0) {
      const newIdx = ((activeIdx - steps) % items.length + items.length) % items.length;
      onSwitch(newIdx);
    }
    setDragAngle(0);
    prevX.current = null;
    setDragging(false);
  };

  const lp = arcPt(-HALF_RAD, W);
  const rp = arcPt( HALF_RAD, W);

  return (
    <div ref={wrapRef} className="relative w-full"
      style={{ height: ARC_H + 48, cursor: dragging ? 'grabbing' : 'grab', touchAction: 'pan-y', userSelect: 'none' }}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      <svg className="absolute inset-0 overflow-visible pointer-events-none"
        style={{ width: '100%', height: '100%' }} viewBox={`0 0 ${W} ${ARC_H + 48}`}>
        <path d={`M ${lp.x} ${lp.y} A ${ARC_R} ${ARC_R} 0 0 1 ${rp.x} ${rp.y}`}
          fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth="1"
          strokeDasharray="3 11" strokeLinecap="round" />
        <line x1={W/2} y1={ARC_H-12} x2={W/2} y2={ARC_H+12}
          stroke="rgba(133,224,224,0.5)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx={W/2} cy={ARC_H+16} r={2.5} fill="rgba(133,224,224,0.35)" />
      </svg>
      {items.map((item, i) => {
        const phi       = (i - activeIdx) * STEP_RAD + dragAngle;
        const { x, y } = arcPt(phi, W);
        const distItems = Math.abs(i - activeIdx);
        const isActive  = i === activeIdx;
        const opacity   = Math.max(0, 1 - distItems * 0.28);
        const r         = isActive ? 6 : Math.max(2.5, 5 - distItems * 1.1);
        if (x < -60 || x > W + 60) return null;
        return (
          <div key={item.characterName} style={{
            position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)',
            opacity: Math.min(1, opacity),
            transition: dragging ? 'none' : 'left 0.45s cubic-bezier(0.16,1,0.3,1), top 0.45s cubic-bezier(0.16,1,0.3,1), opacity 0.3s ease',
            pointerEvents: 'none',
          }}>
            <div style={{
              width: r*2, height: r*2, borderRadius: '50%', margin: 'auto',
              background: isActive ? '#85e0e0' : 'rgba(255,255,255,0.38)',
              boxShadow: isActive ? '0 0 14px rgba(133,224,224,0.9)' : 'none',
              transition: 'background 0.3s ease, box-shadow 0.3s ease, width 0.3s ease, height 0.3s ease',
            }} />
            {distItems < 2 && (
              <div style={{
                position: 'absolute', top: r*2+6, left: '50%', transform: 'translateX(-50%)',
                fontSize: 10, fontWeight: 800, letterSpacing: '0.16em',
                textTransform: 'uppercase', whiteSpace: 'nowrap',
                color: isActive ? 'rgba(133,224,224,0.9)' : 'rgba(255,255,255,0.2)',
                transition: 'color 0.3s ease',
              }}>{item.characterName}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Main section ──────────────────────────────────────────────────────────────
const ROT_SENS = 0.008;

export default function ModelShowcaseSection() {
  const [idx,           setIdx]           = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [rotActive,     setRotActive]     = useState(false);
  const [readyUrl,      setReadyUrl]      = useState('');
  const [mounted,       setMounted]       = useState(false); // 3D starts when the section comes near
  const [onScreen,      setOnScreen]      = useState(false); // and pauses when it is scrolled away
  const sectionRef = useRef<HTMLElement>(null);
  const navigate  = useNavigate();
  const idxRef    = useRef(idx);
  idxRef.current  = idx;

  // Rotation state shared with RotatingModel via refs (no re-render on change)
  const rotDeltaRef = useRef<number>(0);  // per-frame manual delta
  const rotVelRef   = useRef<number>(0);  // inertia velocity
  const rotPrevX    = useRef<number | null>(null);
  const rotTimeRef  = useRef<number>(0);

  const item = SHOWCASE_ITEMS[idx];
  const modelReady = readyUrl === item.modelUrl;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setOnScreen(entry.isIntersecting);
      if (entry.isIntersecting) setMounted(true);
    }, { rootMargin: '400px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Fetch only the next character ahead of time, once the current one is showing
  useEffect(() => {
    if (modelReady) useGLTF.preload(SHOWCASE_ITEMS[(idx + 1) % SHOWCASE_ITEMS.length].modelUrl, true);
  }, [modelReady, idx]);

  // ── Pointer handlers for rotation drag (full model area) ──────────────────
  const onRotDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    rotPrevX.current  = e.clientX;
    rotVelRef.current = 0; // cancel inertia on new grab
    rotTimeRef.current = performance.now();
    setRotActive(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const onRotMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (rotPrevX.current === null) return;
    const now   = performance.now();
    const dt    = Math.max(1, now - rotTimeRef.current);
    const dx    = e.clientX - rotPrevX.current;
    const delta = dx * ROT_SENS;
    rotDeltaRef.current += delta;
    // Velocity in radians per 16 ms frame (for inertia hand-off on release)
    rotVelRef.current   = (delta / dt) * 16;
    rotPrevX.current    = e.clientX;
    rotTimeRef.current  = now;
  }, []);

  const onRotUp = useCallback(() => {
    rotPrevX.current = null;
    setRotActive(false);
    // rotVelRef keeps its value → RotatingModel.useFrame picks it up and decays it
  }, []);

  // ── Model switching ───────────────────────────────────────────────────────
  const goTo = useCallback((newIdx: number) => {
    if (newIdx === idxRef.current) return;
    rotDeltaRef.current = 0;
    rotVelRef.current   = 0;
    setTransitioning(true);
    setTimeout(() => { setIdx(newIdx); setTransitioning(false); }, 150);
  }, []);

  const prev = useCallback(() => goTo((idxRef.current - 1 + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length), [goTo]);
  const next = useCallback(() => goTo((idxRef.current + 1) % SHOWCASE_ITEMS.length), [goTo]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') prev(); if (e.key === 'ArrowRight') next(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [prev, next]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#0c0c0a] overflow-hidden select-none"
      style={{ height: '100svh', minHeight: 560 }}
      aria-label="3D Character Showcase"
    >
      {/* Batik texture */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden
        style={{ backgroundImage: "url('/batik-tile-dark.svg')", backgroundSize: '90px 90px', opacity: 0.03 }} />

      {/* Top label + counter */}
      <div className="absolute top-5 sm:top-7 inset-x-0 flex justify-between px-4 sm:px-8 z-30 pointer-events-none">
        <p className="text-[10px] font-bold uppercase tracking-[0.65em] text-[#85e0e0]/35">Discover · 3D Showcase</p>
        <span className="font-display text-[11px] font-bold tabular-nums text-white/[0.15]">
          {String(idx + 1).padStart(2, '0')}
          <span className="text-white/[0.07]"> / {String(SHOWCASE_ITEMS.length).padStart(2, '0')}</span>
        </span>
      </div>

      {/* Watermark — z-5 */}
      <AnimatePresence mode="wait">
        <motion.div key={`bg-${item.characterName}`}
          initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ zIndex: 5 }} aria-hidden>
          <span className="font-display text-white whitespace-nowrap leading-none"
            style={{ fontSize: 'clamp(80px, 15vw, 200px)', fontWeight: 900, opacity: 0.07, letterSpacing: '-0.03em' }}>
            {item.characterName}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Colour glow — z-8 */}
      <AnimatePresence mode="wait">
        <motion.div key={`glow-${item.characterName}`}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="absolute inset-0 pointer-events-none" style={{ zIndex: 8 }} aria-hidden>
          <div className="absolute left-1/2 rounded-full blur-[130px]"
            style={{
              top: '35%', transform: 'translate(-50%, -50%)',
              width: 'clamp(200px, 60vw, 700px)', height: 'clamp(200px, 60vw, 700px)',
              background: `radial-gradient(ellipse at center, ${item.glowColor}, transparent 70%)`,
            }} />
        </motion.div>
      </AnimatePresence>

      {/* ── 3D Canvas — z-20 ── */}
      <div className="absolute inset-0" style={{ zIndex: 20 }}>
        <div className="absolute inset-0 bg-[#0c0c0a] pointer-events-none transition-opacity duration-150"
          style={{ opacity: transitioning ? 1 : 0, zIndex: 25 }} aria-hidden />
        {mounted && <ModelCanvas
          picture={<CharacterPicture item={item} onReady={() => setReadyUrl(item.modelUrl)} />}
          frameloop={onScreen ? 'always' : 'never'}
          gl={{ alpha: true, antialias: true }}
          camera={{ position: [0, -0.5, 2.2], fov: 52 }}
          style={{ background: 'transparent', display: 'block', width: '100%', height: '100%' }}
          shadows
        >
          <ambientLight intensity={0.55} color="#fff4e8" />
          <spotLight position={[3, 9, 5]}  angle={0.22} penumbra={0.85} intensity={3.8} color="#ffd6a0" castShadow shadow-mapSize={[1024, 1024]} />
          <spotLight position={[-5, 4, 2]} angle={0.35} penumbra={1}    intensity={2.2} color="#85e0e0" />
          <pointLight position={[0, 1, -4]} intensity={1.2} color="#c9a257" />
          <ErrorBoundary key={item.modelUrl} onError={() => setReadyUrl(item.modelUrl)}>
            <Suspense fallback={null}>
              <RotatingModel
                url={item.modelUrl}
                rotDeltaRef={rotDeltaRef}
                rotVelRef={rotVelRef}
                onReady={() => setReadyUrl(item.modelUrl)}
              />
              <ContactShadows position={[0, -1.6, 0]} opacity={0.4} scale={8} blur={5} far={5} />
            </Suspense>
          </ErrorBoundary>
          <ErrorBoundary fallback={<hemisphereLight args={['#ffffff', '#6b6256', 3]} />}>
            <Suspense fallback={null}>
              <Environment files="/hdri/studio_small_03_512.hdr" />
            </Suspense>
          </ErrorBoundary>
        </ModelCanvas>}
      </div>

      {/* 3D model loading indicator — fades out once model mounts */}
      {!modelReady && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 21 }}>
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full border-2 border-[#85e0e0]/15 border-t-[#85e0e0]/55 animate-spin" />
            <p className="text-[10px] font-bold uppercase tracking-[0.55em] text-[#85e0e0]/30">Loading</p>
          </div>
        </div>
      )}

      {/* ── Full-area rotation drag layer — z-22 ── */}
      {/* Covers the model area; stops before the bottom panel so ArcNavigator stays usable */}
      <div
        className="absolute inset-x-0"
        style={{
          top: 0,
          bottom: '32%',
          zIndex: 22,
          touchAction: 'pan-y', // a finger can still scroll the page up and down here
          cursor: rotActive ? 'grabbing' : 'ew-resize',
        }}
        onPointerDown={onRotDown}
        onPointerMove={onRotMove}
        onPointerUp={onRotUp}
        onPointerCancel={onRotUp}
      />

      {/* Dome arc visual hint — z-23, pointer-events-none */}
      <RotateHint active={rotActive} />


      {/* ── Bottom overlay — z-30 ── */}
      <div className="absolute bottom-0 inset-x-0 z-30"
        style={{
          background: 'linear-gradient(to top, rgba(12,12,10,1) 0%, rgba(12,12,10,0.95) 45%, rgba(12,12,10,0.5) 72%, transparent 100%)',
          paddingTop: 'clamp(40px, 9vh, 100px)',
        }}>
        <div className="layout-prose pb-2">
          <AnimatePresence mode="wait">
            <motion.div key={`info-${item.characterName}`}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-end justify-between gap-2 sm:gap-4 flex-wrap">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.5em] sm:tracking-[0.6em] text-[#85e0e0]/55 mb-1.5">
                  Series {item.seriesNum} · {item.subtitle}
                </p>
                <h3 className="font-display font-black tracking-tight text-white leading-none"
                  style={{ fontSize: 'clamp(1.3rem, 6.5vw, 2.75rem)' }}>
                  {item.characterName}
                </h3>
                <p className="mt-1 text-[10px] sm:text-[11px] uppercase tracking-[0.3em] sm:tracking-[0.35em] text-white/30 font-bold">
                  {item.seriesName}
                </p>
              </div>
              <motion.button
                onClick={() => navigate(`/product/${item.seriesId}`)}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                className="group shrink-0 flex items-center gap-1.5 sm:gap-2.5 px-4 py-2 sm:px-7 sm:py-3 rounded-full border border-white/[0.15] bg-white/[0.07] backdrop-blur-sm text-[10px] font-bold uppercase tracking-[0.22em] sm:tracking-[0.3em] text-white/60 hover:bg-white/[0.18] hover:text-white hover:border-white/28 transition-all duration-200"
              >
                Knock Now
                <span className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden>→</span>
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="layout-prose pb-6">
          <ArcNavigator items={SHOWCASE_ITEMS} activeIdx={idx} onSwitch={goTo} />
        </div>
      </div>

      {/* Gold bottom line */}
      <div className="absolute bottom-0 inset-x-0 h-px z-40 pointer-events-none" aria-hidden
        style={{ background: 'linear-gradient(to right, transparent, rgba(201,162,87,0.28) 25%, rgba(201,162,87,0.28) 75%, transparent)' }} />
    </section>
  );
}
