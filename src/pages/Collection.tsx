import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useProducts } from '../hooks/useProducts';
import { useStore } from '../store/useStore';
import { PackageOpen } from 'lucide-react';
import FadeImg from '../components/FadeImg';

export default function Collection() {
  const products = useProducts();
  const collection = useStore((state) => state.collection);

  const totalCount = products.flatMap((s) => s.characters).length;
  const unlockedCount = collection.length;

  // Only series that have at least one collected character
  const collectedBySeries = products
    .map((series) => ({
      id: series.id,
      name: series.name,
      image: series.image,
      characters: series.characters.filter((c) => collection.includes(c.id)),
    }))
    .filter((s) => s.characters.length > 0);

  return (
    <div className="min-h-screen bg-stone-50/40 pb-24 pt-28">
      <div className="layout-prose">

        {/* ── Header ─────────────────────────────────────────── */}
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.45em] text-stone-400">
              Koleksi Saya · My Collection
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-stone-900 md:text-4xl">
              My Collection
            </h1>
            <div className="mt-4 h-px w-12 bg-stone-800/60" />
          </div>

          {unlockedCount > 0 && (
            <div className="flex items-center gap-5 rounded-2xl border border-stone-200 bg-white px-6 py-4 shadow-sm">
              <div>
                <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[0.32em] text-stone-400">
                  Collected
                </p>
                <p className="text-2xl font-bold tabular-nums text-stone-900">
                  {unlockedCount}
                  <span className="font-normal text-stone-300"> / {totalCount}</span>
                </p>
              </div>
              <div className="h-10 w-px bg-stone-100" />
              <div className="min-w-[100px] sm:min-w-[120px]">
                <div className="mb-1.5 flex items-center justify-between gap-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-stone-400">
                    Progress
                  </p>
                  <p className="text-[11px] font-bold text-[#5ecfcf]">
                    {Math.round((unlockedCount / totalCount) * 100)}%
                  </p>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.round((unlockedCount / totalCount) * 100)}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className="h-full rounded-full bg-[#5ecfcf]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Content ────────────────────────────────────────── */}
        {collectedBySeries.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center gap-6 rounded-3xl border border-dashed border-stone-200 bg-white py-24 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-stone-100 bg-stone-50">
              <PackageOpen className="h-7 w-7 text-stone-300" />
            </div>
            <div>
              <p className="font-display text-[15px] font-semibold text-stone-700">
                Your collection is empty
              </p>
              <p className="mt-1.5 text-[13px] text-stone-400">
                Purchase a blind box to discover your first character.
              </p>
            </div>
            <Link
              to="/product"
              className="rounded-full bg-stone-900 px-7 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-stone-700"
            >
              Browse series
            </Link>
          </div>
        ) : (
          /* Series groups */
          <div className="space-y-14">
            {collectedBySeries.map((series, si) => (
              <motion.section
                key={series.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: si * 0.08, duration: 0.35 }}
              >
                {/* Series heading */}
                <div className="mb-5 flex items-center gap-4">
                  <div className="h-px flex-1 bg-stone-200" />
                  <p className="shrink-0 text-[10px] font-bold uppercase tracking-[0.4em] text-stone-400">
                    {series.name}
                  </p>
                  <div className="h-px flex-1 bg-stone-200" />
                </div>

                {/* Character grid */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
                  {series.characters.map((char, ci) => (
                    <motion.div
                      key={char.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: si * 0.08 + ci * 0.05, duration: 0.3 }}
                    >
                      <Link
                        to={`/character/${char.id}`}
                        className="group block overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                      >
                        <div className="relative aspect-square overflow-hidden bg-stone-50">
                          <FadeImg
                            src={char.image}
                            alt={char.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                          />
                          <span
                            className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                              char.rarity === 'Secret'
                                ? 'bg-[#0c0c0a] text-[#85e0e0]'
                                : char.rarity === 'Rare'
                                ? 'bg-white/90 text-stone-700 shadow-sm'
                                : 'bg-white/75 text-stone-400'
                            }`}
                          >
                            {char.rarity}
                          </span>
                        </div>
                        <div className="px-3.5 py-3">
                          <p className="font-display text-[13px] font-semibold leading-snug text-stone-900">
                            {char.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-stone-400">{series.name}</p>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.section>
            ))}

            {/* Footer CTA */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-stone-200/70 bg-white px-6 py-5 shadow-sm">
              <p className="text-[13px] font-medium text-stone-600">
                Discover more characters in each series.
              </p>
              <Link
                to="/product"
                className="shrink-0 rounded-full bg-stone-900 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-stone-700"
              >
                Shop series →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
