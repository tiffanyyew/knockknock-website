import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useProducts } from '../hooks/useProducts';
import { Search, ArrowRight, Boxes } from 'lucide-react';
import { useMemo, useState } from 'react';
import FadeImg from '../components/FadeImg';

export default function Shop() {
  const products = useProducts();
  const [query, setQuery] = useState('');

  const activeProducts = useMemo(() => products.filter(s => s.active !== false), [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeProducts;
    return activeProducts.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q),
    );
  }, [query, activeProducts]);

  const totalChars = useMemo(
    () => activeProducts.reduce((n, s) => n + (s.characters?.length ?? 0), 0),
    [activeProducts],
  );

  return (
    <div className="relative min-h-screen pb-16 pt-24 md:pb-20 md:pt-28">
      <div className="layout-prose relative">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-[12px] text-stone-500">
          <Link to="/" className="transition-colors hover:text-stone-800">
            Home
          </Link>
          <span className="text-stone-300">/</span>
          <span className="font-medium text-stone-700">Shop</span>
        </div>

        <div className="mb-10 rounded-[1.75rem] border border-white/70 bg-white/55 px-5 py-7 shadow-[0_2px_40px_-12px_rgba(0,0,0,0.08)] backdrop-blur-md sm:px-8 sm:py-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.38em] text-stone-400">
                Collectibles
              </p>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl md:text-[2.75rem]">
                Shop all series
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-stone-600">
                Posters, galleries, and character sheets in one flow. Search by name, theme, or series id.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200/90 bg-white/90 px-3 py-1.5 text-xs font-medium text-stone-600">
                  <Boxes className="h-3.5 w-3.5 text-[#5ecfcf]" strokeWidth={2} />
                  {products.length} series
                </span>
                <span className="inline-flex items-center rounded-full border border-stone-200/90 bg-white/90 px-3 py-1.5 text-xs font-medium text-stone-600">
                  {totalChars} characters
                </span>
              </div>
            </div>

            <div className="relative w-full lg:max-w-sm lg:shrink-0">
              <Search className="pointer-events-none absolute left-4 top-1/2 z-[1] h-5 w-5 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search series…"
                className="w-full rounded-2xl border border-stone-200/90 bg-white py-3.5 pl-12 pr-4 text-sm text-stone-800 shadow-sm placeholder:text-stone-400 focus:border-[#85e0e0]/55 focus:outline-none focus:ring-2 focus:ring-[#85e0e0]/22"
                aria-label="Search series"
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300/90 bg-white/50 px-6 py-14 text-center backdrop-blur-sm">
            <p className="font-medium text-stone-600">No series match &ldquo;{query}&rdquo;.</p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 text-sm font-semibold text-[#2d7a7a] hover:underline"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
            {filtered.map((series, index) => (
              <motion.div
                key={series.id}
                initial={{ opacity: 0, y: 36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col overflow-hidden rounded-[1.65rem] border border-white/65 bg-white/60 shadow-[0_2px_32px_-10px_rgba(0,0,0,0.1)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#85e0e0]/28 hover:shadow-[0_22px_44px_-14px_rgba(0,0,0,0.12)]"
              >
                <Link to={`/product/${series.id}`} className="flex flex-1 flex-col">
                  <div className="relative px-5 pt-5 md:px-6 md:pt-6">
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-400">
                        Series
                      </span>
                      {series.featured ? (
                        <span className="rounded-full bg-[#85e0e0]/18 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#2d7a7a]">
                          Featured
                        </span>
                      ) : null}
                    </div>
                    <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white p-3 ring-1 ring-stone-100">
                      <FadeImg
                        src={series.image}
                        alt={series.name}
                        loading="lazy"
                        className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      {/* Dark reveal overlay — desktop hover only */}
                      <div className="hidden md:flex absolute inset-0 flex-col items-center justify-center gap-3 bg-[#0c0c0c]/92 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] rounded-xl">
                        <p className="font-display font-bold tracking-widest uppercase text-[#85e0e0] text-sm">
                          {series.characters.length} Characters
                        </p>
                        <div className="flex flex-wrap justify-center gap-1.5 px-4">
                          {(['Secret', 'Rare', 'Common'] as const).map(rarity => {
                            const count = series.characters.filter(c => c.rarity === rarity).length;
                            if (!count) return null;
                            return (
                              <span key={rarity} className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                rarity === 'Secret' ? 'bg-yellow-400/15 text-yellow-400 ring-1 ring-yellow-400/25' :
                                rarity === 'Rare'   ? 'bg-purple-400/15 text-purple-300 ring-1 ring-purple-400/25' :
                                'bg-white/8 text-white/50 ring-1 ring-white/15'
                              }`}>
                                {count} {rarity}
                              </span>
                            );
                          })}
                        </div>
                        <p className="text-white/30 text-[10px] tracking-[0.3em] uppercase mt-1">Click to explore</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5 pt-4 md:p-6">
                    <h3 className="font-display text-lg font-semibold leading-snug text-stone-900 md:text-xl">
                      {series.name}
                    </h3>
                    <p className="mt-2 line-clamp-4 flex-1 whitespace-pre-line text-[13px] leading-relaxed text-stone-600">
                      {series.description}
                    </p>
                    {/* Mobile-only rarity badges */}
                    <div className="md:hidden flex flex-wrap gap-1 mb-3">
                      {(['Secret', 'Rare', 'Common'] as const).map(rarity => {
                        const count = series.characters.filter(c => c.rarity === rarity).length;
                        if (!count) return null;
                        return (
                          <span key={rarity} className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            rarity === 'Secret' ? 'bg-yellow-400/12 text-yellow-600 ring-1 ring-yellow-400/25' :
                            rarity === 'Rare'   ? 'bg-purple-100 text-purple-600 ring-1 ring-purple-200' :
                            'bg-stone-100 text-stone-400 ring-1 ring-stone-200'
                          }`}>
                            {count} {rarity}
                          </span>
                        );
                      })}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-4">
                      <span className="text-base font-bold text-stone-900">RM{series.price.toFixed(2)}</span>
                      <span className="flex items-center gap-1 text-sm font-semibold text-[#2d7a7a]">
                        Open series <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        <p className="mt-12 rounded-2xl border border-stone-200/80 bg-white/50 px-5 py-6 text-center text-[14px] leading-relaxed text-stone-600 backdrop-blur-sm">
          More formats?{' '}
          <Link
            to="/category"
            className="font-semibold text-stone-900 underline decoration-[#85e0e0]/70 underline-offset-4 hover:decoration-[#85e0e0]"
          >
            Browse categories
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
