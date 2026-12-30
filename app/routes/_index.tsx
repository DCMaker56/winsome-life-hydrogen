/**
 * Winsome Life — Home page.
 *
 * Fetches products from the Storefront GraphQL API in the loader, maps
 * them to our `AppProduct` shape, and renders the brand sections wrapped
 * in a CatalogProvider so the legacy brand components keep working.
 *
 * In dev with no credentials, Hydrogen falls back to mock.shop's products.
 * Once `.env` has PUBLIC_STOREFRONT_API_TOKEN + PUBLIC_STORE_DOMAIN, this
 * automatically reads from your real catalog.
 */
import {BlackFridayHero, HolidaySaleBanner} from '~/components/HolidaySale';
import {blackFridayActive} from '~/lib/holiday-sale';
import type {Route} from './+types/_index';
import {useLoaderData} from 'react-router';
import {
  graphqlToAppProduct,
  COLLECTIONS,
  type GraphqlProduct,
} from '~/lib/shopify-transform';
import {CatalogProvider} from '~/hooks/useProducts';
import HeroSection from '~/components/HeroSection';
import GiftGuideTeaser from '~/components/GiftGuideTeaser';
import {loadRecipients} from '~/lib/gift-guide';
import PetsSection, {type PetProduct} from '~/components/PetsSection';
import ValentinesSection, {type ValentineProduct} from '~/components/ValentinesSection';
import Marquee from '~/components/Marquee';
import ShopByProductType from '~/components/ShopByProductType';
import MatchingSetsShowcase, {
  FEATURED_SETS,
  VETERANS_DAY_SETS,
  type FeaturedSet,
} from '~/components/MatchingSetsShowcase';
import {loadMatchingSets} from '~/lib/matching-sets';
import BrandStory from '~/components/BrandStory';
import ValueProps from '~/components/ValueProps';
import SocialProof from '~/components/SocialProof';
import {absoluteUrl, SITE_URL} from '~/lib/seo';

export const meta: Route.MetaFunction = () => {
  const title = 'The Winsome Life | Luxury Personalized Stationery';
  const description =
    'Luxury personalized stationery designed to be treasured. Watercolor notecards, monogram gifts, custom notepads, and bespoke gift sets — crafted with care.';
  const ogImage =
    'https://caatee-kr.myshopify.com/cdn/shop/files/Winsome_Banner_01_13972622-0426-4773-b922-928098ab2bda.png?width=1200';
  return [
    {title},
    {name: 'description', content: description},
    {tagName: 'link', rel: 'canonical', href: absoluteUrl('/')},
    {property: 'og:type', content: 'website'},
    {property: 'og:site_name', content: 'The Winsome Life'},
    {property: 'og:title', content: title},
    {property: 'og:description', content: description},
    {property: 'og:url', content: SITE_URL},
    {property: 'og:image', content: ogImage},
    {name: 'twitter:card', content: 'summary_large_image'},
    {name: 'twitter:title', content: title},
    {name: 'twitter:description', content: description},
    {name: 'twitter:image', content: ogImage},
  ];
};

// "Shop by Product Type" square tiles — label + collection handle (icon added
// client-side in the component). Order changes with the season (below).
const PRODUCT_TYPES = [
  {label: 'Holiday Photo Cards', handle: 'holiday-photo-cards'},
  {label: 'Notecards', handle: 'notecards'},
  {label: 'Notepads', handle: 'notepads'},
  {label: 'Gift Tags & Stickers', handle: 'gift-tags-stickers'},
  {label: 'Place Cards', handle: 'place-cards'},
  {label: 'Wine Tags', handle: 'wine-tags-1'},
  {label: 'Coasters', handle: 'coasters'},
  {label: 'Artwork', handle: 'artwork'},
];

/** Holiday season (Oct–Dec) leads with what people buy for the holidays. */
const SEASON_ORDER: Record<'holiday' | 'rest', string[]> = {
  holiday: ['holiday-photo-cards', 'gift-tags-stickers', 'notecards', 'notepads', 'place-cards', 'wine-tags-1', 'coasters', 'artwork'],
  rest: ['notecards', 'notepads', 'place-cards', 'gift-tags-stickers', 'wine-tags-1', 'coasters', 'artwork', 'holiday-photo-cards'],
};

/** Through Veterans Day 2026 the sets showcase is the "Notes Worth
 * Saluting" military edition; after, "Complete the Set". */

const PRODUCT_TYPE_QUERY = `
  query ProductTypeCollections($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    ${PRODUCT_TYPES.map(
      (it, i) =>
        `t${i}: collection(handle: "${it.handle}") { handle image { url } products(first: 1, sortKey: BEST_SELLING) { nodes { featuredImage { url } } } }`,
    ).join('\n')}
  }
`;

type CollImg = {
  image?: {url: string} | null;
  products?: {nodes: Array<{featuredImage?: {url: string} | null}>};
} | null;

export async function loader({context}: Route.LoaderArgs) {
  const [
    {products},
    {collection: pets},
    {collection: valentines},
    recipients,
    productTypeData,
    matchingSets,
  ] = await Promise.all([
    context.storefront.query(HOME_PRODUCTS_QUERY, {
      cache: context.storefront.CacheShort(),
    }),
    // "For the Love of Dogs & Cats" section — the Dogs & Cats collection.
    context.storefront.query(HOME_COLLECTION_QUERY, {
      variables: {handle: 'dogs', first: 40},
      cache: context.storefront.CacheShort(),
    }),
    // Valentine's Day section (shows Dec 26 – Feb 14).
    context.storefront.query(HOME_COLLECTION_QUERY, {
      variables: {handle: 'valentines-day', first: 20},
      cache: context.storefront.CacheShort(),
    }),
    // Gift Guide teaser circles (replaced "Shop by Interest").
    loadRecipients(context.storefront as never),
    // "Shop by Product Type" square-tile images.
    context.storefront.query<Record<string, CollImg>>(PRODUCT_TYPE_QUERY, {
      cache: context.storefront.CacheShort(),
    }),
    // "Complete the Set" showcase.
    loadMatchingSets(context.storefront as never),
  ]);

  const toFeatured = (design: string): FeaturedSet[] => {
    const pieces = matchingSets[design] ?? [];
    const notepad = pieces.find((p) => /notepad/i.test(p.title));
    const notecards = pieces.find(
      (p) => !/notepad|folded|photo card|christmas card|tag|coaster|place card|wine/i.test(p.title),
    );
    return notepad && notecards ? [{design, pieces: [notepad, notecards]}] : [];
  };
  // Two showcases (Sydney, Nov 2026): the military sets, then featured
  // non-military sets with "See more matching sets".
  const militarySets = VETERANS_DAY_SETS.flatMap(toFeatured);
  const featuredSets = FEATURED_SETS.flatMap(toFeatured);

  type HomeNode = NonNullable<typeof pets>['products']['nodes'][number];
  const toCard = (p: HomeNode) => {
    const prices = (p.variants?.nodes ?? [])
      .map((v) => Number(v.price?.amount))
      .filter((n) => n > 0);
    return {
      handle: p.handle,
      title: p.title,
      image: p.featuredImage?.url ?? p.images?.nodes?.[0]?.url ?? null,
      price: prices.length ? Math.min(...prices) : null,
    };
  };
  const valentineProducts: ValentineProduct[] = (valentines?.products?.nodes ?? []).map(toCard);
  const petProducts: PetProduct[] = (pets?.products?.nodes ?? []).map((p) => {
    const prices = (p.variants?.nodes ?? [])
      .map((v) => Number(v.price?.amount))
      .filter((n) => n > 0);
    return {
      handle: p.handle,
      title: p.title,
      image: p.featuredImage?.url ?? p.images?.nodes?.[0]?.url ?? null,
      price: prices.length ? Math.min(...prices) : null,
    };
  });

  const month = new Date().getUTCMonth(); // 0 = Jan
  const order = SEASON_ORDER[month >= 9 ? 'holiday' : 'rest'];
  const productTypes = PRODUCT_TYPES.map((it, i) => {
    const c = productTypeData?.[`t${i}`];
    return {
      label: it.label,
      handle: it.handle,
      image:
        c?.image?.url ?? c?.products?.nodes?.[0]?.featuredImage?.url ?? null,
    };
  }).sort((a, b) => order.indexOf(a.handle) - order.indexOf(b.handle));

  return {
    products: (products?.nodes ?? []).map((p: GraphqlProduct) =>
      graphqlToAppProduct(p),
    ),
    recipients,
    productTypes,
    petProducts,
    valentineProducts,
    militarySets,
    featuredSets,
  };
}

export default function HomePage() {
  const {products, recipients, productTypes, petProducts, valentineProducts, militarySets, featuredSets} =
    useLoaderData<typeof loader>();
  return (
    <CatalogProvider products={products} collections={COLLECTIONS}>
      <main className="min-h-screen bg-[#FAF8F5]">
        {/* Order per Sydney (Dec 2026): Hero → reviews → Gift Guide →
            Founder's Welcome → value bar → Shop by Product Type → Dogs & Cats
            → Notes Worth Saluting, then Complete the Set. The Holiday Card
            Shop / Holiday Table squares came out after Christmas. */}
        {/* Black Friday (through Mon Nov 30): the first slide of the
            rotating hero; it drops out on its own afterwards. */}
        <HeroSection promo={blackFridayActive() ? <BlackFridayHero fill /> : undefined} />
        {/* Holiday Sale banner + countdown; hides itself after Nov 30. */}
        <HolidaySaleBanner />
        <Marquee />
        {/* Valentine's Day, Dec 26 – Feb 14 (Sydney, Dec 2026). */}
        <ValentinesSection products={valentineProducts} />
        <SocialProof />
        <GiftGuideTeaser recipients={recipients} />
        <BrandStory />
        <ValueProps />
        <ShopByProductType productTypes={productTypes} />
        <PetsSection products={petProducts} />
        <MatchingSetsShowcase sets={militarySets} veteransDay />
        <MatchingSetsShowcase sets={featuredSets} seeAll />
      </main>
    </CatalogProvider>
  );
}

const HOME_PRODUCTS_QUERY = `#graphql
  query HomeProducts($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 24, sortKey: BEST_SELLING, query: "tag_not:add-on") {
      nodes {
        id
        handle
        title
        descriptionHtml
        vendor
        productType
        tags
        featuredImage {
          url
          altText
          width
          height
        }
        images(first: 5) {
          nodes {
            url
            altText
          }
        }
        variants(first: 5) {
          nodes {
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
            }
            availableForSale
          }
        }
      }
    }
  }
` as const;

const HOME_COLLECTION_QUERY = `#graphql
  query HomeCollection($handle: String!, $first: Int = 12, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      products(first: $first, sortKey: BEST_SELLING) {
        nodes {
          id
          handle
          title
          descriptionHtml
          vendor
          productType
          tags
          featuredImage { url altText width height }
          images(first: 2) { nodes { url altText } }
          variants(first: 3) {
            nodes {
              price { amount currencyCode }
              compareAtPrice { amount }
              availableForSale
            }
          }
        }
      }
    }
  }
` as const;
