import { Link } from 'react-router-dom';
import { productsData } from '../data/products';

const PILLARS = [
  {
    num: '01',
    title: 'Keris',
    subtitle: 'The Sacred Blade',
    body: 'Forged over centuries in the Malay world, the keris is more than a weapon — it is a living artefact believed to carry its own spirit. Our Soul of Nusantara series channels this sacred symbolism into every sculpt.',
  },
  {
    num: '02',
    title: 'Batik',
    subtitle: 'National Craft',
    body: 'Malaysian batik transforms cloth into landscape through wax and dye. Our Embroidered Dream series takes this language of layered patterns and brings it into three-dimensional collectible form.',
  },
  {
    num: '03',
    title: 'Wayang Kulit',
    subtitle: 'Shadows & Myth',
    body: 'For over a thousand years, Malay storytellers cast shadows on a white screen — breathing life into gods, heroes, and demons. KNOCK characters carry this tradition of myth-made-visible into your hands.',
  },
  {
    num: '04',
    title: 'Nusantara',
    subtitle: 'The Living World',
    body: 'Nusantara — the ancient Malay-Sanskrit word for the Malay Archipelago — is the spiritual universe our brand inhabits. A world of rainforests, sacred mountains, monsoon coasts, and legendary kingdoms waiting to be rediscovered.',
  },
];

const DIAMOND_PATTERN = {
  backgroundImage: [
    'repeating-linear-gradient(45deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 50%)',
    'repeating-linear-gradient(-45deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 50%)',
  ].join(', '),
  backgroundSize: '28px 28px',
};

export default function AboutUs() {
  return (
    <div className="min-h-screen">

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden bg-[#0c0c0a] pt-36 pb-28 md:pt-44 md:pb-36"
        style={DIAMOND_PATTERN}
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c0c0a] via-transparent to-[#0c0c0a]/80" aria-hidden />
        <div className="layout-prose relative z-10 text-center">
          <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.55em] text-[#85e0e0]/55">
            Tentang Kami · Our Story
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl lg:text-[4rem] lg:leading-[1.08]">
            Collecting the<br />
            <em className="not-italic text-[#85e0e0]">Soul of Malaysia</em>
          </h1>
          <p className="mx-auto mt-8 max-w-2xl text-[15px] leading-[1.8] text-white/65">
            KNOCK was born from a belief that Malaysia's cultural heritage — its myths, sacred crafts, and living traditions — deserves to be celebrated in a form the next generation wants to hold, display, and discover.
          </p>
        </div>
      </section>

      {/* ── Why We Exist ─────────────────────────────────────────── */}
      <section className="layout-prose py-20 md:py-28">
        <div className="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-2 md:gap-20">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.45em] text-stone-400">
              Why We Exist
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-stone-900 md:text-[2.25rem]">
              Culture should be felt, not just observed.
            </h2>
            <div className="mt-5 h-px w-12 bg-[#85e0e0]" />
            <div className="mt-6 space-y-4 text-[15px] leading-[1.75] text-stone-600">
              <p>
                Malaysian heritage lives in museums, textbooks, and festivals — but rarely in the hands of a new generation. There is a gap between the richness of our cultural story and the ways people engage with it today.
              </p>
              <p>
                KNOCK bridges that gap. Each blind box series is rooted in a specific tradition — a myth, a craft, a ritual — and translated into a collectible that carries genuine cultural weight. When you open a KNOCK box, you are not just getting a toy. You are holding a piece of living heritage.
              </p>
              <p>
                We also solved a practical problem: online blind-box shopping relies on flat images that hide the artistry of every sculpt. So we built real-time 3D previews into every product page — letting you appreciate the craft before the surprise.
              </p>
            </div>
          </div>

          <figure className="rounded-3xl bg-stone-900 px-8 py-10 text-center md:px-10 md:py-14">
            <blockquote className="font-serif text-2xl italic leading-snug text-white/85 md:text-3xl">
              "Every texture is a memory; every thread is a dream."
            </blockquote>
            <figcaption className="mt-6 text-[11px] font-bold uppercase tracking-[0.35em] text-white/30">
              — Embroidered Dream Series
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ── Cultural Pillars ──────────────────────────────────────── */}
      <section
        className="relative overflow-hidden bg-[#0c0c0a] py-20 md:py-28"
        style={DIAMOND_PATTERN}
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c0c0a]/90 via-transparent to-[#0c0c0a]/90" aria-hidden />
        <div className="layout-prose relative z-10">
          <div className="mb-14 text-center">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.55em] text-[#85e0e0]/55">
              Akar Budaya · Cultural Roots
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white md:text-[2.25rem]">
              Four traditions. One universe.
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-[14px] leading-relaxed text-white/40">
              Every KNOCK series draws from a specific layer of Malaysian and Nusantara heritage — ancient wisdom reborn as something you can hold.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p) => (
              <div
                key={p.num}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-6 backdrop-blur-sm"
              >
                <span className="mb-5 inline-block text-[11px] font-bold tabular-nums text-[#85e0e0]/40">
                  {p.num}
                </span>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#85e0e0]/50 mb-1.5">
                  {p.subtitle}
                </p>
                <h3 className="font-display text-xl font-bold text-white mb-3">{p.title}</h3>
                <div className="mb-4 h-px w-8 bg-[#85e0e0]/25" />
                <p className="text-[13px] leading-[1.7] text-white/38">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── The Collections ───────────────────────────────────────── */}
      <section className="layout-prose py-20 md:py-28">
        <div className="mb-12 text-center">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.45em] text-stone-400">
            The Collections
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-stone-900 md:text-[2.25rem]">
            Where culture becomes collectible
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-stone-500">
            Each series begins with deep research into a Malaysian cultural tradition, then reinterprets it through contemporary collectible design.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {productsData.slice(0, 3).map((series) => (
            <Link
              key={series.id}
              to={`/product/${series.id}`}
              className="group block overflow-hidden rounded-[1.5rem] border border-stone-200/60 bg-white/60 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden bg-stone-50 p-6">
                <img
                  src={series.image}
                  alt={series.name}
                  className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <h3 className="font-display text-lg font-bold text-stone-900">{series.name}</h3>
                <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-stone-500">
                  {series.description}
                </p>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.25em] text-[#5ecfcf]">
                  Explore series →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Closing manifesto ─────────────────────────────────────── */}
      <section className="bg-stone-100/80 py-16 md:py-20">
        <div className="layout-prose max-w-3xl text-center">
          <p className="font-serif text-2xl italic leading-relaxed text-stone-700 md:text-[1.65rem]">
            "The stories embedded in Malaysian culture are too powerful to remain in the past. Our mission is to make them collectible — to put a piece of that living heritage in your hands."
          </p>
          <div className="mx-auto mt-8 h-px w-16 bg-[#85e0e0]" />
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.35em] text-stone-400">
            The KNOCK Team · Kuala Lumpur, Malaysia
          </p>
          <Link
            to="/product"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-[#0c0c0a] px-9 py-4 text-[11px] font-bold uppercase tracking-[0.25em] text-white transition-all hover:bg-stone-800"
          >
            Start Collecting
          </Link>
        </div>
      </section>

    </div>
  );
}
