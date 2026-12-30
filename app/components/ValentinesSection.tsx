/*
 * Valentine's Day on the home page (Sydney, Dec 2026). Deep rose with white
 * cards: the best of the Valentine's Day collection (pet pieces left to the
 * Dogs & Cats section further down), a button to the whole collection and
 * one to the Three Hearts notecards, whose page shows the matching set. Shows Dec 26 – Feb 14 only
 * (~/lib/seasons); the products come from the home loader.
 */
import {Link} from 'react-router';
import {homeSeason} from '~/lib/seasons';

export type ValentineProduct = {
  handle: string;
  title: string;
  image: string | null;
  price: number | null;
};

/** Stationery first, then tags, then party pieces (Sydney's best sellers). */
const ORDER = [
  'three-hearts-personalized-stationery-with-name-valentines-stationery-love-stationary-personalized-flat-notecards-with-three-hearts-1',
  'personalized-valentines-day-notepad',
  'personalized-valentines-day-gift-tags-v-day-bag-tags-for-kids-and-adults',
  'galentine-wine-tags-personalized-valentine-party-water-bottle-prosecco-champagne-tags-valentines-day',
  'valentines-galentines-dinner-place-cards-set-of-6-printed-cards-galentines-activity-valentines-party',
  'valentines-day-gift-favor-tags-or-stickers-for-girls-boys-v-day-kids-treat-tags-custom-personalized-valentines-candy-tags-or-stickers',
  'galentines-wine-tags-galentines-champagne-wine-prosecco-tags-galentines-party-favors',
  'personalized-valentines-squeeze-pouch-tags-and-stickers-for-kids-applesauce-packet-tags-for-kids',
  'personalized-valentines-bubble-tags-and-stickers-for-kids-bubble-gift-tags-and-favors-for-kids-printed-or-pdf-printable-file',
];

/** Short display names (Shopify titles are long, keyword-heavy listings). */
const NAMES: Record<string, string> = {
  [ORDER[0]]: 'Three Hearts Notecards',
  [ORDER[1]]: 'Valentine\u2019s Day Notepad',
  [ORDER[2]]: 'Valentine\u2019s Gift Tags',
  [ORDER[3]]: 'Galentine & Valentine Wine Tags',
  [ORDER[4]]: 'Galentine\u2019s Dinner Place Cards',
  [ORDER[5]]: 'Valentine\u2019s Favor Tags & Stickers',
  [ORDER[6]]: 'Galentine\u2019s Wine Tags',
  [ORDER[7]]: 'Squeeze Pouch Tags & Stickers',
  [ORDER[8]]: 'Bubble Tags & Stickers',
};

const name = (p: ValentineProduct) =>
  NAMES[p.handle] ?? p.title.split('|')[0].replace(/^(Personalized|Custom)\s+/i, '').trim();
const rank = (p: ValentineProduct) => {
  const i = ORDER.indexOf(p.handle);
  return i === -1 ? ORDER.length : i;
};
const sized = (url: string, w: number) => `${url}${url.includes('?') ? '&' : '?'}width=${w}`;
const script = {fontFamily: "'Parisian Script', 'Great Vibes', cursive", lineHeight: 0.9} as const;

function Heart({className = '', filled = false}: {className?: string; filled?: boolean}) {
  return (
    <svg viewBox="0 0 24 22" aria-hidden className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4">
      <path d="M12 20.5S2 14.2 2 7.6A5.1 5.1 0 0 1 7.2 2.5c2 0 3.7 1.1 4.8 2.8 1.1-1.7 2.8-2.8 4.8-2.8A5.1 5.1 0 0 1 22 7.6c0 6.6-10 12.9-10 12.9Z" />
    </svg>
  );
}

export default function ValentinesSection({products}: {products: ValentineProduct[]}) {
  if (homeSeason() !== 'valentine') return null;
  const shown = products
    .filter((p) => !/\b(dog|cat)\b/i.test(p.title))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 8);
  if (!shown.length) return null;

  return (
    <section className="relative py-20 lg:py-24 bg-[#8E2A45] overflow-hidden" aria-labelledby="valentines-title">
      {/* Faint scattered hearts behind everything. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='%23fff'%3E%3Cpath d='M30 44s-12-7.6-12-15.5A6.2 6.2 0 0 1 24.3 22c2.4 0 4.4 1.3 5.7 3.4 1.3-2.1 3.3-3.4 5.7-3.4A6.2 6.2 0 0 1 42 28.5C42 36.4 30 44 30 44Z'/%3E%3Cpath d='M88 102s-7-4.4-7-9a3.6 3.6 0 0 1 3.7-3.8c1.4 0 2.6.8 3.3 2 .7-1.2 1.9-2 3.3-2A3.6 3.6 0 0 1 95 93c0 4.6-7 9-7 9Z'/%3E%3C/g%3E%3C/svg%3E\")",
          backgroundSize: '120px 120px',
        }}
      />
      <div className="relative container max-w-6xl">
        <div className="text-center mb-12">
          <div aria-hidden className="flex items-center justify-center gap-3 mb-5 text-[#F4C9D2]">
            <span className="h-px w-10 md:w-16 bg-current opacity-50" />
            <Heart className="w-4 h-4" />
            <Heart className="w-6 h-6" filled />
            <Heart className="w-4 h-4" />
            <span className="h-px w-10 md:w-16 bg-current opacity-50" />
          </div>
          <p className="font-sans font-medium text-xs tracking-[0.3em] uppercase text-white/80 mb-4">
            Valentine&rsquo;s Day &middot; February 14
          </p>
          <h2
            id="valentines-title"
            className="font-serif font-medium text-[2.2rem] md:text-[2.8rem] text-white leading-tight"
          >
            Little notes of{' '}
            <span
              className="inline-block ml-[0.15em] text-[#F4C9D2] align-[-0.04em]"
              style={{...script, fontSize: '1.35em'}}
            >
              love
            </span>
          </h2>
          <p className="font-sans font-light text-base text-white/85 max-w-xl mx-auto mt-5 leading-relaxed">
            Personalized notecards, notepads, tags and party pieces for your
            Valentine, your Galentines and the little ones.
          </p>
        </div>

        <ul className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-4 sm:gap-5 lg:gap-6 sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {shown.map((p) => (
            <li key={p.handle} className="snap-center shrink-0 w-[70%] sm:w-auto">
              <Link
                to={`/products/${p.handle}`}
                prefetch="intent"
                className="group block h-full bg-white shadow-[0_14px_30px_-18px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-18px_rgba(0,0,0,0.55)] transition-all"
              >
                <div className="aspect-square overflow-hidden bg-[#FBF1F2]">
                  {p.image && (
                    <img
                      src={sized(p.image, 600)}
                      alt={name(p)}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <div className="px-4 py-4 text-center">
                  <p className="font-serif text-[1.08rem] text-[#2D2D2D] leading-snug group-hover:text-[#8E2A45] transition-colors">
                    {name(p)}
                  </p>
                  {p.price ? (
                    <p className="font-sans text-sm text-[#2D2D2D]/60 mt-1">From ${p.price.toFixed(2)}</p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-col sm:flex-row gap-3 justify-center items-center">
          <Link
            to="/collections/valentines-day"
            className="inline-flex items-center gap-2 px-9 py-3.5 bg-white text-[#8E2A45] font-sans font-medium text-[12px] tracking-[0.18em] uppercase hover:bg-[#F4C9D2] transition-colors"
          >
            Shop All Valentine&rsquo;s <span aria-hidden>&rarr;</span>
          </Link>
          <Link
            to={`/products/${ORDER[0]}`}
            className="inline-flex items-center gap-2 px-9 py-3.5 ring-1 ring-white/70 text-white font-sans font-medium text-[12px] tracking-[0.18em] uppercase hover:bg-white/10 transition-colors"
          >
            The Matching Set &middot; Save 10% <span aria-hidden>&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
