import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ExternalLink,
  HeartHandshake,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatMoney, getCheckoutDomain, getImageUrl, isImpactEligible } from '../lib/fourthwall';

const FREE_SHIPPING_THRESHOLD = 150;

export const CartDrawer: React.FC = () => {
  const {
    cart,
    variantMeta,
    itemCount,
    subtotal,
    currency,
    qualifyingImpactTotal,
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

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeCart]);

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const items = cart?.items ?? [];

  const handleCheckout = () => {
    if (checkoutUrl) {
      window.location.assign(checkoutUrl);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Slide-Out Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#26262C] bg-[#0A0A0B] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#26262C] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#FF5A1F]" />
                <h2 className="font-display text-xl font-bold tracking-[0.04em] text-[#F4F0E8] uppercase">
                  Your Cart ({itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#26262C] bg-[#121215] text-[#A8A298] transition-colors hover:border-[#FF5A1F] hover:text-[#F4F0E8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free Shipping Progress Bar */}
            <div className="border-b border-[#26262C] bg-[#121215] px-5 py-3.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#F4F0E8]">
                {remainingForFreeShipping > 0 ? (
                  <span>
                    Add <span className="text-[#FF5A1F]">{formatMoney(remainingForFreeShipping, currency)}</span> for free US shipping
                  </span>
                ) : (
                  <span className="text-emerald-400">Free US shipping unlocked</span>
                )}
                <span className="text-[#A8A298]">{Math.round(shippingProgress)}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#26262C]">
                <motion.div
                  initial={false}
                  animate={{ width: `${shippingProgress}%` }}
                  transition={{ duration: 0.35 }}
                  className={`h-full ${remainingForFreeShipping > 0 ? 'bg-[#FF5A1F]' : 'bg-emerald-400'}`}
                />
              </div>
            </div>

            {/* Error Notice */}
            {error && (
              <div className="mx-5 mt-4 flex items-start gap-2.5 border border-red-500/40 bg-red-500/10 p-3 font-mono text-[11px] text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <div className="flex-1">{error}</div>
                <button
                  type="button"
                  onClick={clearError}
                  className="cursor-pointer text-red-300 hover:text-white"
                  aria-label="Dismiss error"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Line Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center border border-[#26262C] bg-[#121215]">
                    <ShoppingBag className="h-6 w-6 text-[#A8A298]" />
                  </div>
                  <p className="mt-4 font-display text-2xl font-bold text-[#F4F0E8] uppercase">
                    Your cart is empty
                  </p>
                  <p className="mt-2 max-w-xs font-mono text-xs text-[#A8A298]">
                    Pick a piece from the docket to get started. Qualifying items ($20+) pledge $3
                    to reform advocacy.
                  </p>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="mt-6 cursor-pointer bg-[#FF5A1F] px-6 py-2.5 font-mono text-xs font-semibold tracking-[0.14em] text-[#0A0A0B] uppercase hover:bg-[#FF713D]"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#26262C]">
                  {items.map((item) => {
                    const meta = variantMeta[item.variant.id];
                    const title =
                      meta?.productName || item.variant.product?.name || item.variant.name;
                    const img =
                      meta?.imageUrl ||
                      getImageUrl(item.variant.images?.[0] ?? item.variant.product?.images?.[0]);
                    const label =
                      item.variant.attributes?.description ||
                      [meta?.colorName, meta?.sizeName].filter(Boolean).join(', ') ||
                      item.variant.name;
                    const unitVal = item.variant.unitPrice?.value ?? 0;
                    const unitCur = item.variant.unitPrice?.currency ?? currency;

                    return (
                      <li key={item.variant.id} className="flex gap-4 py-4">
                        <div className="h-24 w-20 shrink-0 overflow-hidden border border-[#26262C] bg-[#121215]">
                          {img ? (
                            <img src={img} alt={title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-[#A8A298]">
                              SZ
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-base leading-tight font-semibold text-[#F4F0E8] uppercase">
                              {title}
                            </h3>
                            <span className="font-mono text-xs font-medium text-[#F4F0E8]">
                              {formatMoney(unitVal * item.quantity, unitCur)}
                            </span>
                          </div>

                          <p className="mt-1 font-mono text-[11px] text-[#A8A298]">{label}</p>

                          {isImpactEligible(unitVal) && (
                            <p className="mt-1 font-mono text-[10px] text-[#FF5A1F]">
                              +${(item.quantity * 3).toFixed(2)} {meta?.isTexasSession ? 'LPP/TFDP' : 'LPP'} pledge
                            </p>
                          )}

                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center border border-[#26262C] bg-[#121215]">
                              <button
                                type="button"
                                disabled={isMutating}
                                onClick={() => updateQuantity(item.variant.id, item.quantity - 1)}
                                aria-label="Decrease item quantity"
                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#A8A298] hover:text-[#F4F0E8] disabled:opacity-40"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center font-mono text-xs text-[#F4F0E8]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={isMutating}
                                onClick={() => updateQuantity(item.variant.id, item.quantity + 1)}
                                aria-label="Increase item quantity"
                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#A8A298] hover:text-[#F4F0E8] disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => removeItem(item.variant.id)}
                              aria-label={`Remove ${title}`}
                              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] tracking-[0.1em] text-[#A8A298] uppercase hover:text-red-400 disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Totals & Checkout */}
            {items.length > 0 && (
              <div className="border-t border-[#26262C] bg-[#121215] px-5 py-5">
                {qualifyingImpactTotal > 0 && (
                  <div className="mb-3 flex items-center justify-between border border-[#FF5A1F]/30 bg-[#FF5A1F]/10 px-3 py-2 font-mono text-[11px] text-[#F4F0E8]">
                    <span className="inline-flex items-center gap-1.5">
                      <HeartHandshake className="h-3.5 w-3.5 text-[#FF5A1F]" />
                      Estimated Impact Pledge
                    </span>
                    <span className="font-semibold text-[#FF5A1F]">
                      ${qualifyingImpactTotal.toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between font-mono text-sm">
                  <span className="text-[#A8A298] uppercase">Subtotal</span>
                  <span className="text-lg font-semibold text-[#F4F0E8]">
                    {formatMoney(subtotal, currency)}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-[#A8A298]">
                  Taxes and shipping calculated at secure checkout.
                </p>

                <button
                  type="button"
                  disabled={isMutating || isMockMode || !checkoutUrl}
                  onClick={handleCheckout}
                  className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-[#FF5A1F] font-mono text-xs font-semibold tracking-[0.14em] text-[#0A0A0B] uppercase transition-colors hover:bg-[#FF713D] disabled:cursor-not-allowed disabled:bg-[#26262C] disabled:text-[#A8A298]"
                >
                  {isMockMode ? (
                    'Add Live Token for Checkout'
                  ) : (
                    <>
                      <span>Proceed to Checkout</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>

                <p className="mt-2.5 text-center font-mono text-[10px] text-[#A8A298]">
                  Hosted securely on {getCheckoutDomain()}
                </p>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
