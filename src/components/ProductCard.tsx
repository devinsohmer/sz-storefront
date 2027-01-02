import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '../context/CartContext';
import {
  formatMoney,
  getImageUrl,
  getUniqueColors,
  getUniqueSizes,
  isImpactEligible,
  isVariantInStock,
} from '../lib/fourthwall';
import { showsBackFirst } from '../lib/pieces';
import type { Product, ProductVariant } from '../types/fourthwall';

interface ProductCardProps {
  product: Product;
  index: number;
  isTexasSession?: boolean;
  onQuickView: (product: Product) => void;
}

const SWATCHES = 5;
/** Nothing put down by hand lands perfectly straight. */
const TURN = [-1.1, 0.7, -0.5, 1.2, -0.8, 0.4, 1.0];

export const ProductCard: React.FC<ProductCardProps> = ({ product, index, isTexasSession = false, onQuickView }) => {
  const { addItem, openCart, cart, variantMeta } = useCart();
  const colors = useMemo(() => getUniqueColors(product), [product]);
  const [selectedColor, setSelectedColor] = useState<string | null>(colors[0]?.name ?? null);
  const [picking, setPicking] = useState(false);
  const [adding, setAdding] = useState(false);
  const [hasHovered, setHasHovered] = useState(false);
  const pieceRef = useRef<HTMLButtonElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);

  const variants = useMemo(
    () => product.variants.filter((v) => !selectedColor || v.attributes?.color?.name === selectedColor),
    [product.variants, selectedColor],
  );
  const bySize = useMemo(
    () =>
      getUniqueSizes(product, selectedColor).map((size) => ({
        size,
        variant: variants.find((v) => v.attributes?.size?.name === size),
      })),
    [product, selectedColor, variants],
  );
  const lead: ProductVariant | undefined = variants[0] ?? product.variants[0];
  const price = lead?.unitPrice?.value ?? 0;
  const currency = lead?.unitPrice?.currency ?? 'USD';
  const inStock = variants.some((v) => isVariantInStock(v));

  const photos = lead?.images?.length ? lead.images : product.images;
  const backFirst = showsBackFirst(product.slug, photos.length);
  const faceUp = getImageUrl(photos[backFirst ? 1 : 0]);
  const under = backFirst ? getImageUrl(photos[0]) : '';

  const inCart = Boolean(
    cart?.items.some((i) => (i.variant.product?.id ?? variantMeta[i.variant.id]?.productId) === product.id),
  );

  // Each piece is set down as it first comes into view. Only its height off the page moves, so it is never hidden.
  useEffect(() => {
    const el = pieceRef.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('is-held');
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.remove('is-held');
        io.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (picking) trayRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus({ preventScroll: true });
  }, [picking]);

  const add = async (variant?: ProductVariant) => {
    if (!variant || !isVariantInStock(variant) || adding) return;
    setAdding(true);
    try {
      const ok = await addItem(product, variant, 1, { openDrawer: false, isTexasSession });
      setPicking(false);
      if (ok) {
        // let the ink land before the cart slides over it
        setTimeout(openCart, inCart ? 0 : 620);
      } else {
        openCart();
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="flex min-w-0 flex-col">
      <button
        ref={pieceRef}
        type="button"
        onClick={() => onQuickView(product)}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse' && under) setHasHovered(true);
        }}
        aria-label={`View details for ${product.name}`}
        className={`sz-piece aspect-[4/5] w-full cursor-pointer ${under && hasHovered ? 'has-under' : ''}`}
        style={{ '--turn': `${TURN[index % TURN.length]}deg` } as React.CSSProperties}
      >
        {faceUp && (
          <>
            <img src={faceUp} alt={product.name} loading="lazy" decoding="async" className="sz-face" />
            {under && hasHovered && <img src={under} alt="" decoding="async" className="sz-under" />}
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => onQuickView(product)}
        className="mt-2 cursor-pointer text-left font-display text-[1.1875rem] leading-[1.22] font-semibold uppercase sm:text-[1.375rem]"
      >
        <span className={`sz-line ${inCart ? 'is-inked' : ''}`}>{product.name}</span>
      </button>
      <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3 text-[15px]">
        <span className="font-mono text-base font-semibold">{formatMoney(price, currency)}</span>
        {isImpactEligible(price) && <span className="text-[#4A4034]">$3 {isTexasSession ? 'LPP/TFDP' : 'LPP'}</span>}
        {isTexasSession && <span className="text-[#4A4034]">TX Session</span>}
      </p>

      {colors.length > 1 && (
        <div className="-ml-1.5 flex items-center">
          {colors.slice(0, SWATCHES).map((color) => (
            <button
              key={color.name}
              type="button"
              onClick={() => setSelectedColor(color.name)}
              title={color.name}
              aria-label={`Select color ${color.name}`}
              aria-pressed={selectedColor === color.name}
              className="flex h-11 w-8 cursor-pointer items-center justify-center"
            >
              <span
                className={`h-5 w-5 rounded-full border border-[#17130E]/45 ${selectedColor === color.name ? 'outline-2 outline-offset-2 outline-[#17130E]' : ''}`}
                style={{ backgroundColor: color.swatch || '#26262C' }}
              />
            </button>
          ))}
          {colors.length > SWATCHES && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="h-11 cursor-pointer px-1 text-[15px] underline underline-offset-4"
            >
              +{colors.length - SWATCHES}
              <span className="sr-only"> more colors</span>
            </button>
          )}
        </div>
      )}

      <div className="mt-auto pt-2">
        {picking ? (
          <div
            ref={trayRef}
            role="group"
            aria-label={`Pick a size for ${product.name}`}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                setPicking(false);
              }
            }}
          >
            <div className="grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-1.5">
              {bySize.map(({ size, variant }) => {
                const ok = isVariantInStock(variant);
                const own = variant?.unitPrice?.value ?? price;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={!ok || adding}
                    onClick={() => add(variant)}
                    className="flex h-12 cursor-pointer flex-col items-center justify-center border border-[#17130E] text-[15px] leading-tight font-semibold hover:bg-[#17130E] hover:text-[#F4F0E8] disabled:cursor-not-allowed disabled:line-through disabled:opacity-45"
                  >
                    {size}
                    {own !== price && <span className="font-mono text-sm font-medium">{formatMoney(own, currency)}</span>}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setPicking(false)}
              className="mt-1 h-11 cursor-pointer text-[15px] text-[#4A4034] underline underline-offset-4 hover:text-[#17130E]"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!inStock || adding}
            onClick={() => (bySize.length > 1 ? setPicking(true) : add(bySize[0]?.variant ?? lead))}
            className="h-12 w-full cursor-pointer bg-[#17130E] text-[15px] font-semibold text-[#F4F0E8] transition-colors hover:bg-[#3A2F22] disabled:cursor-not-allowed disabled:bg-transparent disabled:text-[#4A4034]"
          >
            {!inStock ? 'Out of Stock' : adding ? 'Adding...' : bySize.length > 1 ? 'Pick a size' : 'Add to Cart'}
          </button>
        )}
      </div>
    </article>
  );
};
