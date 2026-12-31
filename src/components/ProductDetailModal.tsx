import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Minus, Plus, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  formatMoney,
  getImageUrl,
  getUniqueColors,
  getUniqueSizes,
  htmlLines,
  isImpactEligible,
  isVariantInStock,
} from '../lib/fourthwall';
import { showsBackFirst } from '../lib/pieces';
import { useSheet } from '../lib/useSheet';
import type { Product, ProductVariant } from '../types/fourthwall';

interface ProductDetailModalProps {
  product: Product | null;
  isTexasSession?: boolean;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, isTexasSession = false, onClose }) => {
  const ref = useSheet(Boolean(product), onClose);
  return (
    <AnimatePresence>
      {product && (
        <div
          key={product.id}
          ref={ref}
          tabIndex={-1}
          className="fixed inset-0 z-[70] flex items-end justify-center outline-none md:items-center md:px-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="sz-dim absolute inset-0"
          />
          <Sheet product={product} isTexasSession={isTexasSession} onClose={onClose} />
        </div>
      )}
    </AnimatePresence>
  );
};

const Sheet: React.FC<{ product: Product; isTexasSession: boolean; onClose: () => void }> = ({
  product,
  isTexasSession,
  onClose,
}) => {
  const { addItem, openCart, cart, variantMeta } = useCart();
  const colors = useMemo(() => getUniqueColors(product), [product]);
  const [selectedColor, setSelectedColor] = useState<string | null>(colors[0]?.name ?? null);
  const sizes = useMemo(() => getUniqueSizes(product, selectedColor), [product, selectedColor]);
  const [selectedSize, setSelectedSize] = useState<string | null>(sizes.length === 1 ? sizes[0] : null);
  const [photo, setPhoto] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [askSize, setAskSize] = useState(false);
  const [openNote, setOpenNote] = useState<string>('');
  const sizeRef = useRef<HTMLDivElement>(null);

  const inColor = useMemo(
    () => product.variants.filter((v) => !selectedColor || v.attributes?.color?.name === selectedColor),
    [product, selectedColor],
  );
  const chosen: ProductVariant | undefined = selectedSize
    ? inColor.find((v) => v.attributes?.size?.name === selectedSize)
    : undefined;
  const shown = chosen ?? inColor[0] ?? product.variants[0];
  const needsSize = sizes.length > 0 && !chosen;

  const gallery = useMemo(() => {
    const urls = (images?: Product['images']) => (images ?? []).map((i) => getImageUrl(i)).filter(Boolean);
    const own = urls(inColor[0]?.images);
    const list = own.length ? own : urls(product.images);
    if (showsBackFirst(product.slug, list.length)) [list[0], list[1]] = [list[1], list[0]];
    return [...new Set([...list, ...urls(product.images)])].slice(0, 8);
  }, [inColor, product]);

  const price = shown?.unitPrice?.value ?? 0;
  const currency = shown?.unitPrice?.currency ?? 'USD';
  const eligible = isImpactEligible(price);
  const inStock = chosen ? isVariantInStock(chosen) : inColor.some((v) => isVariantInStock(v));
  const left = chosen?.stock?.type === 'LIMITED' ? chosen.stock.inStock : undefined;
  const inCart = Boolean(
    cart?.items.some((i) => (i.variant.product?.id ?? variantMeta[i.variant.id]?.productId) === product.id),
  );

  const pickColor = (name: string) => {
    setSelectedColor(name);
    setPhoto(0);
    const next = getUniqueSizes(product, name);
    if (next.length === 1) setSelectedSize(next[0]);
    else if (selectedSize && !next.includes(selectedSize)) setSelectedSize(null);
  };

  const add = async () => {
    if (needsSize) {
      setAskSize(true);
      sizeRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      sizeRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus({ preventScroll: true });
      return;
    }
    const variant = chosen ?? shown;
    if (!variant || !isVariantInStock(variant) || adding) return;
    setAdding(true);
    await addItem(product, variant, quantity, { openDrawer: false, isTexasSession });
    // the marker crosses the name, then the bill slides in
    setTimeout(() => {
      openCart();
      onClose();
    }, inCart ? 0 : 620);
  };

  const notes = useMemo(() => {
    const items = product.additionalInformation?.length
      ? product.additionalInformation.map((s) => ({ id: s.type.toLowerCase(), title: s.title, lines: htmlLines(s.bodyHtml) }))
      : [
          {
            id: 'details',
            title: 'Product Details',
            lines: [{ text: 'Made to order with heavyweight blanks and durable editorial print finishes.', bullet: false }],
          },
        ];
    const line = (text: string) => [{ text, bullet: false }];
    return [
      ...items,
      {
        id: 'impact',
        title: 'Charity Impact Pledge',
        lines: line(
          eligible
            ? isTexasSession
              ? '$3 per qualifying item ($20+) supports reform advocacy: $1.50 to Last Prisoner Project and $1.50 to Texas Fair Defense Project.'
              : '$3 per qualifying item ($20+) supports Last Prisoner Project.'
            : 'Items under $20 (stickers, bumper stickers, patches, small prints) are excluded from the $3/item pledge.',
        ),
      },
      {
        id: 'shipping',
        title: 'Shipping & Returns',
        lines: line(
          'Made to order and fulfilled via Fourthwall. Standard US shipping rates apply at checkout; free US shipping on orders $150+. Defective prints or quality issues are replaced or refunded.',
        ),
      },
    ];
  }, [eligible, isTexasSession, product]);

  return (
    <motion.div
      initial={{ y: '100%', rotate: 1.4 }}
      animate={{ y: 0, rotate: 0 }}
      exit={{ y: '110%', rotate: 1 }}
      transition={{ type: 'spring', damping: 34, stiffness: 300 }}
      className="sz-paper sz-product relative z-10 flex h-[calc(100dvh-52px)] w-full max-w-[1120px] flex-col text-[#17130E] md:grid md:h-[min(780px,calc(100dvh-110px))] md:grid-cols-[1.08fr_1fr] md:grid-rows-[minmax(0,1fr)_auto]"
    >
      <div className="sz-torn" aria-hidden="true" />
      <button
        type="button"
        onClick={onClose}
        aria-label="Close product details"
        className="absolute top-0 right-2 z-20 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#17130E] text-[#F4F0E8] hover:bg-[#3A2F22] md:right-4"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain md:contents">
        <div className="relative flex flex-col overflow-hidden px-5 pt-3 md:row-span-2 md:min-h-0 md:py-6 md:pr-2 md:pl-8">
          <Piece key={gallery[photo]} src={gallery[photo]} name={product.name} />
          {gallery.length > 1 && (
            <div className="no-scrollbar -mx-5 mt-2 flex shrink-0 gap-1 overflow-x-auto px-5 md:mx-0 md:justify-center md:px-0">
              {gallery.map((url, i) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setPhoto(i)}
                  aria-label={`Photo ${i + 1} of ${gallery.length}`}
                  aria-pressed={i === photo}
                  className={`sz-thumb h-[76px] w-[62px] shrink-0 cursor-pointer ${i === photo ? 'is-inked' : ''}`}
                >
                  <img src={url} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="sz-copy px-5 pt-5 pb-8 md:min-h-0 md:overflow-y-auto md:overscroll-contain md:pt-12 md:pr-10 md:pl-6">
          <h2 id="pdp-title" className="font-display text-[1.9rem] leading-[1.2] font-bold uppercase md:pr-8 md:text-[2.5rem]">
            <span className={`sz-line ${inCart ? 'is-inked' : ''}`}>{product.name}</span>
          </h2>
          <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[15px]">
            <span className="font-mono text-2xl font-semibold">{formatMoney(price, currency)}</span>
            <span className={inStock ? 'text-[#4A4034]' : 'font-semibold text-[#8E1B0B]'}>
              {!inStock ? 'Out of stock' : left !== undefined ? `In stock (${left} left)` : 'In stock, made to order'}
            </span>
          </p>
          {eligible && (
            <p className="mt-1 text-[15px] text-[#4A4034]">
              $3 {isTexasSession ? 'LPP / TFDP' : 'LPP'} Pledge{isTexasSession ? ', Texas Session' : ''}
            </p>
          )}

          {colors.length > 0 && (
            <fieldset className="mt-5">
              <legend className="mb-2 text-[15px]">
                Color: <strong className="font-semibold">{selectedColor}</strong>
              </legend>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => pickColor(color.name)}
                    aria-label={color.name}
                    title={color.name}
                    aria-pressed={selectedColor === color.name}
                    className="flex h-11 w-11 cursor-pointer items-center justify-center"
                  >
                    <span
                      className={`h-8 w-8 rounded-full border border-[#17130E]/45 ${selectedColor === color.name ? 'outline-[2.5px] outline-offset-[3px] outline-[#17130E]' : ''}`}
                      style={{ backgroundColor: color.swatch || '#26262C' }}
                    />
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {sizes.length > 0 && (
            <fieldset className="mt-5">
              <legend className="mb-2 text-[15px]">
                Size: <strong className="font-semibold">{selectedSize ?? 'pick one'}</strong>
              </legend>
              <div ref={sizeRef} className="grid grid-cols-[repeat(auto-fill,minmax(68px,1fr))] gap-2">
                {sizes.map((size) => {
                  const v = inColor.find((x) => x.attributes?.size?.name === size);
                  const own = v?.unitPrice?.value ?? price;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!isVariantInStock(v)}
                      aria-pressed={selectedSize === size}
                      onClick={() => {
                        setSelectedSize(size);
                        setAskSize(false);
                      }}
                      className={`sz-size h-[52px] cursor-pointer border text-[15px] leading-tight font-semibold hover:bg-[#17130E]/10 disabled:cursor-not-allowed disabled:line-through disabled:opacity-45 ${
                        selectedSize === size ? 'is-inked border-transparent' : askSize ? 'border-2 border-[#17130E]' : 'border-[#17130E]/60'
                      }`}
                    >
                      {size}
                      {sizes.length > 1 && <span className="block font-mono text-xs font-medium">{formatMoney(own, currency)}</span>}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="mt-6 space-y-3 text-base leading-relaxed">
            {htmlLines(product.description).map((l, i) => (
              <p key={i}>{l.text}</p>
            ))}
          </div>

          <div className="mt-6 border-t border-[#17130E]/35">
            {notes.map((n) => {
              const isOpen = openNote === n.id;
              return (
                <div key={n.id} className="border-b border-[#17130E]/35">
                  <button
                    type="button"
                    onClick={() => setOpenNote(isOpen ? '' : n.id)}
                    aria-expanded={isOpen}
                    className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 py-3 text-left text-base font-semibold"
                  >
                    {n.title}
                    <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <ul className="space-y-1.5 pb-4 text-base leading-relaxed">
                          {n.lines.map((l, i) => (
                            <li key={i} className={l.bullet ? 'ml-5 list-disc' : ''}>
                              {l.text}
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-[15px] text-[#4A4034]">Quality Guaranteed. Hosted Checkout by Fourthwall.</p>
        </div>
      </div>

      <div className="sz-buybar flex shrink-0 items-stretch gap-3 px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] md:col-start-2 md:pt-4 md:pr-10 md:pb-6 md:pl-6">
        <div className="flex items-center border border-[#17130E]/60">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="flex h-[52px] w-11 cursor-pointer items-center justify-center"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span aria-live="polite" className="w-7 text-center font-mono text-base font-semibold">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            aria-label="Increase quantity"
            className="flex h-[52px] w-11 cursor-pointer items-center justify-center"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          disabled={!inStock || adding}
          onClick={add}
          className="min-h-[54px] flex-1 cursor-pointer bg-[#FF5A1F] px-2 text-base font-bold text-[#17130E] transition-colors hover:bg-[#FF713D] disabled:cursor-not-allowed disabled:bg-[#17130E]/15 disabled:text-[#4A4034]"
        >
          {!inStock ? 'Sold Out' : adding ? (inCart ? 'Added' : 'Adding...') : needsSize ? 'Pick a size' : `Add to Cart (${formatMoney(price * quantity, currency)})`}
        </button>
      </div>
    </motion.div>
  );
};

/** The piece itself. Tap to pick it up and look closely; move over it to look around. */
const Piece: React.FC<{ src?: string; name: string }> = ({ src, name }) => {
  const [held, setHeld] = useState(true);
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const press = useRef<{ x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null);
  const eye = useRef({ x: 50, y: 40 });

  useEffect(() => {
    const t = setTimeout(() => setHeld(false), 160);
    return () => clearTimeout(t);
  }, []);

  const look = (x: number, y: number) => {
    eye.current = { x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)) };
    ref.current?.style.setProperty('--ox', `${eye.current.x}%`);
    ref.current?.style.setProperty('--oy', `${eye.current.y}%`);
  };
  const at = (e: React.PointerEvent | React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-label={near ? `Put ${name} back down` : `Look closer at ${name}`}
      aria-pressed={near}
      onPointerDown={(e) => {
        press.current = { ...at(e), ox: eye.current.x, oy: eye.current.y, moved: false };
        if (near && e.pointerType !== 'mouse') ref.current?.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!near) return;
        const p = at(e);
        if (e.pointerType === 'mouse') return look(p.x, p.y);
        const from = press.current;
        if (!from) return;
        if (Math.hypot(p.x - from.x, p.y - from.y) > 2) from.moved = true;
        look(from.ox - (p.x - from.x) * 0.85, from.oy - (p.y - from.y) * 0.85);
      }}
      onClick={(e) => {
        if (press.current?.moved) {
          press.current = null;
          return;
        }
        press.current = null;
        if (!near && e.detail) {
          const p = at(e);
          look(p.x, p.y);
        }
        setNear(!near);
      }}
      className={`sz-piece sz-close aspect-[4/5] max-h-[52dvh] w-full md:aspect-auto md:max-h-none md:min-h-0 md:flex-1 ${held ? 'is-held' : ''} ${near ? 'is-near' : ''}`}
      style={{ '--turn': '-0.8deg' } as React.CSSProperties}
    >
      {src && (
        <>
          <img src={src} alt="" className="sz-shadow" />
          <img src={src} alt={name} draggable={false} className="sz-face" />
        </>
      )}
    </button>
  );
};
