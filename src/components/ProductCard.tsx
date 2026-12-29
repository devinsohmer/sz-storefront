import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Eye, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  formatMoney,
  getImageUrl,
  getUniqueColors,
  getUniqueSizes,
  isImpactEligible,
  isVariantInStock,
} from '../lib/fourthwall';
import type { Product, ProductVariant } from '../types/fourthwall';

interface ProductCardProps {
  product: Product;
  isTexasSession?: boolean;
  onQuickView: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isTexasSession = false,
  onQuickView,
}) => {
  const { addItem } = useCart();
  const colors = useMemo(() => getUniqueColors(product), [product]);
  const [selectedColor, setSelectedColor] = useState<string | null>(colors[0]?.name ?? null);

  const sizes = useMemo(
    () => getUniqueSizes(product, selectedColor),
    [product, selectedColor],
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(sizes[0] ?? null);
  const [isHovered, setIsHovered] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [adding, setAdding] = useState(false);

  const activeVariant: ProductVariant | undefined = useMemo(() => {
    const exact = product.variants.find((v) => {
      const colorOk = !selectedColor || v.attributes?.color?.name === selectedColor;
      const sizeOk = !selectedSize || v.attributes?.size?.name === selectedSize;
      return colorOk && sizeOk;
    });
    if (exact) return exact;
    const colorMatch = product.variants.find(
      (v) => !selectedColor || v.attributes?.color?.name === selectedColor,
    );
    return colorMatch ?? product.variants[0];
  }, [product.variants, selectedColor, selectedSize]);

  const primaryImage = useMemo(() => {
    const variantImg = activeVariant?.images?.[0];
    return getImageUrl(variantImg ?? product.images[0]);
  }, [activeVariant, product.images]);

  const secondaryImage = useMemo(() => {
    if (activeVariant?.images && activeVariant.images.length > 1) {
      return getImageUrl(activeVariant.images[1]);
    }
    if (product.images.length > 1) {
      const alt = product.images.find((img) => getImageUrl(img) !== primaryImage);
      return alt ? getImageUrl(alt) : '';
    }
    return '';
  }, [activeVariant, primaryImage, product.images]);

  const inStock = isVariantInStock(activeVariant);
  const priceValue = activeVariant?.unitPrice?.value ?? 0;
  const currency = activeVariant?.unitPrice?.currency ?? 'USD';
  const impactEligible = isImpactEligible(priceValue);

  const handleColorSelect = (colorName: string) => {
    setSelectedColor(colorName);
    const nextSizes = getUniqueSizes(product, colorName);
    if (nextSizes.length > 0 && (!selectedSize || !nextSizes.includes(selectedSize))) {
      setSelectedSize(nextSizes[0]);
    }
  };

  const handleQuickAdd = async (event: React.MouseEvent) => {
    event.stopPropagation();
    if (!activeVariant || !inStock || adding) return;
    setAdding(true);
    try {
      await addItem(product, activeVariant, 1, {
        openDrawer: true,
        isTexasSession,
      });
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1600);
    } finally {
      setAdding(false);
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group flex flex-col border border-[#26262C] bg-[#121215] transition-colors duration-300 hover:border-[#FF5A1F]/60"
    >
      {/* Image Frame */}
      <div
        onClick={() => onQuickView(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onQuickView(product);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`View details for ${product.name}`}
        className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-[#1A1A1F] focus:outline-none"
      >
        {primaryImage && (
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ${
              isHovered && secondaryImage ? 'scale-105 opacity-0' : 'scale-100 opacity-100 group-hover:scale-105'
            }`}
          />
        )}
        {secondaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ${
              isHovered ? 'scale-105 opacity-100' : 'scale-100 opacity-0'
            }`}
          />
        )}

        {/* Top Badges */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1.5">
            {impactEligible && (
              <span className="inline-block border border-[#FF5A1F]/50 bg-[#0A0A0B]/90 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.1em] text-[#FF5A1F] uppercase backdrop-blur-sm">
                $3 {isTexasSession ? 'LPP/TFDP' : 'LPP'}
              </span>
            )}
            {isTexasSession && (
              <span className="inline-block border border-[#F4F0E8]/30 bg-[#0A0A0B]/90 px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] text-[#F4F0E8] uppercase backdrop-blur-sm">
                TX Session
              </span>
            )}
          </div>

          {!inStock && (
            <span className="bg-[#26262C] px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] text-[#A8A298] uppercase">
              Sold Out
            </span>
          )}
        </div>

        {/* Hover Quick View Button */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex translate-y-2 justify-end opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 border border-[#F4F0E8]/30 bg-[#0A0A0B]/92 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#F4F0E8] uppercase backdrop-blur-sm">
            <Eye className="h-3 w-3 text-[#FF5A1F]" />
            Quick View
          </span>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="cursor-pointer text-left font-display text-lg leading-tight font-semibold tracking-[0.02em] text-[#F4F0E8] uppercase transition-colors hover:text-[#FF5A1F]"
          >
            {product.name}
          </button>
          <span className="shrink-0 font-mono text-sm font-medium text-[#F4F0E8]">
            {formatMoney(priceValue, currency)}
          </span>
        </div>

        {/* Color Swatches */}
        {colors.length > 1 && (
          <div className="mt-3 flex items-center gap-2">
            {colors.slice(0, 6).map((color) => {
              const active = selectedColor === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => handleColorSelect(color.name)}
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                  className={`h-4 w-4 cursor-pointer rounded-full border transition-transform ${
                    active
                      ? 'scale-110 border-[#FF5A1F] ring-1 ring-[#FF5A1F] ring-offset-2 ring-offset-[#121215]'
                      : 'border-[#F4F0E8]/30 hover:scale-110'
                  }`}
                  style={{ backgroundColor: color.swatch || '#26262C' }}
                />
              );
            })}
            <span className="ml-1 truncate font-mono text-[10px] text-[#A8A298]">
              {selectedColor}
            </span>
          </div>
        )}

        {/* Quick Size Pills */}
        {sizes.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {sizes.slice(0, 6).map((size) => {
              const variantForSize = product.variants.find(
                (v) =>
                  (!selectedColor || v.attributes?.color?.name === selectedColor) &&
                  v.attributes?.size?.name === size,
              );
              const sizeInStock = isVariantInStock(variantForSize);
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={!sizeInStock}
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[2.1rem] cursor-pointer border px-1.5 py-1 font-mono text-[10px] tracking-[0.06em] uppercase transition-colors ${
                    active
                      ? 'border-[#FF5A1F] bg-[#FF5A1F] font-semibold text-[#0A0A0B]'
                      : sizeInStock
                        ? 'border-[#26262C] bg-[#0A0A0B] text-[#A8A298] hover:border-[#F4F0E8]/50 hover:text-[#F4F0E8]'
                        : 'cursor-not-allowed border-[#26262C]/50 text-[#52525B] line-through'
                  }`}
                >
                  {size}
                </button>
              );
            })}
            {sizes.length > 6 && (
              <button
                type="button"
                onClick={() => onQuickView(product)}
                className="cursor-pointer border border-[#26262C] px-1.5 py-1 font-mono text-[10px] text-[#A8A298] hover:text-[#F4F0E8]"
              >
                +{sizes.length - 6}
              </button>
            )}
          </div>
        )}

        {/* Spacer + Instant Add Button */}
        <div className="mt-auto pt-4">
          <button
            type="button"
            disabled={!inStock || adding}
            onClick={handleQuickAdd}
            className={`flex h-10 w-full cursor-pointer items-center justify-center gap-2 border font-mono text-[11px] font-semibold tracking-[0.14em] uppercase transition-all ${
              justAdded
                ? 'border-emerald-500 bg-emerald-500 text-[#0A0A0B]'
                : !inStock
                  ? 'cursor-not-allowed border-[#26262C] bg-[#1A1A1F] text-[#52525B]'
                  : 'border-[#F4F0E8]/20 bg-[#0A0A0B] text-[#F4F0E8] hover:border-[#FF5A1F] hover:bg-[#FF5A1F] hover:text-[#0A0A0B]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added to Cart
              </>
            ) : !inStock ? (
              'Out of Stock'
            ) : adding ? (
              'Adding...'
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
};
