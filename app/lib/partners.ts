/*
 * Partner store pages — /partners/<handle>.
 *
 * A co-branded page for a retail partner showing only a curated collection
 * (a Shopify collection whose handle starts with "partner-"; add or remove
 * products there in Shopify admin), with search and sort. Visiting the page
 * puts the partner's discount code on the shopper's cart automatically, so
 * it's applied at checkout. The code itself is a Shopify discount limited to
 * the partner's collection.
 *
 * Pages are unlisted (no menu links, noindex): partners share the link with
 * their customers.
 *
 * To add a partner: create a "Partner - <Name>" collection in Shopify (handle
 * partner-<name>), publish it to the Hydrogen storefront, create the discount
 * code, then add an entry below (logo files go in app/assets/partners/).
 */
import ellieBingLogo from '~/assets/partners/ellie-bing.png';
import ellieBingShare from '~/assets/partners/ellie-bing-share.jpg';
import carmonWeedenLogo from '~/assets/partners/carmon-weeden.png';
import carmonWeedenShare from '~/assets/partners/carmon-weeden-share.jpg';
import boxwoodCottageShare from '~/assets/partners/boxwood-cottage-share.jpg';
import boxwoodCottageStorefront from '~/assets/partners/boxwood-cottage-storefront.jpg';
import cahillEditLogo from '~/assets/partners/cahill-edit.png';
import cahillEditShare from '~/assets/partners/cahill-edit-share.jpg';
import caroleesLogo from '~/assets/partners/carolees.png';
import caroleesShare from '~/assets/partners/carolees-share.jpg';
import cornerstoneShare from '~/assets/partners/cornerstone-share.jpg';
import willowTreeShare from '~/assets/partners/willow-tree-share.jpg';

export type Partner = {
  handle: string;
  name: string;
  /**
   * Shopify collection handle with the curated products; null = every
   * product in the shop (same as Shop All).
   */
  collection: string | null;
  /** Applied to the cart on visit; leave empty for no discount. */
  discountCode: string;
  /** Shown on the page, e.g. 15 → "15% off". null = don't state an amount. */
  discountPercent: number | null;
  /**
   * White label: the page shows only the partner's brand — no Winsome Life
   * header, menu or footer, and no "The Winsome Life" mentions on the page
   * or in its link preview. (Product pages, cart and checkout are still The
   * Winsome Life's.)
   */
  whiteLabel?: boolean;
  /**
   * Customer link + commission (Sydney, Nov 2026): the partner forwards
   * /shop/<handle> to their customers, who pay full price (no discount). We
   * pay the partner this % of each order's product total afterwards; their
   * Store link shows what they've earned (/partners/<handle>/earnings).
   * Orders are marked by a "Partner referral" cart attribute.
   */
  commission?: {percent: number; since: string};
  /** Small line under the partner's name, e.g. "Lake Geneva, WI". */
  location?: string;
  /** Short welcome under the heading. */
  intro: string;
  /** Partner logo (image URL); null shows their name as a wordmark. */
  logo: string | null;
  /** Optional photo (e.g. their storefront), shown framed above the name. */
  photo?: string;
  /** Round logo (shown with a soft white ring). */
  logoRound?: boolean;
  /**
   * Show the Customer view (no prices) / Store view toggle. Customer view is
   * also reachable at ?view=customer.
   */
  viewToggle?: boolean;
  /**
   * 1200×630 picture shown when the link is texted or shared (made from
   * scripts/partner-share-template.html). null = the first product photo.
   */
  shareImage: string | null;
  website?: string;
  /** Partner brand colors for the page header. */
  colors: {background: string; text: string; accent: string};
};

export const PARTNERS: Record<string, Partner> = {
  'ellie-bing': {
    handle: 'ellie-bing',
    name: 'Ellie Bing',
    collection: 'partner-ellie-bing',
    // Shopify code discount: 35% off the partner collection only.
    discountCode: 'ELLIEBING35',
    discountPercent: 35,
    intro:
      'A curated collection of The Winsome Life’s personalized stationery, chosen especially for Ellie Bing customers.',
    logo: ellieBingLogo,
    shareImage: ellieBingShare,
    website: 'https://www.elliebing.com',
    // Ellie Bing's light blue with their deeper blue as the accent (from
    // their website); the black logo reads clearly on the light blue.
    colors: {background: '#CAEFF6', text: '#111111', accent: '#4679B9'},
  },
  'carmon-weeden': {
    handle: 'carmon-weeden',
    name: 'Carmon Weeden',
    // White label (Sydney, Nov 2026).
    whiteLabel: true,
    collection: 'partner-carmon-weeden',
    // Shopify code discount CARMONW30: 30% off (most collections), ends
    // Dec 31, 2026.
    discountCode: 'CARMONW30',
    discountPercent: 30,
    intro:
      'A curated collection of personalized stationery, chosen especially for Carmon Weeden customers.',
    logo: carmonWeedenLogo,
    logoRound: true,
    // Customers get their own full-price link (/shop/carmon-weeden); Carmon
    // earns 30% of those orders (Sydney, Nov 2026). Replaces the Customer
    // view toggle.
    commission: {percent: 30, since: '2026-11-17'},
    shareImage: carmonWeedenShare,
    // Texas burnt orange (Sydney) to set off the purple Events logo.
    colors: {background: '#BF5700', text: '#FFFFFF', accent: '#FFE3C8'},
  },
  'boxwood-cottage': {
    handle: 'boxwood-cottage',
    name: 'Boxwood Cottage',
    collection: 'partner-boxwood-cottage',
    // Shopify code discount Boxwood35: 35% off (most collections), no end date.
    discountCode: 'Boxwood35',
    discountPercent: 35,
    intro:
      'A curated collection of The Winsome Life’s personalized stationery, chosen especially for Boxwood Cottage customers.',
    // Name as a wordmark until we have their logo file (Asheville, NC store).
    logo: null,
    photo: boxwoodCottageStorefront,
    viewToggle: true,
    shareImage: boxwoodCottageShare,
    website: 'https://boxwoodcottageavl.com',
    // Soft sage green (Sydney) with deep green text.
    colors: {background: '#B9C6A6', text: '#26331F', accent: '#4E6343'},
  },
  cornerstone: {
    handle: 'cornerstone',
    name: 'Cornerstone Shop & Gallery',
    location: 'Lake Geneva, WI',
    collection: 'partner-cornerstone',
    // Shopify code discount CORNERSTONE35: 35% off (most collections), no end
    // date. Products copied from Boxwood Cottage (Sydney, Nov 2026).
    discountCode: 'CORNERSTONE35',
    discountPercent: 35,
    intro:
      'A curated collection of The Winsome Life’s personalized stationery, chosen especially for Cornerstone Shop & Gallery customers.',
    // Name as a wordmark until we have their logo file (Lake Geneva, WI).
    logo: null,
    viewToggle: true,
    shareImage: cornerstoneShare,
    website: 'https://cornerstonelakegeneva.com',
    // Their teal (#5C9C9C) as the accent on a light teal, with deep teal
    // text so small type stays readable.
    colors: {background: '#DCEDEC', text: '#1F4D4D', accent: '#5C9C9C'},
  },
  'willow-tree': {
    handle: 'willow-tree',
    name: 'Willow Tree',
    location: 'Westland, MI',
    collection: 'partner-willow-tree',
    // Shopify code discount WillowTree35: 35% off (most collections), no end
    // date. Products copied from Boxwood Cottage (Sydney, Nov 2026).
    discountCode: 'WillowTree35',
    discountPercent: 35,
    intro:
      'A curated collection of The Winsome Life’s personalized stationery, chosen especially for Willow Tree customers.',
    // Name as a wordmark (no logo yet).
    logo: null,
    viewToggle: true,
    shareImage: willowTreeShare,
    // A pretty French blue (Sydney), with deep navy text.
    colors: {background: '#BFD1EA', text: '#1E2E4A', accent: '#3F5F8F'},
  },
  'cahill-edit': {
    handle: 'cahill-edit',
    name: 'Cahill Edit',
    // Every product, minus anything Cahill Edit asks to remove (Sydney, Nov
    // 2026): a Shopify collection of all active products (add-ons left out);
    // removals are applied as exclusions on that collection, so new products
    // still show up on their own.
    collection: 'partner-cahill-edit',
    // Shopify code discount CAHILL35: 35% off the entire order, no end date.
    discountCode: 'CAHILL35',
    discountPercent: 35,
    intro:
      'The full collection of The Winsome Life’s personalized stationery, especially for Cahill Edit customers.',
    logo: cahillEditLogo,
    viewToggle: true,
    shareImage: cahillEditShare,
    // Their olive green on a soft cream (from their logo).
    colors: {background: '#F4F2E9', text: '#5F6E3A', accent: '#7D8950'},
  },
  carolees: {
    handle: 'carolees',
    name: 'Carolee\u2019s',
    location: 'Norcross, GA',
    // Set up like Cahill Edit (Sydney, Nov 2026): every product for now (a
    // Shopify collection of all active products, add-ons left out), with
    // removals applied as exclusions so new products still show up.
    collection: 'partner-carolees',
    // Shopify code discount CAROLEES35: 35% off the entire order, no end date.
    discountCode: 'CAROLEES35',
    discountPercent: 35,
    intro:
      'The full collection of The Winsome Life\u2019s personalized stationery, especially for Carolee\u2019s customers.',
    logo: caroleesLogo,
    viewToggle: true,
    shareImage: caroleesShare,
    website: 'https://carolees.net',
    // Warm ivory with charcoal type and a deeper version of the logo's
    // pale-blue bow as the accent.
    colors: {background: '#FAF7F0', text: '#2B2B2B', accent: '#5E9EA6'},
  },
};

/**
 * Partner pages group products under headings. Each product shows once:
 *  1. Anything in Place Cards goes under "Place Cards" only.
 *  2. Anything with Christmas / Holiday / Thanksgiving in its name goes under
 *     "Christmas / Holiday" only.
 *  3. Otherwise, under the first heading below that it's in a collection for.
 *  Anything left goes under "More Favorites". Headings show in this order;
 *  empty ones are skipped. (Rules per Sydney, Nov 2026.)
 */
export const PARTNER_SECTION_RULES: Array<{
  section: string;
  collection?: string;
  titleMatch?: RegExp;
}> = [
  {section: 'place-cards', collection: 'place-cards'},
  {section: 'christmas-holiday', titleMatch: /christmas|holiday|thanksgiving/i},
];

/**
 * Hand-placed products (by product handle): shown under exactly these
 * headings, ahead of the rules above. A product can sit under several.
 */
export const PARTNER_PLACEMENTS: Record<string, string[]> = {
  // Dog stationery under Dogs & Cats (Sydney)
  'personalized-dog-bow-stationery-set-stationary-dog-breed-flat-notecards-christmas-bow-dog-lover-gift':
    ['dogs'],
  'custom-dog-stationery-stationary-choose-your-dog-breed-custom-canine-notecards-dog-lover-gift-ability-to-add-multiple-dogs-1':
    ['dogs'],
  // Christmas dog gift tags under Dogs & Cats, and also Christmas / Holiday
  'personalized-christmas-dog-gift-tags-customize-your-dog-breed': ['dogs', 'christmas-holiday'],
  // Tennis "Perfect Day" set (in no collection) under Sports
  'personalized-tennis-perfect-day-stationery-set-stationary-tennis-gift-women-tennis-partner-gift-tennis-skirts-ra':
    ['sports-1'],
  'personalized-tennis-perfect-day-stationery-set-stationary-tennis-gift-women-tennis-partner-gift-tennis-skirts-rackets-and-mimosas-1':
    ['sports-1'],
  // Scalloped stationery under Monograms
  'scalloped-stationery-set-with-border': ['monogram-styles'],
  // Fall gift tags under Christmas / Holiday
  'personalized-fall-gift-tags-or-stickers-thanksgiving-gift-tags-thanksgiving-stickers-monogram-fall-gift-tag':
    ['christmas-holiday'],
  // Golf notepad + stationery under Sports, and also Men
  'personalized-golf-notepad-monogram-golf-notepad-golf-lover-gift-golfer-birthday-present-customize-with-text-of-your-choice':
    ['sports-1', 'mens'],
  'personalized-golf-stationery-stationary-golfing-notecards-golfer-gift-mens-womens-golf-gift-monogram-stationery-with-initials-1':
    ['sports-1', 'mens'],
  // Wine tags under Wine Tags
  'personalized-wine-tags-custom-prosecco-champagne-tags-mini-prosecco-tags-customize-with-your-own-art-logo-text':
    ['wine-tags-1'],
  // Tartan plaid wine tags under Wine Tags, and also Christmas / Holiday
  'personalized-tartan-plaid-wine-tags-christmas-water-bottle-tags-prosecco-champagne-tags':
    ['wine-tags-1', 'christmas-holiday'],
  // Bordered stationery set under Monograms and also Men
  'bordered-stationery-set-personalized-mens-and-womens-stationary-bordered-notecards-elegant-notecards-mens-womens-birthday-gift-1':
    ['monogram-styles', 'mens'],
};

/** Heading names that differ from the Shopify collection's title. */
/**
 * "Partner page section" product field (Shopify admin → product →
 * Metafields; Sydney, Nov 2026): its choices, by the heading shown on
 * partner pages, → the section. A product with the field set shows there
 * (up to two), ahead of PARTNER_PLACEMENTS and the rules. Keep these names
 * in step with the field's choices in Shopify.
 */
export const PARTNER_SECTION_CHOICES: Record<string, string> = {
  Monograms: 'monogram-styles',
  Floral: 'floral',
  Seaside: 'seaside',
  Nature: 'nature-1',
  'Family / Couples Stationery': 'classics',
  Christian: 'christian-1',
  'Family / Couples': 'family-couples',
  'Baby / Child': 'baby',
  Men: 'mens',
  Teacher: 'teacher',
  'Business / Professional': 'business-professional',
  Sports: 'sports-1',
  Military: 'military',
  Travel: 'travel',
  'Dogs & Cats': 'dogs',
  'Affinity / Hobbies': 'affinity-hobbies',
  'Greek Life - Sorority & Fraternity': 'greek-life-sorority-fraternity',
  Mahjong: 'mahjong',
  'Wine Tags': 'wine-tags-1',
  'Place Cards': 'place-cards',
  'Christmas / Holiday': 'christmas-holiday',
  'Thanksgiving / Fall': 'fall-autumn',
  Winter: 'winter-1',
  Spring: 'spring-1',
  Summer: 'summer',
  "Valentine's Day": 'valentines-day',
  Easter: 'easter',
  Halloween: 'halloween',
  Graduation: 'graduation',
};

/** PARTNER_PLACEMENTS plus each product's "Partner page section" field
 * (the field wins). `allowed`: only sections that page shows. */
export function partnerPlacementsFor(
  cards: Array<{slug: string; partnerSections?: string[]}>,
  allowed?: ReadonlySet<string>,
): Record<string, string[]> {
  const out: Record<string, string[]> = {...PARTNER_PLACEMENTS};
  for (const c of cards) {
    const picked = (c.partnerSections ?? [])
      .map((name) => PARTNER_SECTION_CHOICES[name])
      .filter((h): h is string => !!h && (!allowed || allowed.has(h)))
      .slice(0, 2);
    if (picked.length) out[c.slug] = picked;
  }
  if (allowed) {
    for (const [slug, hs] of Object.entries(out)) {
      const ok = hs.filter((h) => allowed.has(h));
      if (ok.length) out[slug] = ok;
      else delete out[slug];
    }
  }
  return out;
}

export const PARTNER_SECTION_TITLES: Record<string, string> = {
  classics: 'Family / Couples Stationery',
  'place-cards': 'Place Cards',
  'wine-tags-1': 'Wine Tags',
  'christmas-holiday': 'Christmas / Holiday',
};

export const PARTNER_SECTION_ORDER = [
  'monogram-styles',
  'floral',
  'seaside',
  'nature-1',
  'classics',
  'christian-1',
  'family-couples',
  'baby',
  'mens',
  'teacher',
  'business-professional',
  'sports-1',
  'military',
  'travel',
  'dogs',
  'affinity-hobbies',
  'greek-life-sorority-fraternity',
  'mahjong',
  'wine-tags-1',
  'place-cards',
  'christmas-holiday',
  'fall-autumn',
  'winter-1',
  'spring-1',
  'summer',
  'valentines-day',
  'easter',
  'halloween',
  'graduation',
];

/**
 * Behind-the-scenes collections that never appear publicly (menus, filters,
 * collection lists, search, their own page): partner-only collections, and
 * "Matching Sets" (it only powers Complete the Set and its discount).
 */
export function isPartnerCollection(handle: string) {
  return handle.startsWith('partner-') || handle === 'matching-sets';
}

/**
 * The white-label partner a page belongs to, for the slim partner header
 * (see ~/components/PartnerShell): their page, or a product page opened from
 * it (?via=<partner>). Null for everyone else.
 */
/** Cart attribute that marks an order as coming from a partner's customer link. */
export const REFERRAL_ATTRIBUTE = 'Partner referral';

/** customerLink: opened from the customer link, so the header leads back
 * there (never to the partner's Store link). */
export function whiteLabelPartnerFor(handle: string | null | undefined, customerLink = false) {
  const p = handle ? PARTNERS[handle] : undefined;
  if (!p?.whiteLabel) return null;
  return {
    home: customerLink && p.commission ? `/shop/${p.handle}` : `/partners/${p.handle}`,
    handle: p.handle,
    name: p.name,
    logo: p.logo,
    logoRound: p.logoRound,
    colors: p.colors,
  };
}
