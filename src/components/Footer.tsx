import { Link } from 'react-router-dom';

const BATIK_BG = {
  backgroundImage: "url('/batik-tile-dark.svg')",
  backgroundSize: '90px 90px',
  backgroundRepeat: 'repeat' as const,
};

type NavLink = { label: string; to: string; href?: never } | { label: string; href: string; to?: never };

const NAV_COLS: { heading: string; links: NavLink[] }[] = [
  {
    heading: 'Shop',
    links: [
      { label: 'All Series', to: '/product' },
      { label: 'Categories', to: '/category' },
      { label: 'Phone Cases', to: '/category/phone-case' },
      { label: 'Keychains', to: '/category/keychain' },
    ],
  },
  {
    heading: 'Explore',
    links: [
      { label: 'Collection', to: '/collection' },
      { label: 'Unboxing', to: '/unboxing' },
      { label: 'Wishlist', to: '/wishlist' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About Us', to: '/about-us' },
      { label: 'Our Heritage', to: '/about-us' },
      { label: 'Contact', href: 'mailto:hello@knocktoys.my' },
    ],
  },
];

export default function Footer() {
  return (
    <footer
      className="relative z-10 mt-auto border-t border-white/[0.07] bg-[#0c0c0a] text-white"
      style={BATIK_BG}
    >
      <div className="pointer-events-none absolute inset-0 bg-[#0c0c0a]/90" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent to-[#0c0c0a]/60" aria-hidden />

      <div className="layout-prose relative z-10">

        {/* ── Top: manifesto + nav ──────────────────────────── */}
        <div className="grid grid-cols-1 gap-14 py-16 md:grid-cols-[1fr_auto] md:gap-16 md:py-20">

          {/* Brand */}
          <div className="max-w-full sm:max-w-[320px]">
            <Link to="/">
              <span className="font-logo text-2xl font-bold tracking-wide" style={{ color: '#85e0e0' }}>
                KNOCKKNOCK
              </span>
            </Link>
            <p className="mt-4 text-[14px] leading-[1.8] text-stone-400">
              Celebrating the living culture of the Nusantara through collectible art — blind boxes rooted in Malaysian heritage, crafted for a new generation of collectors.
            </p>

            {/* Social icons */}
            <div className="mt-6 flex gap-2.5">
              <span
                title="Instagram — coming soon"
                className="flex h-8 w-8 cursor-default items-center justify-center rounded-full border border-white/10 text-stone-600 transition-colors hover:border-white/20 hover:text-stone-400"
              >
                <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </span>
              <span
                title="X / Twitter — coming soon"
                className="flex h-8 w-8 cursor-default items-center justify-center rounded-full border border-white/10 text-stone-600 transition-colors hover:border-white/20 hover:text-stone-400"
              >
                <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
                </svg>
              </span>
              <a
                href="mailto:hello@knocktoys.my"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-stone-600 transition-colors hover:border-white/20 hover:text-stone-400"
                title="hello@knocktoys.my"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
              </a>
            </div>
          </div>

          {/* Nav columns */}
          <div className="grid grid-cols-3 gap-x-4 gap-y-10 text-[13px] sm:flex sm:flex-wrap sm:gap-x-12">
            {NAV_COLS.map((col) => (
              <div key={col.heading}>
                <h4 className="mb-4 text-[10px] font-bold uppercase tracking-[0.32em] text-stone-500">
                  {col.heading}
                </h4>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.href
                        ? <a href={link.href} className="text-stone-400 transition-colors hover:text-white">{link.label}</a>
                        : <Link to={link.to!} className="text-stone-400 transition-colors hover:text-white">{link.label}</Link>
                      }
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* ── Cultural tagline strip ────────────────────────── */}
        <div className="border-t border-white/[0.06] py-5">
          <p className="text-center text-[10px] font-bold uppercase tracking-[0.55em] text-stone-700">
            Akar Budaya &nbsp;·&nbsp; Celebrating Malaysian Heritage &nbsp;·&nbsp; Nusantara Universe
          </p>
        </div>

        {/* ── Bottom bar ───────────────────────────────────── */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] py-6 text-[11px] text-stone-600 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <p>© {new Date().getFullYear()} KNOCKKNOCK.</p>
            <span className="text-stone-700">·</span>
            <p className="font-semibold tracking-wide text-[#85e0e0]/35">Made in Malaysia</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
