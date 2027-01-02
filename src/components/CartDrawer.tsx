import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ExternalLink, Minus, Plus, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatMoney, getCheckoutDomain, getImageUrl, isImpactEligible } from '../lib/fourthwall';
import { showsBackFirst } from '../lib/pieces';
import { useSheet } from '../lib/useSheet';

const FREE_SHIPPING_THRESHOLD = 150;
const TURN = [-1.6, 1.2, -0.7, 1.8];

/** The cart is a bill. Every piece on it is a numbered line, marked in the visitor's own ink. */
export const CartDrawer: React.FC = () => {
  const {
    cart,
    variantMeta,
    itemCount,
    subtotal,
    currency,
    qualifyingImpactTotal,
    lppImpactTotal,
    tfdpImpactTotal,
    isOpen,
    isMutating,
    error,
    checkoutUrl,
    isMockMode,
    closeCart,
    clearError,
    updateQuantity,
    removeItem,
  } = useCart();
  const ref = useSheet(isOpen, closeCart);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const items = cart?.items ?? [];

  // The last line is struck out before the empty bill shows.
  const [bare, setBare] = useState(true);
  const hasItems = items.length > 0;
  useEffect(() => {
    if (hasItems || !isOpen) setBare(!hasItems);
  }, [hasItems, isOpen]);

  const handleCheckout = () => {
    if (checkoutUrl) window.location.assign(checkoutUrl);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          ref={ref}
          tabIndex={-1}
          className="fixed inset-0 z-[80] flex justify-end overflow-hidden outline-none"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="sz-dim absolute inset-0"
          />

          <motion.aside
            initial={{ x: '115%', rotate: 1.2 }}
            animate={{ x: 0, rotate: 0 }}
            exit={{ x: '115%', rotate: 1 }}
            transition={{ type: 'spring', damping: 34, stiffness: 300 }}
            className="sz-paper sz-bill relative z-10 flex h-full w-[calc(100%-32px)] max-w-[470px] flex-col text-[#17130E]"
          >
            <div className="sz-torn-side" aria-hidden="true" />
            <div className="sz-bill-body flex min-h-0 flex-1 flex-col">

            <div className="flex items-center justify-between pt-3 pr-2 pl-5">
              <h2 className="font-display text-[1.75rem] leading-tight font-bold uppercase">Your Cart ({itemCount})</h2>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full hover:bg-[#17130E]/10"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="mx-5 border-b-[3px] border-double border-[#17130E]/70 pt-1 pb-3">
              <p className="flex items-baseline justify-between gap-3 text-[15px]">
                {remaining > 0 ? (
                  <span>
                    Add <strong className="font-mono font-semibold">{formatMoney(remaining, currency)}</strong> for free US shipping
                  </span>
                ) : (
                  <strong className="font-semibold">Free US shipping unlocked</strong>
                )}
                <span className="font-mono">{Math.round(progress)}%</span>
              </p>
              <div className="sz-run mt-2" aria-hidden="true">
                <span style={{ clipPath: `inset(0 ${100 - progress}% 0 0)` }} />
              </div>
            </div>

            {error && (
              <div role="alert" className="mx-5 mt-3 flex items-start gap-2.5 border-2 border-[#8E1B0B] bg-[#F4F0E8]/60 py-1 pl-3 text-[15px] text-[#5E1207]">
                <AlertCircle className="mt-2.5 h-5 w-5 shrink-0" />
                <div className="flex-1 py-2">{error}</div>
                <button
                  type="button"
                  onClick={clearError}
                  aria-label="Dismiss error"
                  className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="sz-bill-list min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {bare ? (
                <div className="px-5 pt-6">
                  <p className="font-display text-[1.75rem] leading-tight font-bold uppercase">Your cart is empty</p>
                  <p className="mt-2 text-base leading-relaxed">
                    Pick a piece from the docket to get started. Full-price qualifying items ($20+) pledge $3 to reform advocacy.
                  </p>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="mt-5 h-[54px] cursor-pointer bg-[#FF5A1F] px-7 font-display text-[19px] font-bold tracking-[0.02em] text-[#17130E] uppercase transition-colors hover:bg-[#FF713D]"
                  >
                    Browse Catalog
                  </button>
                  <ol aria-hidden="true" className="mt-8 font-mono text-[15px] text-[#4A4034]/70">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <li key={n} className="flex h-12 items-end border-b border-[#17130E]/20 pb-1.5">
                        {n}
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                <ol className="pr-5 pl-3">
                  <AnimatePresence initial={false} onExitComplete={() => setBare(items.length === 0)}>
                    {items.map((item, i) => {
                      const meta = variantMeta[item.variant.id];
                      const title = meta?.productName || item.variant.product?.name || item.variant.name;
                      const slug = meta?.productSlug ?? item.variant.product?.slug ?? '';
                      const own = item.variant.images ?? [];
                      const img =
                        (showsBackFirst(slug, own.length) && getImageUrl(own[1])) ||
                        meta?.imageUrl ||
                        getImageUrl(own[0] ?? item.variant.product?.images?.[0]);
                      const label =
                        item.variant.attributes?.description ||
                        [meta?.colorName, meta?.sizeName].filter(Boolean).join(', ') ||
                        item.variant.name;
                      const unit = item.variant.unitPrice?.value ?? 0;
                      const unitCur = item.variant.unitPrice?.currency ?? currency;

                      return (
                        <motion.li
                          key={item.variant.id}
                          exit="cut"
                          variants={{ cut: { height: 0, opacity: 0, transition: { delay: 0.3, duration: 0.24 } } }}
                          className="overflow-hidden border-b border-[#17130E]/30"
                        >
                          <div className="flex gap-2 pt-4 pb-3">
                            <span className="w-5 shrink-0 pt-0.5 text-right font-mono text-[15px] text-[#4A4034]">{i + 1}</span>
                            <div
                              className="sz-piece h-[104px] w-[84px] shrink-0 max-[359px]:h-[76px] max-[359px]:w-[60px]"
                              style={{ '--turn': `${TURN[i % TURN.length]}deg` } as React.CSSProperties}
                            >
                              {img && <img src={img} alt="" className="sz-face" />}
                            </div>
                            <div className="min-w-0 flex-1 pl-2">
                              <div className="flex items-start justify-between gap-x-3 max-[359px]:flex-wrap">
                                <h3 className="font-display text-[1.125rem] leading-[1.28] font-semibold uppercase">
                                  <Marked order={i}>{title}</Marked>
                                </h3>
                                <span className="pt-0.5 font-mono text-base font-semibold">
                                  {formatMoney(unit * item.quantity, unitCur)}
                                </span>
                              </div>
                              <p className="mt-1 text-[15px]">{label}</p>
                              {isImpactEligible(unit) && (
                                <p className="text-[15px] text-[#4A4034]">
                                  +${(item.quantity * 3).toFixed(2)} {meta?.isTexasSession ? 'LPP/TFDP' : 'LPP'} pledge
                                </p>
                              )}
                              <div className="mt-2 flex flex-wrap items-center justify-between">
                                <div className="flex items-center border border-[#17130E]/50">
                                  <button
                                    type="button"
                                    disabled={isMutating}
                                    onClick={() => updateQuantity(item.variant.id, item.quantity - 1)}
                                    aria-label="Decrease item quantity"
                                    className="flex h-11 w-11 cursor-pointer items-center justify-center disabled:opacity-40"
                                  >
                                    <Minus className="h-4 w-4" />
                                  </button>
                                  <span className="w-7 text-center font-mono text-base font-semibold">{item.quantity}</span>
                                  <button
                                    type="button"
                                    disabled={isMutating}
                                    onClick={() => updateQuantity(item.variant.id, item.quantity + 1)}
                                    aria-label="Increase item quantity"
                                    className="flex h-11 w-11 cursor-pointer items-center justify-center disabled:opacity-40"
                                  >
                                    <Plus className="h-4 w-4" />
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  disabled={isMutating}
                                  onClick={() => removeItem(item.variant.id)}
                                  aria-label={`Remove ${title}`}
                                  className="h-11 cursor-pointer px-1 text-[15px] underline underline-offset-4 disabled:opacity-40"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ol>
              )}
            </div>

            {items.length > 0 && (
              <div className="sz-buybar mx-5 pt-3 pb-[max(14px,env(safe-area-inset-bottom))]">
                {qualifyingImpactTotal > 0 && (
                  <p className="flex flex-wrap items-baseline justify-between gap-x-2 text-[15px]">
                    <span>Estimated Impact Pledge</span>
                    <span className="font-mono text-base font-semibold">
                      ${qualifyingImpactTotal.toFixed(2)}
                    </span>
                    {tfdpImpactTotal > 0 && (
                      <span className="w-full text-right text-[15px] text-[#4A4034]">
                        ${lppImpactTotal.toFixed(2)} LPP / ${tfdpImpactTotal.toFixed(2)} TFDP
                      </span>
                    )}
                  </p>
                )}
                <p className="mt-3 flex items-center justify-between pr-3">
                  <span className="text-lg font-semibold">Subtotal</span>
                  <span className="relative font-mono text-2xl font-semibold">
                    <Ring />
                    <span className="relative">{formatMoney(subtotal, currency)}</span>
                  </span>
                </p>
                <p className="mt-3 text-[15px] text-[#4A4034]">Taxes and shipping calculated at secure checkout.</p>
                <button
                  type="button"
                  disabled={isMutating || isMockMode || !checkoutUrl}
                  onClick={handleCheckout}
                  className="mt-3 flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 bg-[#FF5A1F] font-display text-[19px] font-bold tracking-[0.02em] text-[#17130E] uppercase transition-colors hover:bg-[#FF713D] disabled:cursor-not-allowed disabled:bg-[#17130E]/15 disabled:text-[#4A4034]"
                >
                  {isMockMode ? (
                    'Add Live Token for Checkout'
                  ) : (
                    <>
                      Proceed to Checkout
                      <ExternalLink className="h-5 w-5" />
                    </>
                  )}
                </button>
                <p className="mt-2 text-center text-[15px] text-[#4A4034]">Hosted securely on {getCheckoutDomain()}</p>
              </div>
            )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

/** The marker crosses the line once the bill is down. Taking the item off strikes the line out. */
const Marked: React.FC<{ order: number; children: React.ReactNode }> = ({ order, children }) => {
  const [inked, setInked] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setInked(true), 240 + Math.min(order, 5) * 110);
    return () => clearTimeout(t);
  }, [order]);
  return (
    <motion.span
      className={`sz-line sz-cut ${inked ? 'is-inked' : ''}`}
      style={{ '--cut': '0%' } as React.CSSProperties}
      variants={{ cut: { '--cut': '100%', transition: { duration: 0.24, ease: 'easeOut' } } as never }}
    >
      {children}
    </motion.span>
  );
};

/** The total, ringed by hand. */
const Ring: React.FC = () => (
  <svg viewBox="0 0 200 74" preserveAspectRatio="none" aria-hidden="true" className="sz-ring absolute -inset-x-3.5 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+28px)]">
    <path d="M150 7C108 1 42 4 17 21C-3 36 8 60 58 67C112 74 178 66 191 43C201 22 158 7 92 9" />
  </svg>
);
