import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Minus, Plus, ShieldCheck, Truck, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  formatMoney,
  getImageUrl,
  getUniqueColors,
  getUniqueSizes,
  isImpactEligible,
  isVariantInStock,
  stripHtml,
} from '../lib/fourthwall';
import type { Product, ProductVariant } from '../types/fourthwall';

interface ProductDetailModalProps {
  product: Product | null;
  isTexasSession?: boolean;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isTexasSession = false,
  onClose,
}) => {
  const { addItem } = useCart();

  const colors = useMemo(() => (product ? getUniqueColors(product) : []), [product]);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string>('details');

  useEffect(() => {
    if (!product) return;
    const initialColors = getUniqueColors(product);
    const firstColor = initialColors[0]?.name ?? null;
    const initialSizes = getUniqueSizes(product, firstColor);
    setSelectedColor(firstColor);
    setSelectedSize(initialSizes[0] ?? null);
    setActiveImageIdx(0);
    setQuantity(1);
    setJustAdded(false);
    setOpenAccordion('details');
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  const sizes = useMemo(
    () => (product ? getUniqueSizes(product, selectedColor) : []),
    [product, selectedColor],
  );

  const activeVariant: ProductVariant | undefined = useMemo(() => {
    if (!product) return undefined;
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
  }, [product, selectedColor, selectedSize]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const seen = new Set<string>();
    const list: string[] = [];
    const addList = (imgs?: Product['images']) => {
      if (!imgs) return;
      for (const img of imgs) {
        const url = getImageUrl(img);
        if (url && !seen.has(url)) {
          seen.add(url);
          list.push(url);
        }
      }
    };
    addList(activeVariant?.images);
    addList(product.images);
    return list;
  }, [activeVariant, product]);

  const handleColorChange = (colorName: string) => {
    if (!product) return;
    setSelectedColor(colorName);
    setActiveImageIdx(0);
    const nextSizes = getUniqueSizes(product, colorName);
    if (nextSizes.length > 0 && (!selectedSize || !nextSizes.includes(selectedSize))) {
      setSelectedSize(nextSizes[0]);
    }
  };

  const handleAdd = async () => {
    if (!product || !activeVariant || !isVariantInStock(activeVariant) || adding) return;
    setAdding(true);
    try {
      await addItem(product, activeVariant, quantity, {
        openDrawer: true,
        isTexasSession,
      });
      setJustAdded(true);
      setTimeout(() => {
        setJustAdded(false);
        onClose();
      }, 650);
    } finally {
      setAdding(false);
    }
  };

  const inStock = isVariantInStock(activeVariant);
  const price = activeVariant?.unitPrice?.value ?? 0;
  const currency = activeVariant?.unitPrice?.currency ?? 'USD';
  const eligible = isImpactEligible(price);
  const lowStockCount =
    activeVariant?.stock?.type === 'LIMITED' ? activeVariant.stock.inStock : undefined;

  const accordions = useMemo(() => {
    if (!product) return [];
    const items: Array<{ id: string; title: string; content: string }> = [];
    if (product.additionalInformation?.length) {
      for (const section of product.additionalInformation) {
        items.push({
          id: section.type.toLowerCase(),
          title: section.title,
          content: stripHtml(section.bodyHtml),
        });
      }
    } else {
      items.push({
        id: 'details',
        title: 'Product Details',
        content: 'Made to order with heavyweight blanks and durable editorial print finishes.',
      });
    }
    items.push({
      id: 'impact',
      title: 'Charity Impact Pledge',
      content: eligible
        ? isTexasSession
          ? '$3 per qualifying item ($20+) supports reform advocacy: $1.50 to Last Prisoner Project and $1.50 to Texas Fair Defense Project.'
          : '$3 per qualifying item ($20+) supports Last Prisoner Project.'
        : 'Items under $20 (stickers, bumper stickers, patches, small prints) are excluded from the $3/item pledge.',
    });
    items.push({
      id: 'shipping',
      title: 'Shipping & Returns',
      content:
        'Made to order and fulfilled via Fourthwall. Standard US shipping rates apply at checkout; free US shipping on orders $150+. Defective prints or quality issues are replaced or refunded.',
    });
    return items;
  }, [eligible, isTexasSession, product]);

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-[#26262C] bg-[#0A0A0B] shadow-2xl md:grid md:grid-cols-12"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute top-3 right-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center border border-[#26262C] bg-[#0A0A0B]/90 text-[#F4F0E8] transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Image Gallery */}
            <div className="flex flex-col border-b border-[#26262C] bg-[#121215] p-4 md:col-span-6 md:border-r md:border-b-0 md:p-5">
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#26262C] bg-[#1A1A1F]">
                {gallery[activeImageIdx] && (
                  <img
                    src={gallery[activeImageIdx]}
                    alt={product.name}
                    className="h-full w-full object-cover object-center"
                  />
                )}
                {eligible && (
                  <span className="absolute top-3 left-3 border border-[#FF5A1F]/60 bg-[#0A0A0B]/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#FF5A1F] uppercase">
                    $3 {isTexasSession ? 'LPP / TFDP' : 'LPP'} Pledge
                  </span>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
                  {gallery.slice(0, 8).map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`h-16 w-14 shrink-0 cursor-pointer overflow-hidden border transition-colors ${
                        activeImageIdx === idx
                          ? 'border-[#FF5A1F]'
                          : 'border-[#26262C] opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Controls & Specs */}
            <div className="flex flex-col overflow-y-auto p-5 md:col-span-6 md:p-7">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#FF5A1F] uppercase">
                {isTexasSession ? 'Texas Session // ' : ''}Schedule Zero Docket
              </p>
              <h2
                id="pdp-title"
                className="mt-1.5 pr-8 font-display text-3xl leading-tight font-bold text-[#F4F0E8] uppercase sm:text-4xl"
              >
                {product.name}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-4 border-b border-[#26262C] pb-4">
                <span className="font-mono text-2xl font-semibold text-[#F4F0E8]">
                  {formatMoney(price, currency)}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase ${
                    inStock ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${inStock ? 'bg-emerald-400' : 'bg-red-400'}`}
                  />
                  {!inStock
                    ? 'Out of stock'
                    : lowStockCount !== undefined
                      ? `In stock (${lowStockCount} left)`
                      : 'In stock, made to order'}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#A8A298]">
                {stripHtml(product.description)}
              </p>

              {/* Color Selector */}
              {colors.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] uppercase">
                    <span className="text-[#A8A298]">Color</span>
                    <span className="text-[#F4F0E8]">{selectedColor}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color) => {
                      const active = selectedColor === color.name;
                      return (
                        <button
                          key={color.name}
                          type="button"
                          onClick={() => handleColorChange(color.name)}
                          className={`flex cursor-pointer items-center gap-2 border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                            active
                              ? 'border-[#FF5A1F] bg-[#FF5A1F]/10 text-[#F4F0E8]'
                              : 'border-[#26262C] bg-[#121215] text-[#A8A298] hover:border-[#F4F0E8]/40'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-[#F4F0E8]/30"
                            style={{ backgroundColor: color.swatch || '#26262C' }}
                          />
                          {color.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {sizes.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] uppercase">
                    <span className="text-[#A8A298]">Size</span>
                    <span className="text-[#F4F0E8]">{selectedSize}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {sizes.map((size) => {
                      const v = product.variants.find(
                        (item) =>
                          (!selectedColor || item.attributes?.color?.name === selectedColor) &&
                          item.attributes?.size?.name === size,
                      );
                      const available = isVariantInStock(v);
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          disabled={!available}
                          onClick={() => setSelectedSize(size)}
                          className={`h-10 cursor-pointer border font-mono text-xs tracking-[0.06em] uppercase transition-colors ${
                            active
                              ? 'border-[#FF5A1F] bg-[#FF5A1F] font-semibold text-[#0A0A0B]'
                              : available
                                ? 'border-[#26262C] bg-[#121215] text-[#F4F0E8] hover:border-[#F4F0E8]/50'
                                : 'cursor-not-allowed border-[#26262C]/50 text-[#52525B] line-through'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity + Add to Cart */}
              <div className="mt-6 flex items-stretch gap-3">
                <div className="flex items-center border border-[#26262C] bg-[#121215]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-12 w-10 cursor-pointer items-center justify-center text-[#A8A298] hover:text-[#F4F0E8]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center font-mono text-sm font-medium text-[#F4F0E8]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-12 w-10 cursor-pointer items-center justify-center text-[#A8A298] hover:text-[#F4F0E8]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!inStock || adding}
                  onClick={handleAdd}
                  className={`flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] uppercase transition-colors ${
                    justAdded
                      ? 'bg-emerald-500 text-[#0A0A0B]'
                      : !inStock
                        ? 'cursor-not-allowed bg-[#26262C] text-[#52525B]'
                        : 'bg-[#FF5A1F] text-[#0A0A0B] hover:bg-[#FF713D]'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      Added
                    </>
                  ) : !inStock ? (
                    'Sold Out'
                  ) : adding ? (
                    'Adding...'
                  ) : (
                    `Add to Cart (${formatMoney(price * quantity, currency)})`
                  )}
                </button>
              </div>

              {/* Trust Strip */}
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] tracking-[0.1em] text-[#A8A298] uppercase">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF5A1F]" />
                  Quality Guaranteed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-[#FF5A1F]" />
                  Hosted Checkout by Fourthwall
                </span>
              </div>

              {/* Accordions */}
              <div className="mt-6 divide-y divide-[#26262C] border-t border-b border-[#26262C]">
                {accordions.map((item) => {
                  const isOpen = openAccordion === item.id;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        onClick={() => setOpenAccordion(isOpen ? '' : item.id)}
                        className="flex w-full cursor-pointer items-center justify-between py-3.5 text-left font-mono text-xs tracking-[0.12em] text-[#F4F0E8] uppercase"
                      >
                        <span>{item.title}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#A8A298] transition-transform ${
                            isOpen ? 'rotate-180 text-[#FF5A1F]' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <p className="pb-4 text-xs leading-relaxed text-[#A8A298]">
                              {item.content}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
