import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { productsData } from '../data/products';
import AwanLaratDivider from '../components/AwanLaratDivider';
import ModelShowcaseSection from '../components/ModelShowcaseSection';
import FadeImg from '../components/FadeImg';

function BungaRaya() {
  return (
    <svg className="inline-block h-2.5 w-2.5 shrink-0 opacity-70" viewBox="0 0 20 20" fill="#85e0e0" aria-hidden>
      <path d="M10,1 C8.5,4.5 8.5,7.5 10,9 C11.5,7.5 11.5,4.5 10,1Z"/>
      <path d="M10,1 C8.5,4.5 8.5,7.5 10,9 C11.5,7.5 11.5,4.5 10,1Z" transform="rotate(72 10 10)"/>
      <path d="M10,1 C8.5,4.5 8.5,7.5 10,9 C11.5,7.5 11.5,4.5 10,1Z" transform="rotate(144 10 10)"/>
      <path d="M10,1 C8.5,4.5 8.5,7.5 10,9 C11.5,7.5 11.5,4.5 10,1Z" transform="rotate(216 10 10)"/>
      <path d="M10,1 C8.5,4.5 8.5,7.5 10,9 C11.5,7.5 11.5,4.5 10,1Z" transform="rotate(288 10 10)"/>
      <circle cx="10" cy="10" r="2.5"/>
    </svg>
  );
}

// Scroll-triggered reveal — animates children when they enter the viewport
function ScrollReveal({
  children,
  className,
  delay = 0,
  y = 52,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.07 }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

const BANNER_SLIDES = [
  {
    id: 1,
    image: '/banner-hero.webp',
    title: 'EMBROIDERED DREAM',
    subtitle: 'SERIES VOL. 1',
    color: '#85e0e0',
    link: `/product/${productsData[0]?.id || 's1-embroidered-dream'}`
  },
  {
    id: 2,
    image: '/banner-hero2.webp',
    title: 'EMBROIDERED DREAM',
    subtitle: 'SERIES VOL. 1',
    color: '#85e0e0',
    link: `/product/${productsData[0]?.id || 's1-embroidered-dream'}`
  },
  {
    id: 3,
    image: '/banner-home-3.webp',
    title: 'SOUL OF NUSANTARA',
    subtitle: 'SERIES VOL. 2',
    color: '#85e0e0',
    link: `/product/${productsData[1]?.id || 's2-soul-of-nusantara'}`
  }
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [storyIdx, setStoryIdx] = useState(0);
  const [storyPaused, setStoryPaused] = useState(false);
  const storyCount = useRef(0);

  const stories = [
    {
      name: 'EMBROIDERED DREAM',
      title: 'Welcome to the Gallery of the Embroidered Dream.',
      desc: `Four silent guardians of the soul.\nCrafted at the intersection of ancient heritage and modern surrealism.\nEvery texture is a memory; every thread is a dream.\n\nEnter the sanctuary. Discover your secret.`,
      image: productsData[0]?.image || 'https://images.unsplash.com/photo-1608889175123-8ee362201f81?q=80&w=800&auto=format&fit=crop'
    },
    {
      name: 'SOUL OF NUSANTARA',
      title: 'Where Heritage Meets the Surreal.',
      desc: `Two figures shaped by the spirit of Malaysia — the whisper of the keris blade, the pulse of the gamelan, the silhouette of the wayang screen.\n\nEach is a guardian of a living tradition, cast in blind-box form. Discover which spirit chooses you.`,
      image: productsData[1]?.image || 'https://images.unsplash.com/photo-1596461404969-9ce20c718f1f?q=80&w=800&auto=format&fit=crop'
    }
  ];

  useEffect(() => {
    if (isHovering) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isHovering]);

  useEffect(() => {
    storyCount.current = stories.length;
  });

  useEffect(() => {
    if (storyPaused) return;
    const t = setInterval(() => {
      setStoryIdx((i) => (i + 1) % storyCount.current);
    }, 5000);
    return () => clearInterval(t);
  }, [storyPaused]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length);

  return (
    <div className="min-h-screen pt-20 pb-0">

      {/* ── Hero Banner — no scroll reveal (above the fold) ── */}
      <section
        className="relative w-full h-[30vh] min-h-[155px] sm:h-[46vh] md:h-[80vh] bg-[#0c0c0a] overflow-hidden group"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0">
              <img
                src={BANNER_SLIDES[currentSlide].image}
                alt={BANNER_SLIDES[currentSlide].title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute inset-0 flex items-end justify-center pb-14 sm:justify-start sm:pb-20 sm:pl-12 md:pb-28 md:pl-20">
              <Link to={BANNER_SLIDES[currentSlide].link}>
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  whileHover={{ scale: 1.04, backgroundColor: 'rgba(255,255,255,1)', color: '#0c0c0a' }}
                  className="px-8 py-3.5 sm:px-10 sm:py-4 rounded-full font-semibold text-sm tracking-[0.2em] uppercase transition-colors border border-white/20 backdrop-blur-sm"
                  style={{ backgroundColor: 'rgba(30, 30, 30, 0.7)', color: '#d4d4d4' }}
                >
                  KNOCK NOW
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        <button
          onClick={prevSlide}
          className="hidden md:flex absolute left-12 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/10 backdrop-blur-md border border-white/20 rounded-full items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:text-black text-white z-20"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="hidden md:flex absolute right-12 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/10 backdrop-blur-md border border-white/20 rounded-full items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:text-black text-white z-20"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-20">
          {BANNER_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                currentSlide === i ? 'w-8 bg-white' : 'w-2 bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* ── Marquee ticker ── */}
      <ScrollReveal y={24} delay={0}>
        <div className="bg-[#0c0c0a] overflow-hidden py-3.5 flex items-center select-none">
          <div className="flex animate-marquee whitespace-nowrap">
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="flex items-center gap-7 px-7 text-[10px] font-bold tracking-[0.45em] uppercase text-[#85e0e0] shrink-0">
                KNOCK KNOCK
                <BungaRaya />
                WARISAN BUDAYA
                <BungaRaya />
                KOLEKSI TERHAD
                <BungaRaya />
                SENI MALAYSIA
                <BungaRaya />
                EDISI ISTIMEWA
                <BungaRaya />
              </span>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* ── 3D Character Showcase — internal animations handle its own reveal ── */}
      <ModelShowcaseSection />

      {/* ── Coming Soon ── */}
      <section className="relative overflow-hidden py-10 md:py-16 lg:py-20">
        <img src="/bunga-raya-light.svg" alt="" aria-hidden
          className="pointer-events-none select-none absolute -top-8 right-4 md:right-20 w-[240px] h-[240px] opacity-[0.07] rotate-6 z-0"
        />
        <img src="/hibiscus-bunga-raya.webp" alt="" aria-hidden
          className="pointer-events-none select-none absolute -bottom-10 -left-16 w-[420px] h-[420px] opacity-[0.18] mix-blend-multiply -rotate-12 z-0"
        />
        <div className="layout-prose relative z-10">

          <ScrollReveal>
            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.3em] text-stone-500">
                  On the horizon
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 md:text-[2.125rem]">
                  COMING SOON
                </h2>
                <div className="mt-3 h-px w-14 bg-gradient-to-r from-stone-800 to-transparent" />
              </div>
              <p className="max-w-xs text-[13px] leading-relaxed text-stone-500 md:text-right">
                Two new series in development.<br className="hidden md:block" />
                Drop details revealed closer to release.
              </p>
            </div>
          </ScrollReveal>

          <div className="space-y-3">
            {([
              {
                src: '/coming-soon-ip-1.webp',
                series: 'Series 03',
                season: 'Date TBA',
                desc: 'Rooted in the mythology of Peninsular Malaysia — six characters, three rarities.',
              },
              {
                src: '/coming-soon-ip-2.webp',
                series: 'Series 04',
                season: 'Date TBA',
                desc: 'A new chapter from the Nusantara universe, drawing from living traditions of the archipelago.',
              },
            ] as const).map((item, i) => (
              <ScrollReveal key={item.src} delay={0.1 + i * 0.1}>
                <div className="group flex items-center gap-5 rounded-2xl border border-stone-200/80 bg-white px-4 py-4 shadow-sm transition-colors hover:border-stone-300 md:px-5">
                  <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-stone-100 md:h-20 md:w-20">
                    <img
                      src={item.src}
                      alt={`${item.series} — coming soon`}
                      className="h-full w-full scale-110 object-cover opacity-35 blur-[3px]"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock className="h-5 w-5 text-stone-400" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-stone-500">
                        {item.series}
                      </span>
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        {item.season}
                      </span>
                    </div>
                    <p className="text-[13px] leading-snug text-stone-500 line-clamp-2">{item.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal delay={0.25}>
            <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-stone-200/70 bg-stone-50 px-6 py-5 sm:flex-row">
              <p className="text-[13px] font-medium text-stone-600 text-center sm:text-left">
                While you wait — our current series are open for collection.
              </p>
              <Link
                to="/product"
                className="shrink-0 rounded-full bg-stone-900 px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-stone-700"
              >
                Browse series →
              </Link>
            </div>
          </ScrollReveal>

        </div>
      </section>

      <AwanLaratDivider variant="light" opacity={0.55} />

      {/* ── Knock Now ── */}
      <section className="border-y border-stone-200/65 bg-[color-mix(in_srgb,white_52%,transparent)] py-10 backdrop-blur-md md:py-16 lg:py-20">
        <div className="layout-prose">

          <ScrollReveal>
            <div className="mb-6 flex flex-col items-start gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
              <div className="max-w-xl">
                <p className="font-eyebrow mb-2 text-[12px] font-medium uppercase tracking-[0.3em] text-stone-500">
                  In stock
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 md:text-[2.125rem]">
                  KNOCK NOW!
                </h2>
                <div className="mt-3 h-px w-14 bg-stone-800/85" />
                <p className="mt-3 text-[14px] sm:text-[15px] leading-relaxed text-stone-600">
                  Jump into a series—galleries, lore, and the 3D viewer live on each product page.
                </p>
              </div>
              <Link
                to="/product"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-stone-700 transition-colors hover:text-stone-950"
              >
                View all series <span aria-hidden>→</span>
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {productsData.slice(0, 4).map((product, i) => (
              <ScrollReveal key={product.id} delay={i * 0.09}>
                <Link to={`/product/${product.id}#product-3d-viewer`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:shadow-xl">
                    <FadeImg
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent px-4 pb-4 pt-10">
                      <h3 className="font-display text-[13px] font-bold leading-snug text-white md:text-[14px]">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.3em] text-[#85e0e0]/80">
                        View →
                      </p>
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>

        </div>
      </section>

      {/* ── Malaysian Cultural Heritage ── */}
      <section
        className="relative overflow-hidden bg-[#0c0c0a] py-12 md:py-20 lg:py-28"
        style={{
          backgroundImage: "url('/batik-tile-dark.svg')",
          backgroundSize: '90px 90px',
          backgroundRepeat: 'repeat',
        }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[#0c0c0a]/88" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c0c0a]/70 via-transparent to-[#0c0c0a]/70" aria-hidden />
        <img src="/hibiscus-bunga-raya.webp" alt="" aria-hidden
          className="pointer-events-none select-none absolute -bottom-16 -right-20 w-[520px] h-[520px] opacity-60 mix-blend-screen z-0 md:-right-8 md:w-[600px] md:h-[600px]"
        />
        <img src="/bunga-raya-dark.svg" alt="" aria-hidden
          className="pointer-events-none select-none absolute top-8 -left-10 w-[220px] h-[220px] opacity-[0.09] -rotate-12 z-0"
        />
        <AwanLaratDivider variant="dark" opacity={0.7} className="relative z-10 mb-6" />

        <div className="layout-prose relative z-10">

          <ScrollReveal>
            <div className="mb-8 flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.55em] text-[#c9a257]/70">
                  Akar Budaya · Cultural Roots
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white md:text-[2.125rem]">
                  Born from Malaysian Heritage
                </h2>
                <div className="mt-3 h-px w-12 bg-[#c9a257]/50" />
                <p className="mt-3 max-w-lg text-[13px] sm:text-[14px] leading-relaxed text-white/40">
                  Every series we create is rooted in a living Malaysian tradition — ancient craftsmanship translated into collectible form for a new generation.
                </p>
              </div>
              <Link
                to="/about-us"
                className="shrink-0 text-[11px] font-bold uppercase tracking-[0.25em] text-[#85e0e0]/60 transition-colors hover:text-[#85e0e0]"
              >
                Our cultural story →
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01',
                title: 'Keris',
                subtitle: 'The Sacred Blade',
                body: 'The keris is the spirit-weapon of the Malay world, carried across generations as a symbol of identity and cosmic power.',
              },
              {
                num: '02',
                title: 'Batik',
                subtitle: 'National Craft',
                body: "Malaysia's cloth art. Wax-resist patterns that tell stories of nature, royalty, and community — translated into every sculpt of the Embroidered Dream series.",
              },
              {
                num: '03',
                title: 'Wayang Kulit',
                subtitle: 'Shadows & Myth',
                body: 'The ancient shadow-puppet theatre of the Malay world. For a thousand years, masters of the dalang cast epics of gods and warriors onto a white screen by firelight.',
              },
              {
                num: '04',
                title: 'Nusantara',
                subtitle: 'The Living World',
                body: 'The Malay Archipelago — rainforests, sacred mountains, monsoon coasts, and legendary kingdoms. The spiritual universe that gives every KNOCK character its soul.',
              },
            ].map((item, i) => (
              <ScrollReveal key={item.num} delay={i * 0.09}>
                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-6 h-full">
                  <span className="mb-4 block text-[11px] font-bold tabular-nums text-[#c9a257]/60">
                    {item.num}
                  </span>
                  <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#85e0e0]/45 mb-1.5">
                    {item.subtitle}
                  </p>
                  <h3 className="font-display text-lg font-bold text-white mb-3">{item.title}</h3>
                  <div className="mb-3 h-px w-7 bg-[#c9a257]/35" />
                  <p className="text-[12.5px] leading-[1.7] text-white/35">{item.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

        </div>
      </section>

      {/* ── Character Stories ── */}
      <section className="layout-prose max-w-6xl pb-12 pt-10 md:pb-20 md:pt-16 lg:pb-28 lg:pt-20">

        <ScrollReveal>
          <div className="mb-8 flex items-end justify-between lg:mb-10">
            <div>
              <p className="font-eyebrow mb-2 text-[12px] font-medium uppercase tracking-[0.28em] text-stone-500">
                Our stories
              </p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-stone-900 md:text-4xl">
                The world of KNOCK
              </h2>
            </div>
            <Link
              to="/product"
              className="shrink-0 text-[12px] font-semibold text-stone-500 transition-colors hover:text-stone-900"
            >
              All series →
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.12}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-[1fr_2fr] md:gap-6">

            {/* Left: story list */}
            <div className="flex flex-col justify-center gap-1">
              {stories.map((story, i) => (
                <button
                  key={i}
                  onClick={() => setStoryIdx(i)}
                  className={`group flex items-start gap-4 rounded-xl px-4 py-3.5 text-left transition-all duration-200 ${
                    i === storyIdx ? 'bg-stone-100' : 'hover:bg-stone-50'
                  }`}
                >
                  <div className={`mt-1 h-full w-0.5 shrink-0 self-stretch rounded-full transition-colors ${
                    i === storyIdx ? 'bg-[#85e0e0]' : 'bg-stone-200 group-hover:bg-stone-300'
                  }`} />
                  <div>
                    <p className={`text-[10px] font-bold uppercase tracking-[0.35em] transition-colors ${
                      i === storyIdx ? 'text-[#85e0e0]' : 'text-stone-300 group-hover:text-stone-400'
                    }`}>
                      {String(i + 1).padStart(2, '0')} · {story.title}
                    </p>
                    <h4 className={`mt-0.5 font-display text-[14px] font-bold tracking-tight transition-colors md:text-[15px] ${
                      i === storyIdx ? 'text-stone-900' : 'text-stone-400 group-hover:text-stone-600'
                    }`}>
                      {story.name}
                    </h4>
                    {i === storyIdx && (
                      <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-stone-500">
                        {story.desc.split('\n')[0]}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Right: card */}
            <div
              className="relative overflow-hidden rounded-2xl aspect-[4/3] md:aspect-auto md:h-auto"
              style={{ minHeight: 280 }}
              onMouseEnter={() => setStoryPaused(true)}
              onMouseLeave={() => setStoryPaused(false)}
            >
              {stories.map((story, i) => (
                <div
                  key={i}
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${i === storyIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                >
                  <img
                    src={story.image}
                    alt={story.name}
                    className="absolute inset-0 h-full w-full object-cover"
                    draggable={false}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/5" aria-hidden />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" aria-hidden />
                  <span className="absolute right-5 top-4 select-none font-display text-[5rem] font-black leading-none text-white/[0.06] md:text-[7rem]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="absolute left-5 top-5 text-[10px] font-bold uppercase tracking-[0.5em] text-[#85e0e0]/55 md:left-7">
                    Series · {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 px-5 pb-5 pt-12 md:px-7 md:pb-7">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.32em] text-[#85e0e0]/70">
                      {story.title}
                    </p>
                    <h3 className="font-display text-xl font-bold leading-tight tracking-tight text-white md:text-2xl lg:text-[1.65rem]">
                      {story.name}
                    </h3>
                    <div className="my-3 h-px w-10 bg-[#85e0e0]/30" />
                    <p className="line-clamp-2 text-[12px] leading-relaxed text-white/45 md:text-[13px]">
                      {story.desc.split('\n\n')[0]}
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </ScrollReveal>

      </section>
    </div>
  );
}
