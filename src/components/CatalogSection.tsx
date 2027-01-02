import React, { memo, useMemo } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import {
  getProductCategory,
  getProductPriceRange,
  stripHtml,
  type ProductCategory,
} from '../lib/fourthwall';
import type { Collection, Product } from '../types/fourthwall';
import { ProductCard } from './ProductCard';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

interface CatalogSectionProps {
  products: Product[];
  collections: Collection[];
  collectionProductsMap: Record<string, string[]>;
  texasProductIds: Set<string>;
  selectedCollection: string;
  onSelectCollection: (slug: string) => void;
  selectedCategory: 'all' | ProductCategory;
  onSelectCategory: (category: 'all' | ProductCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  isLoading: boolean;
  isFilteringCollection: boolean;
  collectionError: string | null;
  isMockMode: boolean;
  apiError: string | null;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onQuickView: (product: Product) => void;
  /** The visitor struck Schedule I above: their ink is on this torn edge too. */
  struck: boolean;
}

const CURATED_COLLECTIONS = ['the-docket', 'rooted-in-peace', 'texas-session'];

const CATEGORY_OPTIONS: Array<{ value: 'all' | ProductCategory; label: string }> = [
  { value: 'all', label: 'All types' },
  { value: 'tees', label: 'Tees & Long Sleeves' },
  { value: 'fleece', label: 'Hoodies & Crewnecks' },
  { value: 'headwear', label: 'Hats & Beanies' },
  { value: 'stickers', label: 'Stickers' },
  { value: 'goods', label: 'Totes, Mugs & Prints' },
];

const Catalog: React.FC<CatalogSectionProps> = ({
  products,
  collections,
  collectionProductsMap,
  texasProductIds,
  selectedCollection,
  onSelectCollection,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  isLoading,
  isFilteringCollection,
  collectionError,
  isMockMode,
  apiError,
  searchInputRef,
  onQuickView,
  struck,
}) => {
  const curatedCollections = useMemo(() => {
    return CURATED_COLLECTIONS.map((slug) => collections.find((c) => c.slug === slug)).filter(
      (c): c is Collection => Boolean(c),
    );
  }, [collections]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCollection !== 'all') {
      const ids = collectionProductsMap[selectedCollection];
      if (ids) {
        const idSet = new Set(ids);
        list = list.filter((p) => idSet.has(p.id));
      }
    }

    if (selectedCategory !== 'all') {
      list = list.filter((p) => getProductCategory(p) === selectedCategory);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const desc = stripHtml(p.description || '').toLowerCase();
        return p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q) || desc.includes(q);
      });
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => getProductPriceRange(a).min - getProductPriceRange(b).min);
        break;
      case 'price-desc':
        list.sort((a, b) => getProductPriceRange(b).min - getProductPriceRange(a).min);
        break;
      case 'newest':
        list.sort((a, b) => {
          const da = a.createdAt ? Date.parse(a.createdAt) : 0;
          const db = b.createdAt ? Date.parse(b.createdAt) : 0;
          return db - da;
        });
        break;
      case 'featured':
      default:
        break;
    }

    return list;
  }, [collectionProductsMap, products, searchQuery, selectedCategory, selectedCollection, sortBy]);

  const chip = (slug: string, label: string) => {
    const active = selectedCollection === slug;
    return (
      <button
        key={slug}
        type="button"
        onClick={() => onSelectCollection(slug)}
        aria-pressed={active}
        className={`sz-swipe h-11 shrink-0 cursor-pointer px-2 text-[15px] font-semibold whitespace-nowrap min-[400px]:px-2.5 sm:px-3 ${active ? 'is-inked' : 'text-[#4A4034] hover:text-[#17130E]'}`}
      >
        <span>{label}</span>
      </button>
    );
  };

  return (
    <section id="catalog" className="sz-sheet relative scroll-mt-20 pb-16 text-[#17130E] sm:pb-24">
      <div aria-hidden="true" className="sz-torn" />
      <div aria-hidden="true" className={`sz-torn-ink ${struck ? 'opacity-100' : 'opacity-0'}`} />
      <div aria-hidden="true" className="sz-lamp" />

      <div className="relative mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <div className="flex items-baseline justify-between gap-4 border-b-2 border-[#17130E] pb-3">
          <h2 className="font-display text-[clamp(2.5rem,13vw,3.25rem)] leading-none whitespace-nowrap font-bold uppercase sm:text-7xl">The Docket</h2>
          <p className="shrink-0 text-[15px] text-[#4A4034]" aria-live="polite">
            {filteredProducts.length === products.length
              ? `${products.length} pieces`
              : `${filteredProducts.length} of ${products.length} pieces`}
          </p>
        </div>

        {(isMockMode || apiError) && !import.meta.env.VITE_PREVIEW && (
          <p className="mt-5 border-l-4 border-[#17130E] pl-3 text-[15px]">
            {apiError
              ? `${apiError} Displaying mock catalog data until the API responds.`
              : 'Preview Mode: add your VITE_FOURTHWALL_TOKEN in .env to load live products and enable hosted checkout.'}
          </p>
        )}

        {collectionError && (
          <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 border-2 border-[#8F1D0C] bg-[#F4F0E8]/60 px-4 py-2.5 text-[15px] text-[#5E1207]">
            <span>{collectionError}</span>
            <button
              type="button"
              onClick={() => onSelectCollection(selectedCollection)}
              className="h-11 cursor-pointer font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="no-scrollbar -mx-2 flex items-center overflow-x-auto px-1 sm:-mx-3 sm:px-0 lg:flex-wrap lg:overflow-visible">
            {chip('all', 'All')}
            {curatedCollections.map((col) => chip(col.slug, col.name))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-5">
            <div className="relative w-full sm:w-44">
              <Search className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
              <input
                ref={searchInputRef}
                id="catalog-search"
                name="q"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search pieces"
                aria-label="Search pieces"
                className={`h-11 w-full border-b border-[#17130E]/60 bg-transparent pl-6 text-base placeholder-[#5C5142] focus:border-[#17130E] ${searchQuery ? 'pr-10' : 'pr-2'}`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute top-0 right-0 flex h-11 w-11 cursor-pointer items-center justify-center"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 sm:flex sm:gap-5">
              <div className="relative min-w-0">
                <select
                  id="catalog-category"
                  name="category"
                  value={selectedCategory}
                  onChange={(e) => onSelectCategory(e.target.value as 'all' | ProductCategory)}
                  aria-label="Filter by category"
                  className="h-11 w-full cursor-pointer appearance-none text-ellipsis border-b border-[#17130E]/60 bg-transparent pr-6 text-base focus:border-[#17130E] sm:w-auto"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
              </div>
              <div className="relative min-w-0">
                <select
                  id="catalog-sort"
                  name="sort"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="h-11 w-full cursor-pointer appearance-none text-ellipsis border-b border-[#17130E]/60 bg-transparent pr-6 text-base focus:border-[#17130E] sm:w-auto"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        {isLoading || isFilteringCollection ? (
          <div className="sz-grid mt-8" role="status" aria-label="Loading pieces">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx}>
                <div className="aspect-[4/5] w-full bg-[#17130E]/[.07]" />
                <div className="mt-3 h-5 w-3/4 bg-[#17130E]/[.12]" />
                <div className="mt-2 h-4 w-1/3 bg-[#17130E]/[.12]" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-display text-3xl font-bold uppercase">No matching pieces found</p>
            <p className="mt-2 text-base text-[#4A4034]">
              Try clearing your search or switching to another collection filter.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCollection('all');
                onSelectCategory('all');
              }}
              className="mt-6 h-12 cursor-pointer bg-[#17130E] px-6 text-[15px] font-semibold text-[#F4F0E8]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="sz-grid mt-8">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                isTexasSession={texasProductIds.has(product.id)}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

/** Opening a product or the cart must not redraw every piece on the sheet. */
export const CatalogSection = memo(Catalog);
