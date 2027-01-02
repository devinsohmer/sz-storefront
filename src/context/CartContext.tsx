import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addCartItems,
  buildCheckoutUrl,
  changeCartItem,
  createCart,
  FourthwallApiError,
  getCart,
  getImageUrl,
  isImpactEligible,
  removeCartItem,
} from '../lib/fourthwall';
import type { Cart, Product, ProductVariant, VariantMeta } from '../types/fourthwall';

const CART_ID_KEY = 'sz_fourthwall_cart_id_v1';
const MOCK_CART_KEY = 'sz_mock_cart_v1';
const VARIANT_META_KEY = 'sz_variant_meta_v1';

interface CartContextValue {
  cart: Cart | null;
  variantMeta: Record<string, VariantMeta>;
  itemCount: number;
  subtotal: number;
  currency: string;
  qualifyingImpactTotal: number;
  lppImpactTotal: number;
  tfdpImpactTotal: number;
  isOpen: boolean;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  checkoutUrl: string | null;
  isMockMode: boolean;
  openCart: () => void;
  closeCart: () => void;
  clearError: () => void;
  addItem: (
    product: Product,
    variant: ProductVariant,
    quantity?: number,
    options?: { openDrawer?: boolean; isTexasSession?: boolean },
  ) => Promise<boolean>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  syncMetaFromProducts: (products: Product[], texasProductIds?: Set<string>) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const readJsonStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const writeJsonStorage = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
};

interface CartProviderProps {
  isMockMode: boolean;
  children: React.ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ isMockMode, children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [variantMeta, setVariantMeta] = useState<Record<string, VariantMeta>>(() =>
    readJsonStorage<Record<string, VariantMeta>>(VARIANT_META_KEY, {}),
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const persistMeta = useCallback((next: Record<string, VariantMeta>) => {
    setVariantMeta(next);
    writeJsonStorage(VARIANT_META_KEY, next);
  }, []);

  const syncMetaFromProducts = useCallback(
    (products: Product[], texasProductIds?: Set<string>) => {
      setVariantMeta((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const product of products) {
          const isTexas = texasProductIds?.has(product.id) ?? false;
          for (const variant of product.variants) {
            const img = getImageUrl(variant.images?.[0] ?? product.images?.[0]);
            const existing = next[variant.id];
            const entry: VariantMeta = {
              productId: product.id,
              productName: product.name,
              productSlug: product.slug,
              imageUrl: img || existing?.imageUrl,
              colorName: variant.attributes?.color?.name ?? existing?.colorName,
              sizeName: variant.attributes?.size?.name ?? existing?.sizeName,
              isTexasSession: isTexas || existing?.isTexasSession,
            };
            if (
              !existing ||
              existing.imageUrl !== entry.imageUrl ||
              existing.productName !== entry.productName ||
              existing.isTexasSession !== entry.isTexasSession
            ) {
              next[variant.id] = entry;
              changed = true;
            }
          }
        }
        if (changed) {
          writeJsonStorage(VARIANT_META_KEY, next);
          return next;
        }
        return prev;
      });
    },
    [],
  );

  // Rehydrate cart on mount or when mode changes
  useEffect(() => {
    let active = true;

    const rehydrate = async () => {
      if (isMockMode) {
        const savedMock = readJsonStorage<Cart | null>(MOCK_CART_KEY, null);
        if (active) setCart(savedMock);
        return;
      }

      const savedCartId = localStorage.getItem(CART_ID_KEY);
      if (!savedCartId) return;

      setIsLoading(true);
      try {
        const liveCart = await getCart(savedCartId);
        if (active) setCart(liveCart);
      } catch {
        localStorage.removeItem(CART_ID_KEY);
        if (active) setCart(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void rehydrate();

    return () => {
      active = false;
    };
  }, [isMockMode]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const clearError = useCallback(() => setError(null), []);

  const addItem = useCallback(
    async (
      product: Product,
      variant: ProductVariant,
      quantity = 1,
      options?: { openDrawer?: boolean; isTexasSession?: boolean },
    ) => {
      setError(null);
      setIsMutating(true);

      const imageUrl = getImageUrl(variant.images?.[0] ?? product.images?.[0]);
      const nextMeta: Record<string, VariantMeta> = {
        ...variantMeta,
        [variant.id]: {
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          imageUrl,
          colorName: variant.attributes?.color?.name,
          sizeName: variant.attributes?.size?.name,
          isTexasSession: options?.isTexasSession ?? variantMeta[variant.id]?.isTexasSession,
        },
      };
      persistMeta(nextMeta);

      try {
        if (isMockMode) {
          setCart((prev) => {
            const base: Cart = prev ?? { id: 'mock-cart-preview', items: [] };
            const existingIdx = base.items.findIndex((item) => item.variant.id === variant.id);
            const items = [...base.items];
            if (existingIdx >= 0) {
              items[existingIdx] = {
                ...items[existingIdx],
                quantity: items[existingIdx].quantity + quantity,
              };
            } else {
              items.push({
                quantity,
                variant: {
                  id: variant.id,
                  name: variant.name,
                  sku: variant.sku,
                  unitPrice: variant.unitPrice,
                  attributes: variant.attributes,
                  images: variant.images ?? product.images.slice(0, 1),
                  product: {
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    images: product.images.slice(0, 1),
                  },
                },
              });
            }
            const updated: Cart = { ...base, items };
            writeJsonStorage(MOCK_CART_KEY, updated);
            return updated;
          });
        } else {
          let updatedCart: Cart;
          if (!cart?.id) {
            updatedCart = await createCart(variant.id, quantity);
            localStorage.setItem(CART_ID_KEY, updatedCart.id);
          } else {
          try {
            updatedCart = await addCartItems(cart.id, variant.id, quantity);
          } catch (addErr) {
            if (addErr instanceof FourthwallApiError && addErr.status === 404) {
              // Expired cart ID: recreate cleanly
              localStorage.removeItem(CART_ID_KEY);
              updatedCart = await createCart(variant.id, quantity);
              localStorage.setItem(CART_ID_KEY, updatedCart.id);
            } else {
              throw addErr;
            }
          }
        }
        setCart(updatedCart);
      }

      if (options?.openDrawer !== false) {
        setIsOpen(true);
      }
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not add item to cart.';
      setError(message);
      return false;
    } finally {
      setIsMutating(false);
    }
    },
    [cart?.id, isMockMode, persistMeta, variantMeta],
  );

  const updateQuantity = useCallback(
    async (variantId: string, quantity: number) => {
      if (!cart) return;
      if (quantity <= 0) {
        await removeItem(variantId);
        return;
      }

      setError(null);
      setIsMutating(true);
      try {
        if (isMockMode) {
          setCart((prev) => {
            if (!prev) return prev;
            const updated: Cart = {
              ...prev,
              items: prev.items.map((item) =>
                item.variant.id === variantId ? { ...item, quantity } : item,
              ),
            };
            writeJsonStorage(MOCK_CART_KEY, updated);
            return updated;
          });
        } else {
          const updatedCart = await changeCartItem(cart.id, variantId, quantity);
          setCart(updatedCart);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not update item quantity.';
        setError(message);
      } finally {
        setIsMutating(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cart, isMockMode],
  );

  const removeItem = useCallback(
    async (variantId: string) => {
      if (!cart) return;
      setError(null);
      setIsMutating(true);
      try {
        if (isMockMode) {
          setCart((prev) => {
            if (!prev) return prev;
            const updated: Cart = {
              ...prev,
              items: prev.items.filter((item) => item.variant.id !== variantId),
            };
            writeJsonStorage(MOCK_CART_KEY, updated);
            return updated;
          });
        } else {
          const updatedCart = await removeCartItem(cart.id, variantId);
          setCart(updatedCart);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not remove item from cart.';
        setError(message);
      } finally {
        setIsMutating(false);
      }
    },
    [cart, isMockMode],
  );

  const itemCount = useMemo(
    () => (cart?.items ?? []).reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const currency = useMemo(
    () => cart?.items?.[0]?.variant?.unitPrice?.currency || 'USD',
    [cart],
  );

  const subtotal = useMemo(
    () =>
      (cart?.items ?? []).reduce(
        (sum, item) => sum + (item.variant?.unitPrice?.value ?? 0) * item.quantity,
        0,
      ),
    [cart],
  );

  const { lppImpactTotal, tfdpImpactTotal, qualifyingImpactTotal } = useMemo(() => {
    let lpp = 0;
    let tfdp = 0;
    for (const item of cart?.items ?? []) {
      const price = item.variant?.unitPrice?.value ?? 0;
      if (!isImpactEligible(price)) continue;
      if (variantMeta[item.variant.id]?.isTexasSession) {
        lpp += item.quantity * 1.5;
        tfdp += item.quantity * 1.5;
      } else {
        lpp += item.quantity * 3;
      }
    }
    return {
      lppImpactTotal: lpp,
      tfdpImpactTotal: tfdp,
      qualifyingImpactTotal: lpp + tfdp,
    };
  }, [cart, variantMeta]);

  const checkoutUrl = useMemo(() => {
    if (!cart?.id || itemCount === 0) return null;
    if (isMockMode) return null;
    return buildCheckoutUrl(cart.id, currency);
  }, [cart?.id, currency, isMockMode, itemCount]);

  const value: CartContextValue = {
    cart,
    variantMeta,
    itemCount,
    subtotal,
    currency,
    qualifyingImpactTotal,
    lppImpactTotal,
    tfdpImpactTotal,
    isOpen,
    isLoading,
    isMutating,
    error,
    checkoutUrl,
    isMockMode,
    openCart,
    closeCart,
    clearError,
    addItem,
    updateQuantity,
    removeItem,
    syncMetaFromProducts,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider.');
  }
  return ctx;
};
