import React, { memo, useMemo } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { getProductPriceRange, stripHtml } from '../lib/fourthwall';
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
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  isLoading: boolean;
  isFilteringCollection: boolean;
  isMockMode: boolean;
  apiError: string | null;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onQuickView: (product: Product) => void;
  /** The visitor struck Schedule I above: their ink is on this torn edge too. */
  struck: boolean;
}

const COLLECTION_PRIORITY = [
  'the-docket',
  'rooted-in-peace',
  'texas-session',
  't-shirts',
  'hoodies',
  'long-sleeve-crewneck-sweatshirts',
  'long-sleeve-shirts',
  'hats',
  'tote-bags',
  'posters',
  'stickers',
  'mugs',
];

const Catalog: React.FC<CatalogSectionProps> = ({
  products,
  collections,
  collectionProductsMap,
  texasProductIds,
  selectedCollection,
  onSelectCollection,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  isLoading,
  isFilteringCollection,
  isMockMode,
  apiError,
  searchInputRef,
  onQuickView,
  struck,
}) => {
  const orderedCollections = useMemo(() => {
    return [...collections].sort((a, b) => {
      const ia = COLLECTION_PRIORITY.indexOf(a.slug);
      const ib = COLLECTION_PRIORITY.indexOf(b.slug);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.name.localeCompare(b.name);
    });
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
  }, [collectionProductsMap, products, searchQuery, selectedCollection, sortBy]);

  const chip = (slug: string, label: string) => {
    const active = selectedCollection === slug;
    return (
      <button
        key={slug}
        type="button"
        onClick={() => onSelectCollection(slug)}
        aria-pressed={active}
        className={`sz-swipe h-11 shrink-0 cursor-pointer px-3 text-[15px] font-semibold whitespace-nowrap ${active ? 'is-inked' : 'text-[#4A4034] hover:text-[#17130E]'}`}
      >
        <span>{label}</span>
      </button>
    );
  };

  return (
    <section id="catalog" className="sz-sheet relative scroll-mt-12 pb-16 text-[#17130E] sm:pb-24">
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

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="no-scrollbar -mx-4 flex items-center overflow-x-auto px-1 sm:-mx-3 sm:px-0 lg:flex-wrap lg:overflow-visible">
            {chip('all', 'All')}
            {orderedCollections.map((col) => chip(col.slug, col.name))}
          </div>

          <div className="flex shrink-0 items-end gap-5">
            <div className="relative min-w-0 flex-1 lg:w-48 lg:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search pieces"
                aria-label="Search pieces"
                className="h-11 w-full border-b border-[#17130E]/60 bg-transparent pr-10 pl-6 text-base placeholder-[#5C5142] focus:border-[#17130E] focus:outline-none"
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
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="Sort products"
                className="h-11 w-32 cursor-pointer appearance-none text-ellipsis border-b sm:w-auto border-[#17130E]/60 bg-transparent pr-6 text-base focus:border-[#17130E] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2" />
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
