"use client";

import { Plus, Minus } from "lucide-react";
import { useCart } from "./CartProvider";
import type { CartRestaurantMeta } from "@/lib/types";

interface AddToCartButtonProps {
  restaurant: CartRestaurantMeta;
  item: {
    id: string;
    name: string;
    price: number;
    image_url: string | null;
    is_available: boolean;
  };
  compact?: boolean;
}

export function AddToCartButton({ restaurant, item, compact = false }: AddToCartButtonProps) {
  const { addItem, updateQuantity, getItemQuantity, hydrated } = useCart();
  const qty = hydrated ? getItemQuantity(item.id) : 0;

  if (!item.is_available) {
    return (
      <span className="inline-flex items-center justify-center rounded-full bg-neutral-soft px-3.5 py-2 text-xs font-bold text-ink-muted cursor-not-allowed">
        Sold Out
      </span>
    );
  }

  if (qty > 0) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-deep p-1 text-cream shadow-sm">
        <button
          type="button"
          onClick={() => updateQuantity(item.id, qty - 1)}
          aria-label={`Decrease quantity of ${item.name}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-teal-soft text-cream hover:bg-orange-warm hover:text-teal-deep transition-colors"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[20px] text-center text-sm font-bold tabular-nums">{qty}</span>
        <button
          type="button"
          onClick={() => updateQuantity(item.id, qty + 1)}
          aria-label={`Increase quantity of ${item.name}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-orange-warm text-teal-deep hover:bg-orange-deep transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        addItem(restaurant, {
          food_item_id: item.id,
          name: item.name,
          price: Number(item.price),
          image_url: item.image_url,
        })
      }
      className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-orange-warm font-bold text-teal-deep shadow-sm transition-all duration-150 hover:bg-orange-deep active:scale-95 ${
        compact ? "px-3.5 py-1.5 text-xs" : "px-4 py-2 text-sm"
      }`}
    >
      <Plus className="h-4 w-4" />
      Add
    </button>
  );
}
