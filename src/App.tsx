import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrandStorySection } from './components/BrandStorySection';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection, type SortOption } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartProvider, useCart } from './context/CartContext';
import {
  MOCK_COLLECTIONS,
  MOCK_COLLECTION_MAP,
  MOCK_PRODUCTS,
} from './data/mockCatalog';
import {
  fetchAllProducts,
  fetchCollectionProducts,
  fetchCollections,
  isTokenConfigured,
  type ProductCategory,
} from './lib/fourthwall';
import { wasStruck } from './lib/struck';
import type { Collection, Product } from './types/fourthwall';

interface StorefrontShellProps {
  isMockMode: boolean;
  setIsMockMode: (value: boolean) => void;
}

const StorefrontShell: React.FC<StorefrontShellProps> = ({ isMockMode, setIsMockMode }) => {
  const { syncMetaFromProducts } = useCart();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const collectionReqRef = useRef(0);
  const deepLinkedRef = useRef(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [collectionProductsMap, setCollectionProductsMap] = useState<Record<string, string[]>>({});
  const [selectedCollection, setSelectedCollection] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isFilteringCollection, setIsFilteringCollection] = useState<boolean>(false);
  const [collectionError, setCollectionError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [struck, setStruck] = useState<boolean>(wasStruck);

  // Initial load from Fourthwall Storefront API (with clean mock fallback)
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setApiError(null);

      if (!isTokenConfigured()) {
        if (!cancelled) {
          setIsMockMode(true);
          setProducts(MOCK_PRODUCTS);
          setCollections(MOCK_COLLECTIONS);
          setCollectionProductsMap(MOCK_COLLECTION_MAP);
          setIsLoading(false);
        }
        return;
      }

      try {
        const [liveProducts, liveCollections, texasProducts] = await Promise.all([
          fetchAllProducts(),
          fetchCollections(),
          fetchCollectionProducts('texas-session').catch(() => [] as Product[]),
        ]);

        if (cancelled) return;

        const texasIds = texasProducts.map((p) => p.id);
        setIsMockMode(false);
        setProducts(liveProducts);
        setCollections(liveCollections);
        setCollectionProductsMap((prev) => ({
          ...prev,
          'texas-session': texasIds,
        }));
        syncMetaFromProducts(liveProducts, new Set(texasIds));
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Unable to reach Fourthwall Storefront API.';
        setApiError(msg);
        setIsMockMode(true);
        setProducts(MOCK_PRODUCTS);
        setCollections(MOCK_COLLECTIONS);
        setCollectionProductsMap(MOCK_COLLECTION_MAP);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [setIsMockMode, syncMetaFromProducts]);

  // Open ?piece=<slug> once products load, and keep browser Back closing/switching the modal.
  useEffect(() => {
    if (isLoading || products.length === 0 || deepLinkedRef.current) return;
    deepLinkedRef.current = true;
    const slug = new URLSearchParams(window.location.search).get('piece');
    if (slug) {
      const match = products.find((p) => p.slug === slug);
      if (match) setActiveProduct(match);
    }
  }, [isLoading, products]);

  useEffect(() => {
    const onPopState = () => {
      const slug = new URLSearchParams(window.location.search).get('piece');
      if (!slug) {
        setActiveProduct(null);
        return;
      }
      const match = products.find((p) => p.slug === slug);
      setActiveProduct(match ?? null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [products]);

  const openProduct = useCallback((product: Product) => {
    setActiveProduct(product);
    const url = new URL(window.location.href);
    if (url.searchParams.get('piece') !== product.slug) {
      url.searchParams.set('piece', product.slug);
      window.history.pushState({ piece: product.slug }, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  const closeProduct = useCallback(() => {
    setActiveProduct(null);
    const url = new URL(window.location.href);
    if (!url.searchParams.has('piece')) return;
    if (window.history.state && typeof window.history.state === 'object' && 'piece' in window.history.state) {
      window.history.back();
    } else {
      url.searchParams.delete('piece');
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  // Lazy-fetch collection product IDs when user switches filter pill (race-safe, retryable on error)
  const handleSelectCollection = useCallback(
    async (slug: string) => {
      const reqId = ++collectionReqRef.current;
      setSelectedCollection(slug);
      setCollectionError(null);
      if (slug === 'all' || isMockMode || collectionProductsMap[slug]) {
        setIsFilteringCollection(false);
        return;
      }

      setIsFilteringCollection(true);
      try {
        const colProducts = await fetchCollectionProducts(slug);
        if (collectionReqRef.current !== reqId) return;
        setCollectionProductsMap((prev) => ({
          ...prev,
          [slug]: colProducts.map((p) => p.id),
        }));
      } catch {
        if (collectionReqRef.current !== reqId) return;
        setCollectionError('Could not load that collection right now. Check your connection and try again.');
      } finally {
        if (collectionReqRef.current === reqId) setIsFilteringCollection(false);
      }
    },
    [collectionProductsMap, isMockMode],
  );

  const texasProductIds = useMemo(
    () => new Set(collectionProductsMap['texas-session'] ?? []),
    [collectionProductsMap],
  );

  const featuredProduct = useMemo(() => {
    return (
      products.find((p) => p.slug.includes('strike-the-schedules')) ??
      products.find((p) => p.images.length > 0) ??
      null
    );
  }, [products]);

  const handleFocusSearch = useCallback(() => {
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => searchInputRef.current?.focus(), 350);
  }, []);

  return (
    <div className="min-h-screen bg-[#150c07] text-[#F4F0E8]">
      <Navbar onFocusSearch={handleFocusSearch} />

      <main>
        <Hero
          featuredProduct={featuredProduct}
          productCount={products.length}
          isLoading={isLoading}
          onInspectProduct={openProduct}
          onStruck={setStruck}
        />

        <CatalogSection
          products={products}
          collections={collections}
          collectionProductsMap={collectionProductsMap}
          texasProductIds={texasProductIds}
          selectedCollection={selectedCollection}
          onSelectCollection={handleSelectCollection}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          isLoading={isLoading}
          isFilteringCollection={isFilteringCollection}
          collectionError={collectionError}
          isMockMode={isMockMode}
          apiError={apiError}
          searchInputRef={searchInputRef}
          onQuickView={openProduct}
          struck={struck}
        />

        <BrandStorySection />
      </main>

      <Footer />

      <ProductDetailModal
        product={activeProduct}
        isTexasSession={activeProduct ? texasProductIds.has(activeProduct.id) : false}
        onClose={closeProduct}
      />

      <CartDrawer />
    </div>
  );
};

export function App() {
  const [isMockMode, setIsMockMode] = useState<boolean>(!isTokenConfigured());

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider isMockMode={isMockMode}>
        <StorefrontShell isMockMode={isMockMode} setIsMockMode={setIsMockMode} />
      </CartProvider>
    </MotionConfig>
  );
}

export default App;
