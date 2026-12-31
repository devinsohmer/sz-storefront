/* Preview only: a snapshot of the live catalog (names, prices, sizes, colours) taken Dec 31, 2026. */
import type { Collection, Product } from '../src/types/fourthwall';
const photos = import.meta.glob<string>('./photos/*.webp', { eager: true, query: '?url', import: 'default' });
const img = (k: string) => ({ id: k, url: photos[`./photos/${k}.webp`] });
const TEE = 'XS S M L XL 2XL 3XL', TEEP = '29.99 29.99 29.99 29.99 29.99 31.99 33.99';
const HOOD = 'S M L XL 2XL 3XL', HOODP = '59.99 59.99 59.99 59.99 61.99 63.99';
const T3 = 'Black #0f0f0f,Coal #433836,Navy #141722', T4 = 'Black #0f0f0f,Coal #433836,Army #6a6344', H2 = 'Black #080808,Forest Green #335231', C2 = 'Black #242424,J. Navy #343547';
const ROWS: [string, string, string, string, string, string][] = [
  ['strike', 'Strike the Schedules Tee', 'strike-the-schedules-tee-2', 'Black #141313,Charcoal #6a6967,Navy #1a2330,Dark Heather #595959', 'S M L XL 2XL 3XL 4XL 5XL', '31.99 31.99 31.99 31.99 33.99 35.99 37.99 39.99'],
  ['140', '140 Days Hoodie', '140-days-hoodie-2', H2, HOOD, HOODP],
  ['seal-hoodie', 'Founding Seal Hoodie', 'founding-seal-hoodie-2', H2, HOOD, HOODP],
  ['asterisk', 'The Asterisk Hoodie', 'the-asterisk-hoodie-2', H2, HOOD, HOODP],
  ['seal-sticker', 'Founding Seal Sticker', 'founding-seal-sticker', 'White #ffffff', '3"_x_3" 4"_x_4"', '4.99 5.49'],
  ['rip-hat', 'Rooted in Peace Dad Hat', 'rooted-in-peace-dad-hat', 'Stone #d6bdad', 'One_size', '27.99'],
  ['rip-tee', 'Rooted in Peace Tee', 'rooted-in-peace-tee', T3, TEE, TEEP],
  ['myself', 'Representing Myself Tee', 'representing-myself-tee', T4, TEE, TEEP],
  ['wm-hat', 'Schedule Zero Wordmark Dad Hat', 'schedule-zero-wordmark-dad-hat', 'Stone #d6bdad', 'One_size', '27.99'],
  ['wm-tee', 'Schedule Zero Wordmark Tee', 'schedule-zero-wordmark-tee', T4, TEE, TEEP],
  ['poster', 'Since 1970 Poster', 'since-1970-poster', 'Printed #ffffff', '12"_x_18" 20"_x_30" 24"_x_36"', '24.99 34.99 39.99'],
  ['tote', 'Read the Bill Tote', 'read-the-bill-tote', 'Oyster #f6ebcd', 'One_size', '24.99'],
  ['hb362', 'HB 362 Beanie', 'hb-362-beanie', 'Black #000000,Navy #23222e,Dark Grey #2d2a2a,Olive #41401d', 'One_size', '26.99'],
  ['fix27', "Fix It in '27 Beanie", 'fix-it-in-27-beanie', 'Black #000000,Navy #23222e,Dark Grey #2d2a2a,Spruce #263d2d', 'One_size', '26.99'],
  ['works', 'Works For You Tee', 'works-for-you-tee', T3, TEE, TEEP],
  ['honk', 'Honk If You Called Your Rep Bumper Sticker', 'honk-if-you-called-your-rep-bumper-sticker', 'White #ffffff', '15"_x_3.75"', '7.99'],
  ['called', 'I Called My Rep Sticker', 'i-called-my-rep-sticker', 'White #ffffff', '3"_x_3" 4"_x_4"', '4.99 5.49'],
  ['98', '98% Tee', '98-tee', T3, TEE, TEEP],
  ['objection', 'Objection Dad Hat', 'objection-dad-hat', 'Black #000000,Navy #000080,Dark Grey #39353a,Spruce #1a6633', 'One_size', '27.99'],
  ['50', '50%+1 Long Sleeve', '50-1-long-sleeve', 'Black #232323,Navy #1b2028,Army #4b4a36', HOOD, '37.99 37.99 37.99 37.99 39.99 41.99'],
  ['lowest', 'Lowest Priority Sticker (Houston Prop A)', 'lowest-priority-sticker-houston-prop-a', 'White #ffffff', '15"_x_3.75"', '7.99'],
  ['maps', 'Voters Pick the Maps Crewneck', 'voters-pick-the-maps-crewneck', C2, 'S M L XL 2XL', '34.99 34.99 34.99 34.99 36.99'],
  ['slate', 'Clean Slate Heavyweight Crewneck Sweatshirt', 'clean-slate-heavyweight-crewneck-sweatshirt', C2, 'S M L XL 2XL', '34.99 34.99 34.99 34.99 36.99'],
  ['mug', 'Order of Business Mug', 'zero-schedule-mug', 'Black #050505,Dark Blue #1b1b51,Dark Green #226653,Red #e32a2d,Orange #f85625,Blue #1e9fcd,Pink #f6a1b1,Green #b2d264,Golden Yellow #feba45,Yellow #ffdc3a', '11oz 15oz', '14.99 17.99'],
];
export const MOCK_PRODUCTS: Product[] = ROWS.map(([k, name, slug, colors, sizes, prices], n) => {
  const images = photos[`./photos/${k}-front.webp`] ? [img(`${k}-front`), img(k)] : [img(k)];
  const p = prices.split(' ').map(Number);
  return {
    id: slug, name, slug, description: '<p>Preview. The live product description shows here.</p>', state: { type: 'AVAILABLE' }, access: { type: 'PUBLIC' }, images,
    createdAt: new Date(Date.UTC(2026, 11, 28 - n)).toISOString(),
    variants: colors.split(',').flatMap((c) => {
      const color = { name: c.slice(0, c.lastIndexOf(' ')), swatch: c.slice(c.lastIndexOf('#')) };
      return sizes.split(' ').map((s, i) => { const size = { name: s.replaceAll('_', ' ') }; return { id: `${slug}/${color.name}/${size.name}`, name: `${name} - ${color.name}, ${size.name}`, sku: '', unitPrice: { value: p[i], currency: 'USD' }, compareAtPrice: null, attributes: { description: `${color.name}, ${size.name}`, color, size }, stock: { type: 'UNLIMITED' as const }, images }; });
    }),
  };
});
const COLS: [string, string, string][] = [['Rooted in Peace', 'rooted-in-peace', '6 2 5 4'], ['Texas Session', 'texas-session', '1 14 13 12 15 16 17 20 21'], ['The Docket', 'the-docket', '7 3 9 11 10 1 14 13 12 15 16 0 17 18 19 21 20'], ['Totes', 'tote-bags', '11'], ['Crewnecks', 'long-sleeve-crewneck-sweatshirts', '21 22'], ['Mugs', 'mugs', '23'], ['Stickers', 'stickers', '20 15 16 4'], ['Prints', 'posters', '10'], ['Long Sleeves', 'long-sleeve-shirts', '19'], ['Dad Hats', 'hats', '5 8 18'], ['Hoodies', 'hoodies', '3 2 1'], ['T-Shirts', 't-shirts', '0 6 7 9 14 17']];
export const MOCK_COLLECTIONS: Collection[] = COLS.map(([name, slug]) => ({ id: slug, name, slug }));
export const MOCK_COLLECTION_MAP: Record<string, string[]> = Object.fromEntries(COLS.map(([, slug, ix]) => [slug, ix.split(' ').map((i) => MOCK_PRODUCTS[+i].id)]));
