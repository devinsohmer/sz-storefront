import type {
  Cart,
  Collection,
  PaginatedResponse,
  Product,
  ProductImage,
  ProductVariant,
} from '../types/fourthwall';

const API_BASE = 'https://storefront-api.fourthwall.com/v1';

const RAW_TOKEN = (import.meta.env.VITE_FOURTHWALL_TOKEN ?? '').trim();
const CHECKOUT_DOMAIN = (
  import.meta.env.VITE_FOURTHWALL_CHECKOUT_DOMAIN ?? 'checkout.schedulezero.store'
)
  .trim()
  .replace(/^https?:\/\//, '')
  .replace(/\/+$/, '');

export const isTokenConfigured = (): boolean => {
  return Boolean(RAW_TOKEN) && RAW_TOKEN !== 'ptkn_YOUR_TOKEN_HERE' && RAW_TOKEN.startsWith('ptkn_');
};

export const getCheckoutDomain = (): string => CHECKOUT_DOMAIN;

const withToken = (path: string, params: Record<string, string | number> = {}): string => {
  const url = new URL(`${API_BASE}${path}`);
  url.searchParams.set('storefront_token', RAW_TOKEN);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  return url.toString();
};

export class FourthwallApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'FourthwallApiError';
    this.status = status;
  }
}

const apiFetch = async <T>(
  path: string,
  options: RequestInit = {},
  params: Record<string, string | number> = {},
): Promise<T> => {
  const response = await fetch(withToken(path, params), {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new FourthwallApiError(
      response.status,
      `Fourthwall API ${response.status}: ${errText || response.statusText}`,
    );
  }

  return (await response.json()) as T;
};

export const fetchCollections = async (): Promise<Collection[]> => {
  const data = await apiFetch<PaginatedResponse<Collection>>('/collections', {}, { size: 50 });
  return (data.results ?? []).filter((col) => col.slug !== 'all');
};

export const fetchCollectionProducts = async (collectionSlug: string): Promise<Product[]> => {
  const products: Product[] = [];
  let page = 0;
  let hasNext = true;

  while (hasNext && page < 10) {
    const data = await apiFetch<PaginatedResponse<Product>>(
      `/collections/${encodeURIComponent(collectionSlug)}/products`,
      {},
      { size: 50, page },
    );

    const batch = (data.results ?? []).filter(
      (p) => p.state?.type === 'AVAILABLE' && p.access?.type === 'PUBLIC',
    );
    products.push(...batch);

    hasNext = Boolean(data.paging?.hasNextPage);
    page += 1;
  }

  return products;
};

export const fetchAllProducts = async (): Promise<Product[]> => {
  return fetchCollectionProducts('all');
};

export const createCart = async (variantId: string, quantity = 1): Promise<Cart> => {
  return apiFetch<Cart>('/carts', {
    method: 'POST',
    body: JSON.stringify({ items: [{ variantId, quantity }] }),
  });
};

export const getCart = async (cartId: string): Promise<Cart> => {
  return apiFetch<Cart>(`/carts/${encodeURIComponent(cartId)}`, {
    method: 'GET',
  });
};

export const addCartItems = async (
  cartId: string,
  variantId: string,
  quantity = 1,
): Promise<Cart> => {
  return apiFetch<Cart>(`/carts/${encodeURIComponent(cartId)}/add`, {
    method: 'POST',
    body: JSON.stringify({ items: [{ variantId, quantity }] }),
  });
};

export const changeCartItem = async (
  cartId: string,
  variantId: string,
  quantity: number,
): Promise<Cart> => {
  return apiFetch<Cart>(`/carts/${encodeURIComponent(cartId)}/change`, {
    method: 'POST',
    body: JSON.stringify({ items: [{ variantId, quantity }] }),
  });
};

export const removeCartItem = async (cartId: string, variantId: string): Promise<Cart> => {
  return apiFetch<Cart>(`/carts/${encodeURIComponent(cartId)}/remove`, {
    method: 'POST',
    body: JSON.stringify({ items: [{ variantId }] }),
  });
};

export const buildCheckoutUrl = (cartId: string, currency = 'USD'): string => {
  return `https://${CHECKOUT_DOMAIN}/checkout/?cartCurrency=${encodeURIComponent(currency)}&cartId=${encodeURIComponent(cartId)}`;
};

export const getImageUrl = (image?: ProductImage | null): string => {
  return image?.transformedUrl || image?.url || '';
};

export const formatMoney = (value: number, currency = 'USD'): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `$${value.toFixed(2)}`;
  }
};

const NAMED_ENTITIES: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  quot: '"',
  apos: "'",
  lt: '<',
  gt: '>',
  rsquo: "'",
  lsquo: "'",
  ldquo: '"',
  rdquo: '"',
  ndash: '-',
  mdash: ', ',
  hellip: '...',
  copy: '\u00a9',
};

export const stripHtml = (html: string): string => {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
      const lower = entity.toLowerCase();
      if (lower.startsWith('#x')) {
        const code = parseInt(lower.slice(2), 16);
        return Number.isInteger(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
      }
      if (lower.startsWith('#')) {
        const code = parseInt(lower.slice(1), 10);
        return Number.isInteger(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
      }
      return NAMED_ENTITIES[lower] ?? match;
    })
    .replace(/\u2014/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
};

export const getShippingEstimate = (
  product: Pick<Product, 'slug' | 'name'>,
): { rate: string; delivery: string; returnsNote: string } => {
  const label = `${product.slug} ${product.name}`.toLowerCase();
  const delivery = '5 to 12 business days';
  if (label.includes('hoodie') || label.includes('crewneck')) {
    return { rate: '$8.29', delivery, returnsNote: 'Made to order, so no general or size returns.' };
  }
  if (label.includes('mug')) {
    return { rate: '$6.69', delivery, returnsNote: 'Made to order, so no general returns.' };
  }
  if (label.includes('poster') || label.includes('print')) {
    return { rate: '$4.99', delivery, returnsNote: 'Made to order, so no general returns.' };
  }
  if (label.includes('tote')) {
    return { rate: '$4.69', delivery, returnsNote: 'Made to order, so no general returns.' };
  }
  if (label.includes('hat') || label.includes('beanie')) {
    return { rate: '$4.69', delivery, returnsNote: 'Made to order, so no general or size returns.' };
  }
  if (label.includes('sticker')) {
    return { rate: '$4.49', delivery, returnsNote: 'Made to order, so no general returns.' };
  }
  return { rate: '$4.29', delivery, returnsNote: 'Made to order, so no general or size returns.' };
};

export type ProductCategory = 'tees' | 'fleece' | 'headwear' | 'stickers' | 'goods';

export const getProductCategory = (product: Pick<Product, 'slug' | 'name'>): ProductCategory => {
  const label = `${product.slug} ${product.name}`.toLowerCase();
  if (label.includes('hoodie') || label.includes('crewneck')) return 'fleece';
  if (label.includes('hat') || label.includes('beanie')) return 'headwear';
  if (label.includes('sticker')) return 'stickers';
  if (label.includes('tote') || label.includes('mug') || label.includes('poster') || label.includes('print')) {
    return 'goods';
  }
  return 'tees';
};

/** The same words as stripHtml, one entry per paragraph or bullet. */
export const htmlLines = (html: string): { text: string; bullet: boolean }[] =>
  html
    .split(/(?=<li[\s>])|<\/li>|<\/p>|<br\s*\/?>/i)
    .map((part) => ({ text: stripHtml(part), bullet: /<li[\s>]/i.test(part) }))
    .filter((line) => line.text);

export const getProductPriceRange = (
  product: Product,
): { min: number; max: number; currency: string } => {
  const prices = product.variants
    .map((v) => v.unitPrice)
    .filter((p): p is { value: number; currency: string } => Boolean(p && typeof p.value === 'number'));

  if (prices.length === 0) {
    return { min: 0, max: 0, currency: 'USD' };
  }

  const values = prices.map((p) => p.value);
  return {
    min: Math.min(...values),
    max: Math.max(...values),
    currency: prices[0].currency || 'USD',
  };
};

export const isVariantInStock = (variant?: ProductVariant | null): boolean => {
  if (!variant) return false;
  if (variant.stock?.type === 'UNLIMITED') return true;
  if (variant.stock?.type === 'LIMITED') {
    return (variant.stock.inStock ?? 0) > 0;
  }
  return true;
};

export const isImpactEligible = (unitPrice: number): boolean => unitPrice >= 20;

export const getUniqueColors = (
  product: Product,
): Array<{ name: string; swatch?: string; image?: ProductImage }> => {
  const seen = new Map<string, { name: string; swatch?: string; image?: ProductImage }>();
  for (const variant of product.variants) {
    const color = variant.attributes?.color;
    if (!color?.name) continue;
    if (!seen.has(color.name)) {
      seen.set(color.name, {
        name: color.name,
        swatch: color.swatch,
        image: variant.images?.[0],
      });
    }
  }
  return Array.from(seen.values());
};

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', 'One Size'];

export const getUniqueSizes = (product: Product, colorName?: string | null): string[] => {
  const sizes = new Set<string>();
  for (const variant of product.variants) {
    if (colorName && variant.attributes?.color?.name !== colorName) continue;
    const size = variant.attributes?.size?.name;
    if (size) sizes.add(size);
  }
  return Array.from(sizes).sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });
};
