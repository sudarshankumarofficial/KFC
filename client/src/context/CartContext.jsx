import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fetchConfig, validatePromoRequest } from '../api/catalog.js';
import { useToast } from './ToastContext.jsx';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'kfc_cart_v1';
const MODE_STORAGE_KEY = 'kfc_delivery_mode_v1';
const MAX_QTY_PER_ITEM = 50;

// Used only until the real settings arrive from GET /api/config.
const DEFAULT_SETTINGS = { deliveryFee: 150, freeDeliveryThreshold: 1500 };

function loadStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredMode() {
  return localStorage.getItem(MODE_STORAGE_KEY) === 'pickup' ? 'pickup' : 'delivery';
}

/**
 * Cart state lives on the client (persisted in localStorage) for a fast,
 * guest-friendly experience. Prices are only trusted when the server
 * recalculates the order at checkout.
 */
export function CartProvider({ children }) {
  const { addToast } = useToast();

  const [items, setItems] = useState(loadStoredCart);
  const [mode, setModeState] = useState(loadStoredMode);
  const [promo, setPromo] = useState(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // Keep localStorage in sync so the cart survives page refreshes.
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  }, [mode]);

  // Delivery fee / free delivery threshold come from the server.
  useEffect(() => {
    let active = true;
    fetchConfig()
      .then((config) => {
        if (active) {
          setSettings({
            deliveryFee: config.deliveryFee,
            freeDeliveryThreshold: config.freeDeliveryThreshold,
          });
        }
      })
      .catch(() => {
        // Keep defaults if the API isn't reachable yet.
      });
    return () => {
      active = false;
    };
  }, []);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const setMode = useCallback((nextMode) => setModeState(nextMode === 'pickup' ? 'pickup' : 'delivery'), []);

  const addItem = useCallback(
    (product, qty = 1) => {
      setItems((current) => {
        const id = product._id;
        const existing = current.find((item) => item.product._id === id);
        if (existing) {
          const nextQty = Math.min(MAX_QTY_PER_ITEM, existing.qty + qty);
          if (nextQty === existing.qty) {
            addToast('Maximum quantity reached for this item', 'info');
          }
          return current.map((item) =>
            item.product._id === id ? { ...item, qty: nextQty } : item
          );
        }
        return [
          ...current,
          {
            product: {
              _id: product._id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              image: product.image,
            },
            qty: Math.min(MAX_QTY_PER_ITEM, qty),
          },
        ];
      });
      addToast(`${product.name} added to your bucket`);
      setCartOpen(true);
    },
    [addToast]
  );

  const setQty = useCallback((productId, qty) => {
    setItems((current) => {
      if (qty <= 0) return current.filter((item) => item.product._id !== productId);
      const clamped = Math.min(MAX_QTY_PER_ITEM, qty);
      return current.map((item) =>
        item.product._id === productId ? { ...item, qty: clamped } : item
      );
    });
  }, []);

  const removeItem = useCallback(
    (productId) => {
      setItems((current) => current.filter((item) => item.product._id !== productId));
    },
    []
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setPromo(null);
  }, []);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.qty, 0),
    [items]
  );

  const promoRef = useRef(promo);
  promoRef.current = promo;

  // If the cart changes after a promo was applied, re-check it against the new subtotal.
  useEffect(() => {
    const current = promoRef.current;
    if (!current) return undefined;
    let cancelled = false;
    validatePromoRequest(current.code, subtotal)
      .then((fresh) => {
        if (!cancelled) {
          setPromo((previous) =>
            previous && previous.code === current.code ? fresh : previous
          );
        }
      })
      .catch((error) => {
        if (cancelled) return;
        setPromo(null);
        addToast(
          error?.response?.data?.message || 'Promo code was removed from your cart',
          'info'
        );
      });
    return () => {
      cancelled = true;
    };
  }, [subtotal, addToast]);

  const applyPromo = useCallback(
    async (code) => {
      const applied = await validatePromoRequest(code, subtotal);
      setPromo(applied);
      addToast(`Promo ${applied.code} applied`);
      return applied;
    },
    [subtotal, addToast]
  );

  const removePromo = useCallback(() => setPromo(null), []);

  const discount = promo?.discount || 0;
  const deliveryFee =
    mode === 'pickup' || subtotal - discount >= settings.freeDeliveryThreshold
      ? 0
      : settings.deliveryFee;
  const total = Math.max(0, subtotal - discount) + deliveryFee;
  const cartCount = items.reduce((sum, item) => sum + item.qty, 0);

  const value = useMemo(
    () => ({
      items,
      mode,
      setMode,
      promo,
      settings,
      subtotal,
      discount,
      deliveryFee,
      total,
      cartCount,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      setQty,
      removeItem,
      clearCart,
      applyPromo,
      removePromo,
    }),
    [
      items,
      mode,
      setMode,
      promo,
      settings,
      subtotal,
      discount,
      deliveryFee,
      total,
      cartCount,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      setQty,
      removeItem,
      clearCart,
      applyPromo,
      removePromo,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
