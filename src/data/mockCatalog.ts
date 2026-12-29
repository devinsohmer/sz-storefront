import type { Collection, Product } from '../types/fourthwall';

const placeholderSvg = (label: string, accent = '#FF5A1F', bg = '#141418') => {
  const safeLabel = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
    <rect width="800" height="1000" fill="${bg}"/>
    <rect x="36" y="36" width="728" height="928" fill="none" stroke="${accent}" stroke-width="3" stroke-opacity="0.45"/>
    <text x="64" y="108" font-family="monospace" font-size="22" fill="${accent}" letter-spacing="4">SCHEDULE ZERO // MOCK PREVIEW</text>
    <text x="400" y="485" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="46" fill="#F4F0E8">${safeLabel}</text>
    <text x="400" y="540" text-anchor="middle" font-family="monospace" font-size="20" fill="#A8A298">Add VITE_FOURTHWALL_TOKEN for live photos</text>
    <line x1="220" y1="600" x2="580" y2="600" stroke="${accent}" stroke-width="4"/>
    <text x="400" y="910" text-anchor="middle" font-family="monospace" font-size="18" fill="#A8A298" letter-spacing="3">WEAR THE ARGUMENT.</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const MOCK_COLLECTIONS: Collection[] = [
  { id: 'col_docket', name: 'The Docket', slug: 'the-docket' },
  { id: 'col_rooted', name: 'Rooted in Peace', slug: 'rooted-in-peace' },
  { id: 'col_texas', name: 'Texas Session', slug: 'texas-session' },
  { id: 'col_tees', name: 'T-Shirts', slug: 't-shirts' },
  { id: 'col_hoodies', name: 'Hoodies', slug: 'hoodies' },
  { id: 'col_crews', name: 'Crewnecks', slug: 'long-sleeve-crewneck-sweatshirts' },
  { id: 'col_hats', name: 'Dad Hats', slug: 'hats' },
  { id: 'col_totes', name: 'Totes', slug: 'tote-bags' },
  { id: 'col_posters', name: 'Prints', slug: 'posters' },
  { id: 'col_stickers', name: 'Stickers', slug: 'stickers' },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'mock-strike-tee',
    name: 'Strike the Schedules Tee',
    slug: 'strike-the-schedules-tee-2',
    description:
      '<p>Schedules I through V struck out on the back, ZERO boxed below. Heavyweight cotton graphic tee printed on Gildan 5000 (5.3 oz, classic fit). Part of the Schedule Zero Docket series.</p>',
    state: { type: 'AVAILABLE' },
    access: { type: 'PUBLIC' },
    images: [
      { id: 'img-1a', url: placeholderSvg('STRIKE THE SCHEDULES', '#FF5A1F', '#111114') },
      { id: 'img-1b', url: placeholderSvg('BACK PRINT DETAIL', '#FF5A1F', '#1A1A20') },
    ],
    variants: [
      {
        id: 'mock-strike-blk-s',
        name: 'Strike the Schedules Tee - Black, S',
        sku: 'SZ-STR-BLK-S',
        unitPrice: { value: 31.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Black, S',
          color: { name: 'Black', swatch: '#141313' },
          size: { name: 'S' },
        },
        stock: { type: 'UNLIMITED' },
      },
      {
        id: 'mock-strike-blk-m',
        name: 'Strike the Schedules Tee - Black, M',
        sku: 'SZ-STR-BLK-M',
        unitPrice: { value: 31.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Black, M',
          color: { name: 'Black', swatch: '#141313' },
          size: { name: 'M' },
        },
        stock: { type: 'UNLIMITED' },
      },
      {
        id: 'mock-strike-blk-l',
        name: 'Strike the Schedules Tee - Black, L',
        sku: 'SZ-STR-BLK-L',
        unitPrice: { value: 31.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Black, L',
          color: { name: 'Black', swatch: '#141313' },
          size: { name: 'L' },
        },
        stock: { type: 'UNLIMITED' },
      },
      {
        id: 'mock-strike-blk-xl',
        name: 'Strike the Schedules Tee - Black, XL',
        sku: 'SZ-STR-BLK-XL',
        unitPrice: { value: 33.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Black, XL',
          color: { name: 'Black', swatch: '#141313' },
          size: { name: 'XL' },
        },
        stock: { type: 'UNLIMITED' },
      },
    ],
    additionalInformation: [
      {
        type: 'MORE_DETAILS',
        title: 'More details',
        bodyHtml: '<ul><li>100% heavyweight cotton (5.3 oz)</li><li>Classic unisex fit</li><li>Front badge + back editorial print</li></ul>',
      },
    ],
  },
  {
    id: 'mock-140-hoodie',
    name: '140 Days Hoodie',
    slug: '140-days-hoodie-2',
    description:
      '<p>The Texas Legislature meets for 140 days every two years. Heavyweight fleece pullover from the Texas Session collection.</p>',
    state: { type: 'AVAILABLE' },
    access: { type: 'PUBLIC' },
    images: [
      { id: 'img-2a', url: placeholderSvg('140 DAYS HOODIE', '#FF5A1F', '#141417') },
      { id: 'img-2b', url: placeholderSvg('TEXAS SESSION', '#F4F0E8', '#1C1C22') },
    ],
    variants: [
      {
        id: 'mock-140-blk-m',
        name: '140 Days Hoodie - Black, M',
        sku: 'SZ-140-BLK-M',
        unitPrice: { value: 59.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Black, M',
          color: { name: 'Black', swatch: '#141313' },
          size: { name: 'M' },
        },
        stock: { type: 'UNLIMITED' },
      },
      {
        id: 'mock-140-blk-l',
        name: '140 Days Hoodie - Black, L',
        sku: 'SZ-140-BLK-L',
        unitPrice: { value: 59.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Black, L',
          color: { name: 'Black', swatch: '#141313' },
          size: { name: 'L' },
        },
        stock: { type: 'UNLIMITED' },
      },
      {
        id: 'mock-140-for-l',
        name: '140 Days Hoodie - Forest Green, L',
        sku: 'SZ-140-FOR-L',
        unitPrice: { value: 61.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Forest Green, L',
          color: { name: 'Forest Green', swatch: '#1E3A2F' },
          size: { name: 'L' },
        },
        stock: { type: 'LIMITED', inStock: 6 },
      },
    ],
  },
  {
    id: 'mock-clean-slate',
    name: 'Clean Slate Crewneck',
    slug: 'clean-slate-heavyweight-crewneck-sweatshirt',
    description:
      '<p>Minimalist checkbox graphic crewneck printed on heavyweight fleece. Clean bone ink built to last through every session.</p>',
    state: { type: 'AVAILABLE' },
    access: { type: 'PUBLIC' },
    images: [
      { id: 'img-3a', url: placeholderSvg('CLEAN SLATE CREW', '#F4F0E8', '#141820') },
      { id: 'img-3b', url: placeholderSvg('CHECKBOX DETAIL', '#FF5A1F', '#141418') },
    ],
    variants: [
      {
        id: 'mock-cs-nvy-m',
        name: 'Clean Slate Crewneck - J. Navy, M',
        sku: 'SZ-CS-NVY-M',
        unitPrice: { value: 34.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'J. Navy, M',
          color: { name: 'J. Navy', swatch: '#1C2538' },
          size: { name: 'M' },
        },
        stock: { type: 'UNLIMITED' },
      },
      {
        id: 'mock-cs-blk-l',
        name: 'Clean Slate Crewneck - Black, L',
        sku: 'SZ-CS-BLK-L',
        unitPrice: { value: 34.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Black, L',
          color: { name: 'Black', swatch: '#141313' },
          size: { name: 'L' },
        },
        stock: { type: 'UNLIMITED' },
      },
    ],
  },
  {
    id: 'mock-wordmark-hat',
    name: 'Wordmark Dad Hat',
    slug: 'wordmark-dad-hat',
    description: '<p>Low-profile unstructured cotton twill cap with embroidered Schedule Zero wordmark.</p>',
    state: { type: 'AVAILABLE' },
    access: { type: 'PUBLIC' },
    images: [{ id: 'img-4a', url: placeholderSvg('WORDMARK DAD HAT', '#FF5A1F', '#18181B') }],
    variants: [
      {
        id: 'mock-hat-blk',
        name: 'Wordmark Dad Hat - Black',
        sku: 'SZ-HAT-BLK',
        unitPrice: { value: 27.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Black',
          color: { name: 'Black', swatch: '#141313' },
        },
        stock: { type: 'UNLIMITED' },
      },
    ],
  },
  {
    id: 'mock-read-tote',
    name: 'Read the Bill Tote',
    slug: 'read-the-bill-tote',
    description: '<p>Heavy canvas carryall for binders, hearings, and weekend markets.</p>',
    state: { type: 'AVAILABLE' },
    access: { type: 'PUBLIC' },
    images: [{ id: 'img-5a', url: placeholderSvg('READ THE BILL TOTE', '#F4F0E8', '#151517') }],
    variants: [
      {
        id: 'mock-tote-nat',
        name: 'Read the Bill Tote - Natural',
        sku: 'SZ-TOTE-NAT',
        unitPrice: { value: 24.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Natural',
          color: { name: 'Natural', swatch: '#EAE2D0' },
        },
        stock: { type: 'UNLIMITED' },
      },
    ],
  },
  {
    id: 'mock-lowest-sticker',
    name: 'Lowest Priority Sticker',
    slug: 'lowest-priority-sticker',
    description: '<p>Weatherproof die-cut vinyl bumper sticker inspired by local civic ballot initiatives.</p>',
    state: { type: 'AVAILABLE' },
    access: { type: 'PUBLIC' },
    images: [{ id: 'img-6a', url: placeholderSvg('LOWEST PRIORITY', '#FF5A1F', '#121215') }],
    variants: [
      {
        id: 'mock-stk-std',
        name: 'Lowest Priority Sticker - Standard',
        sku: 'SZ-STK-LP',
        unitPrice: { value: 7.99, currency: 'USD' },
        compareAtPrice: null,
        attributes: {
          description: 'Standard',
        },
        stock: { type: 'UNLIMITED' },
      },
    ],
  },
];

export const MOCK_COLLECTION_MAP: Record<string, string[]> = {
  'the-docket': ['mock-strike-tee', 'mock-clean-slate', 'mock-wordmark-hat'],
  'rooted-in-peace': ['mock-clean-slate', 'mock-read-tote'],
  'texas-session': ['mock-140-hoodie', 'mock-lowest-sticker'],
  't-shirts': ['mock-strike-tee'],
  hoodies: ['mock-140-hoodie'],
  'long-sleeve-crewneck-sweatshirts': ['mock-clean-slate'],
  hats: ['mock-wordmark-hat'],
  'tote-bags': ['mock-read-tote'],
  stickers: ['mock-lowest-sticker'],
};
