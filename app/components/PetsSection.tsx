/*
 * "For the Love of Dogs & Cats" (Sydney, Nov 2026) — replaces Trending &
 * Popular on the home page. Seasonal pet pieces featured large, year-round
 * pet favorites below, and a link to the Dogs & Cats collection. Every
 * product in that collection shows automatically (home loader); see
 * sortPets for how they're grouped.
 *
 * Seasons: Oct 1 – Dec 25 the featured row is Holiday (deep green, bow);
 * Dec 26 – Feb 14 it's Valentine's (soft blush, hearts; Sydney, Dec 2026);
 * the rest of the year there's no featured row and the section is blush.
 */
import {Link} from 'react-router';
import {ResponsiveImg} from '~/components/ResponsiveImg';
import bow from '~/assets/home/bow-watercolor.png';

export type PetProduct = {
  handle: string;
  title: string;
  image: string | null;
  price: number | null;
};

/** Holiday pieces lead in this order; any other holiday product follows. */
const HOLIDAY_ORDER = [
  'personalized-christmas-dog-gift-tags-customize-your-dog-breed',
  'personalized-dog-bow-stationery-set-stationary-dog-breed-flat-notecards-christmas-bow-dog-lover-gift',
  'plaid-dog-christmas-card-happy-pawlidays-holiday-photo-card-for-dogs',
];

/** Short display names (Shopify titles are long, keyword-heavy listings). */
const NAMES: Record<string, string> = {
  'personalized-christmas-dog-gift-tags-customize-your-dog-breed': 'Christmas Dog Gift Tags',
  'personalized-dog-bow-stationery-set-stationary-dog-breed-flat-notecards-christmas-bow-dog-lover-gift':
    'Dog & Christmas Bow Notecards',
  'plaid-dog-christmas-card-happy-pawlidays-holiday-photo-card-for-dogs': 'Happy Pawlidays Photo Card',
  'custom-dog-stationery-stationary-choose-your-dog-breed-custom-canine-notecards-dog-lover-gift-ability-to-add-multiple-dogs-1':
    'Dog Stationery',
  'custom-cat-stationery-stationary-choose-your-cat-breed-cat-lover-gift': 'Cat Stationery',
  'personalized-dog-notepad-dog-lover-gift-customize-with-dog-of-your-choice-name-customize-with-multiple-dogs':
    'Dog Notepad',
  'personalized-cat-notepad-cat-lover-gift-customize-with-cat-of-your-choice-name-customize-with-multiple-cats':
    'Cat Notepad',
  'custom-dog-coasters-customize-dog-breed-text': 'Dog Coasters',
  'personalized-dog-bookmark-customize-your-dog-breed-and-text': 'Dog Bookmark',
};

/** Everything in the Dogs & Cats collection shows on its own (Sydney, Nov
 * 2026): seasonal pieces in the featured row while their season runs,
 * everything else in Year-round favorites, ordered stationery → notepads →
 * coasters → the rest. Out of season, holiday / Valentine's pieces hide. */
const isHoliday = (t: string) => /christmas|holiday|pawlidays|\bbow\b/i.test(t);
const isValentine = (t: string) => /valentine/i.test(t);
const KIND_ORDER = [/stationery|notecard/i, /notepad/i, /coaster/i, /tag/i, /bookmark/i];
const kindRank = (t: string) => {
  const i = KIND_ORDER.findIndex((r) => r.test(t.split('|')[0]));
  return i === -1 ? KIND_ORDER.length : i;
};

const name = (p: PetProduct) =>
  NAMES[p.handle] ??
  p.title
    .split('|')[0]
    .replace(/\s*\/\s*Stationary\b/i, '')
    .replace(/^(Personalized|Custom)\s+/i, '')
    .trim();
const script = {fontFamily: "'Parisian Script', 'Great Vibes', cursive", lineHeight: 0.9} as const;

type Season = 'holiday' | 'valentine' | null;
function petSeason(d = new Date()): Season {
  const m = d.getMonth(); // 0 = Jan
  const day = d.getDate();
  if (m >= 9 && !(m === 11 && day > 25)) return 'holiday'; // Oct 1 – Dec 25
  if ((m === 11 && day > 25) || m === 0 || (m === 1 && day <= 14)) return 'valentine'; // Dec 26 – Feb 14
  return null;
}

function sortPets(products: PetProduct[], season: Season) {
  const shown = products.filter((p) => !isValentine(p.title) || season === 'valentine');
  const holiday =
    season === 'holiday'
      ? shown.filter((p) => isHoliday(p.title))
      : season === 'valentine'
        ? shown.filter((p) => isValentine(p.title))
        : [];
  holiday.sort((a, b) => {
    const ia = HOLIDAY_ORDER.indexOf(a.handle);
    const ib = HOLIDAY_ORDER.indexOf(b.handle);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  const everyday = shown
    .filter((p) => !holiday.includes(p) && !isHoliday(p.title) && !isValentine(p.title))
    .sort((a, b) => kindRank(a.title) - kindRank(b.title) || Number(/cat/i.test(a.title)) - Number(/cat/i.test(b.title)));
  return {holiday, everyday};
}

/** Small outline heart (Valentine's season). */
function Heart({className = ''}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 22" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M12 20.5S2 14.2 2 7.6A5.1 5.1 0 0 1 7.2 2.5c2 0 3.7 1.1 4.8 2.8 1.1-1.7 2.8-2.8 4.8-2.8A5.1 5.1 0 0 1 22 7.6c0 6.6-10 12.9-10 12.9Z" />
    </svg>
  );
}

// Colors: deep green for the holidays, soft blush the rest of the year.
const THEMES = {
  green: {
    bg: 'bg-[#123D2E]', text: 'text-white', soft: 'text-white/80', eyebrow: 'text-white/75',
    accent: 'text-[#E9D3A6]', hover: 'group-hover:text-[#E9D3A6]', rule: 'bg-white/25',
    ring: 'group-hover:ring-[#E9D3A6]', badge: 'text-[#A8322D]', cardHover: 'group-hover:text-[#A8322D]',
    button: 'bg-white text-[#123D2E] hover:bg-[#E9D3A6]',
  },
  blush: {
    bg: 'bg-[#F5E6E3]', text: 'text-[#2D2D2D]', soft: 'text-[#2D2D2D]/75', eyebrow: 'text-[#2D2D2D]/70',
    accent: 'text-[#B4536A]', hover: 'group-hover:text-[#B4536A]', rule: 'bg-[#B4536A]/25',
    ring: 'group-hover:ring-[#E8B9C1]', badge: 'text-[#B4536A]', cardHover: 'group-hover:text-[#B4536A]',
    button: 'bg-[#2D2D2D] text-white hover:bg-[#B4536A]',
  },
} as const;

export default function PetsSection({products}: {products: PetProduct[]}) {
  const season = petSeason();
  const {holiday, everyday} = sortPets(products, season);
  if (!holiday.length && !everyday.length) return null;
  const t = THEMES[season === 'holiday' ? 'green' : 'blush'];
  const featuredCols =
    holiday.length >= 5 ? 'sm:grid-cols-3 lg:grid-cols-5'
      : holiday.length === 4 ? 'sm:grid-cols-3 lg:grid-cols-4'
        : holiday.length <= 2 ? 'sm:grid-cols-2 sm:max-w-3xl sm:mx-auto'
          : 'sm:grid-cols-3';

  return (
    <section className={`py-20 lg:py-24 ${t.bg}`} aria-labelledby="pets-title">
      <div className="container max-w-6xl">
        <div className="text-center mb-12">
          {season === 'holiday' ? (
            <ResponsiveImg
              src={bow}
              sizes="160px"
              alt=""
              width={660}
              height={566}
              loading="lazy"
              className="mx-auto mb-5 w-[120px] md:w-[150px] h-auto drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]"
            />
          ) : (
            <div aria-hidden className={`flex items-center justify-center gap-3 mb-5 ${t.accent}`}>
              <span className="h-px w-10 bg-current opacity-40" />
              <Heart className="w-4 h-4 opacity-70" />
              <Heart className="w-6 h-6" />
              <Heart className="w-4 h-4 opacity-70" />
              <span className="h-px w-10 bg-current opacity-40" />
            </div>
          )}
          <p className={`font-sans font-medium text-xs tracking-[0.3em] uppercase mb-4 ${t.eyebrow}`}>
            For the Love of Dogs &amp; Cats
          </p>
          <h2
            id="pets-title"
            className={`font-serif font-medium text-[2.2rem] md:text-[2.8rem] leading-tight ${t.text}`}
          >
            Made for the{' '}
            <span
              className={`inline-block ml-[0.3em] mr-[0.12em] align-[-0.04em] ${t.accent}`}
              style={{...script, fontSize: '1.3em'}}
            >
              furry
            </span>{' '}
            family
          </h2>
          <p className={`font-sans font-light text-base max-w-xl mx-auto mt-4 leading-relaxed ${t.soft}`}>
            Choose their breed or send us a photo, and add up to four
            pets. Hand-painted portraits as one of a kind as they are.
          </p>
        </div>

        {/* Seasonal pieces (Holiday or Valentine's), featured large */}
        {holiday.length > 0 && (
          <ul className={`flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid ${featuredCols} sm:gap-5 lg:gap-6 sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
            {holiday.map((p) => (
              <li key={p.handle} className="snap-center shrink-0 w-[78%] sm:w-auto">
                <Link
                  to={`/products/${p.handle}`}
                  prefetch="intent"
                  className="group block h-full bg-white shadow-[0_12px_30px_-18px_rgba(45,45,45,0.35)] hover:shadow-[0_18px_40px_-18px_rgba(45,45,45,0.45)] hover:-translate-y-0.5 transition-all"
                >
                  <div className="relative aspect-square overflow-hidden">
                    {p.image && (
                      <img
                        src={`${p.image}${p.image.includes('?') ? '&' : '?'}width=800`}
                        alt={name(p)}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                  <div className="px-5 py-5 text-center">
                    {/* Under the photo so it never covers the artwork (Sydney). */}
                    <span className={`mb-2 font-sans font-medium text-[10px] tracking-[0.22em] uppercase inline-flex items-center gap-1 ${t.badge}`}>
                      {season === 'holiday' ? (
                        <ResponsiveImg src={bow} sizes="40px" alt="" width={660} height={566} className="w-[22px] h-auto" />
                      ) : (
                        <Heart className="w-3.5 h-3.5" />
                      )}
                      {season === 'holiday' ? 'Holiday' : 'Valentine\u2019s'}
                    </span>
                    <p className={`font-serif text-[1.2rem] text-[#2D2D2D] leading-snug transition-colors ${t.cardHover}`}>
                      {name(p)}
                    </p>
                    {p.price ? (
                      <p className="font-sans text-sm text-[#2D2D2D]/60 mt-1">
                        From ${p.price.toFixed(2)}
                      </p>
                    ) : null}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {/* Year-round favorites */}
        {everyday.length > 0 && (
          <>
            <div className="flex items-center gap-4 mt-16 mb-8">
              <span aria-hidden className={`h-px flex-1 ${t.rule}`} />
              <p className={`font-sans font-medium text-[11px] tracking-[0.25em] uppercase ${t.eyebrow}`}>
                Year-round favorites
              </p>
              <span aria-hidden className={`h-px flex-1 ${t.rule}`} />
            </div>
            <ul className={`flex gap-5 overflow-x-auto snap-x pb-2 -mx-4 px-4 lg:mx-0 lg:px-0 lg:grid ${everyday.length > 6 ? "lg:grid-cols-4 lg:gap-y-8 lg:max-w-4xl lg:mx-auto" : "lg:grid-cols-6"} lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
              {everyday.map((p) => (
                <li key={p.handle} className="snap-start shrink-0 w-36 lg:w-auto">
                  <Link to={`/products/${p.handle}`} prefetch="intent" className="group block text-center">
                    <div className={`aspect-square overflow-hidden rounded-full bg-white ring-4 ring-white shadow-[0_10px_24px_-14px_rgba(45,45,45,0.4)] ${t.ring} transition-all`}>
                      {p.image && (
                        <img
                          src={`${p.image}${p.image.includes('?') ? '&' : '?'}width=400`}
                          alt={name(p)}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                        />
                      )}
                    </div>
                    <p className={`font-serif text-[1.02rem] leading-snug mt-4 transition-colors ${t.text} ${t.hover}`}>
                      {name(p)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="text-center mt-14">
          <Link
            to="/collections/dogs"
            className={`inline-flex items-center gap-2 px-9 py-3.5 font-sans font-medium text-[12px] tracking-[0.18em] uppercase transition-colors ${t.button}`}
          >
            Shop All Dogs &amp; Cats <span aria-hidden>&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
