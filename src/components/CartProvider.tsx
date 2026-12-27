"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import type { CartItem, CartRestaurantMeta, CartState } from "@/lib/types";
import { AlertTriangle, X } from "lucide-react";

const STORAGE_KEY = "cravenest_cart_v1";

interface PendingAddition {
  restaurant: CartRestaurantMeta;
  item: Omit<CartItem, "quantity">;
}

interface CartContextValue {
  restaurant: CartRestaurantMeta | null;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  hydrated: boolean;
  addItem: (restaurant: CartRestaurantMeta, item: Omit<CartItem, "quantity">) => void;
  updateQuantity: (foodItemId: string, quantity: number) => void;
  removeItem: (foodItemId: string) => void;
  clearCart: () => void;
  getItemQuantity: (foodItemId: string) => number;
}

const CartContext = createContext<CartContextValue | null>(null);

const EMPTY_CART: CartState = { restaurant: null, items: [] };

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState>(EMPTY_CART);
  const [hydrated, setHydrated] = useState(false);
  const [pendingSwitch, setPendingSwitch] = useState<PendingAddition | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartState;
        if (parsed && Array.isArray(parsed.items)) {
          setCart({
            restaurant: parsed.restaurant ?? null,
            items: parsed.items.filter(
              (item) =>
                item &&
                typeof item.food_item_id === "string" &&
                typeof item.quantity === "number" &&
                item.quantity > 0
            ),
          });
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart, hydrated]);

  const applyAdd = useCallback(
    (restaurant: CartRestaurantMeta, item: Omit<CartItem, "quantity">, replace = false) => {
      setCart((prev) => {
        if (replace || !prev.restaurant || prev.items.length === 0) {
          return {
            restaurant,
            items: [{ ...item, quantity: 1 }],
          };
        }
        const existingIndex = prev.items.findIndex((i) => i.food_item_id === item.food_item_id);
        if (existingIndex >= 0) {
          const updated = [...prev.items];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: Math.min(50, updated[existingIndex].quantity + 1),
          };
          return { restaurant, items: updated };
        }
        return {
          restaurant,
          items: [...prev.items, { ...item, quantity: 1 }],
        };
      });
    },
    []
  );

  const addItem = useCallback(
    (restaurant: CartRestaurantMeta, item: Omit<CartItem, "quantity">) => {
      if (cart.restaurant && cart.items.length > 0 && cart.restaurant.id !== restaurant.id) {
        setPendingSwitch({ restaurant, item });
        return;
      }
      applyAdd(restaurant, item, false);
    },
    [cart.restaurant, cart.items.length, applyAdd]
  );

  const updateQuantity = useCallback((foodItemId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        const remaining = prev.items.filter((i) => i.food_item_id !== foodItemId);
        return remaining.length === 0 ? EMPTY_CART : { ...prev, items: remaining };
      }
      return {
        ...prev,
        items: prev.items.map((i) =>
          i.food_item_id === foodItemId ? { ...i, quantity: Math.min(50, quantity) } : i
        ),
      };
    });
  }, []);

  const removeItem = useCallback((foodItemId: string) => {
    setCart((prev) => {
      const remaining = prev.items.filter((i) => i.food_item_id !== foodItemId);
      return remaining.length === 0 ? EMPTY_CART : { ...prev, items: remaining };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart(EMPTY_CART);
  }, []);

  const getItemQuantity = useCallback(
    (foodItemId: string) => {
      return cart.items.find((i) => i.food_item_id === foodItemId)?.quantity ?? 0;
    },
    [cart.items]
  );

  const totalItems = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.quantity, 0),
    [cart.items]
  );

  const subtotal = useMemo(
    () => Number(cart.items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0).toFixed(2)),
    [cart.items]
  );

  const deliveryFee = cart.items.length > 0 ? Number(cart.restaurant?.delivery_fee ?? 0) : 0;
  const totalAmount = Number((subtotal + deliveryFee).toFixed(2));

  const value = useMemo(
    () => ({
      restaurant: cart.restaurant,
      items: cart.items,
      totalItems,
      subtotal,
      deliveryFee,
      totalAmount,
      hydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    }),
    [
      cart.restaurant,
      cart.items,
      totalItems,
      subtotal,
      deliveryFee,
      totalAmount,
      hydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {pendingSwitch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-teal-dark/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="switch-cart-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-cream border border-neutral-border p-6 shadow-float animate-fade-up">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FBE8D3] text-[#8A4B14]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setPendingSwitch(null)}
                className="rounded-full p-1.5 text-ink-muted hover:bg-neutral-soft hover:text-ink transition-colors"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 id="switch-cart-title" className="mt-4 font-display text-xl font-bold text-teal-deep">
              Start a new cart?
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Your cart currently has items from{" "}
              <strong className="text-ink">{cart.restaurant?.name}</strong>. Adding{" "}
              <strong className="text-ink">{pendingSwitch.item.name}</strong> from{" "}
              <strong className="text-ink">{pendingSwitch.restaurant.name}</strong> will replace
              your current cart so delivery fees stay accurate.
            </p>
            <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setPendingSwitch(null)}
                className="flex-1 rounded-full border border-neutral-border bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-neutral-soft transition-colors"
              >
                Keep Current Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  applyAdd(pendingSwitch.restaurant, pendingSwitch.item, true);
                  setPendingSwitch(null);
                }}
                className="flex-1 rounded-full bg-teal-deep px-5 py-2.5 text-sm font-semibold text-cream hover:bg-teal-soft transition-colors"
              >
                Replace Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
