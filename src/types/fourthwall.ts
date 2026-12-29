export interface Money {
  value: number;
  currency: string;
}

export interface ProductImage {
  id: string;
  url: string;
  width?: number;
  height?: number;
  transformedUrl?: string;
}

export interface VariantColor {
  name: string;
  swatch?: string;
}

export interface VariantSize {
  name: string;
}

export interface VariantAttributes {
  description?: string;
  color?: VariantColor;
  size?: VariantSize;
}

export interface VariantStock {
  type: 'UNLIMITED' | 'LIMITED';
  inStock?: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  unitPrice: Money;
  compareAtPrice: Money | null;
  attributes: VariantAttributes;
  stock: VariantStock;
  images?: ProductImage[];
}

export interface AdditionalInfoSection {
  type: string;
  title: string;
  bodyHtml: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  state: { type: string };
  access: { type: string };
  images: ProductImage[];
  variants: ProductVariant[];
  additionalInformation?: AdditionalInfoSection[];
  sizeGuide?: unknown | null;
  createdAt?: string;
  updatedAt?: string;
  type?: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface Paging {
  pageNumber: number;
  pageSize: number;
  elementsSize: number;
  elementsTotal: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface PaginatedResponse<T> {
  results: T[];
  paging?: Paging;
}

export interface CartItemVariant {
  id: string;
  name: string;
  sku?: string;
  unitPrice: Money;
  attributes?: VariantAttributes;
  images?: ProductImage[];
  product?: {
    id?: string;
    name?: string;
    slug?: string;
    images?: ProductImage[];
  };
}

export interface CartItem {
  quantity: number;
  variant: CartItemVariant;
}

export interface Cart {
  id: string;
  items: CartItem[];
}

export interface VariantMeta {
  productId: string;
  productName: string;
  productSlug: string;
  imageUrl?: string;
  colorName?: string;
  sizeName?: string;
  isTexasSession?: boolean;
}
