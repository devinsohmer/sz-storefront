import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Search, SlidersHorizontal, X } from 'lucide-react';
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

export const CatalogSection: React.FC<CatalogSectionProps> = ({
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

  return (
    <section id="catalog" className="scroll-mt-24 border-b border-[#26262C] bg-[#0A0A0B] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#26262C] pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-[#FF5A1F] uppercase">
              Live Catalog // Fourthwall Storefront API
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold tracking-[0.02em] text-[#F4F0E8] uppercase sm:text-5xl">
              The Docket
            </h2>
          </div>
          <p className="font-mono text-xs tracking-[0.12em] text-[#A8A298] uppercase">
            Showing {filteredProducts.length} of {products.length} published pieces
          </p>
        </div>

        {/* Fallback Warning Banner */}
        {(isMockMode || apiError) && (
          <div className="mt-6 flex items-start gap-3 border border-[#FF5A1F]/40 bg-[#FF5A1F]/10 p-4 font-mono text-xs text-[#F4F0E8]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5A1F]" />
            <div>
              <span className="font-semibold text-[#FF5A1F] uppercase">Preview Mode:</span>{' '}
              {apiError
                ? `${apiError} Displaying mock catalog data until the API responds.`
                : 'Add your VITE_FOURTHWALL_TOKEN in .env to load live products and enable hosted checkout.'}
            </div>
          </div>
        )}

        {/* Filters + Search + Sort Bar */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Collection Filter Pills */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => onSelectCollection('all')}
              className={`shrink-0 cursor-pointer border px-3.5 py-2 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors ${
                selectedCollection === 'all'
                  ? 'border-[#FF5A1F] bg-[#FF5A1F] font-semibold text-[#0A0A0B]'
                  : 'border-[#26262C] bg-[#121215] text-[#A8A298] hover:border-[#F4F0E8]/40 hover:text-[#F4F0E8]'
              }`}
            >
              All ({products.length})
            </button>

            {orderedCollections.map((col) => {
              const active = selectedCollection === col.slug;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => onSelectCollection(col.slug)}
                  className={`shrink-0 cursor-pointer border px-3.5 py-2 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors ${
                    active
                      ? 'border-[#FF5A1F] bg-[#FF5A1F] font-semibold text-[#0A0A0B]'
                      : 'border-[#26262C] bg-[#121215] text-[#A8A298] hover:border-[#F4F0E8]/40 hover:text-[#F4F0E8]'
                  }`}
                >
                  {col.name}
                </button>
              );
            })}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A8A298]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search pieces..."
                className="h-10 w-full border border-[#26262C] bg-[#121215] pr-9 pl-9 font-mono text-xs text-[#F4F0E8] placeholder-[#A8A298]/60 transition-colors focus:border-[#FF5A1F] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-[#A8A298] hover:text-[#F4F0E8]"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#A8A298]" />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="Sort products"
                className="h-10 cursor-pointer appearance-none border border-[#26262C] bg-[#121215] pr-8 pl-9 font-mono text-xs text-[#F4F0E8] uppercase transition-colors focus:border-[#FF5A1F] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoading || isFilteringCollection ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="border border-[#26262C] bg-[#121215]">
                <div className="aspect-[4/5] w-full animate-pulse bg-[#1A1A1F]" />
                <div className="space-y-3 p-4">
                  <div className="h-5 w-3/4 animate-pulse bg-[#1A1A1F]" />
                  <div className="h-4 w-1/3 animate-pulse bg-[#1A1A1F]" />
                  <div className="h-10 w-full animate-pulse bg-[#1A1A1F]" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-12 border border-[#26262C] bg-[#121215] p-12 text-center">
            <p className="font-display text-2xl font-bold text-[#F4F0E8] uppercase">
              No matching pieces found
            </p>
            <p className="mt-2 font-mono text-xs text-[#A8A298]">
              Try clearing your search or switching to another collection filter.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCollection('all');
              }}
              className="mt-6 cursor-pointer border border-[#FF5A1F] bg-[#FF5A1F] px-5 py-2.5 font-mono text-xs font-semibold tracking-[0.14em] text-[#0A0A0B] uppercase"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isTexasSession={texasProductIds.has(product.id)}
                  onQuickView={onQuickView}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
};
