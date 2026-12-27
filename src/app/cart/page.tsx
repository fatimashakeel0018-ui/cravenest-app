"use client";

import Link from "next/link";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Store,
  AlertCircle,
} from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatCurrency, getSafeImageUrl } from "@/lib/format";

export default function CartPage() {
  const {
    restaurant,
    items,
    subtotal,
    deliveryFee,
    totalAmount,
    hydrated,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="h-48 rounded-3xl bg-neutral-soft/70 animate-pulse" />
      </div>
    );
  }

  if (items.length === 0 || !restaurant) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-[32px] border border-neutral-border bg-white p-10 sm:p-14 text-center shadow-soft">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cream text-teal-deep border border-neutral-border">
            <ShoppingBag className="h-8 w-8 text-orange-deep" />
          </div>
          <h1 className="mt-5 font-display text-2xl sm:text-3xl font-extrabold text-teal-deep">
            Your CraveNest cart is empty
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-ink-muted max-w-md mx-auto">
            Looks like you haven&apos;t added any delicious dishes yet. Browse our curated
            neighborhood kitchens to start your order.
          </p>
          <Link
            href="/restaurants"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-teal-deep px-7 py-3.5 text-sm font-bold text-cream hover:bg-teal-soft transition-colors"
          >
            Explore Restaurants
            <ArrowRight className="h-4 w-4 text-orange-warm" />
          </Link>
        </div>
      </div>
    );
  }

  const belowMinimum = subtotal < Number(restaurant.min_order_amount ?? 0);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href={`/restaurants/${restaurant.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-deep hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Add more from {restaurant.name}
          </Link>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-teal-deep">
            Your Shopping Cart
          </h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#EAC0B9] bg-[#F9E0DC]/60 px-4 py-2 text-xs font-bold text-[#922B21] hover:bg-[#F9E0DC] transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left: Items */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between rounded-2xl bg-white border border-neutral-border px-5 py-3.5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-deep text-orange-warm">
                <Store className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Ordering from
                </p>
                <Link
                  href={`/restaurants/${restaurant.slug}`}
                  className="font-display font-bold text-teal-deep hover:underline"
                >
                  {restaurant.name}
                </Link>
              </div>
            </div>
            <span className="text-xs font-semibold text-ink-muted">
              {restaurant.delivery_time_min}–{restaurant.delivery_time_max} min
            </span>
          </div>

          <div className="rounded-3xl border border-neutral-border bg-white divide-y divide-neutral-border/70 shadow-card overflow-hidden">
            {items.map((item) => (
              <div
                key={item.food_item_id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 sm:p-5"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-neutral-soft">
                    <img
                      src={getSafeImageUrl(item.image_url, "/images/hero-feast.png")}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-teal-deep truncate">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {formatCurrency(item.price)} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-cream px-1.5 py-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.food_item_id, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-teal-deep shadow-sm hover:bg-neutral-soft transition-colors"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[24px] text-center text-sm font-bold text-teal-deep tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.food_item_id, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-orange-warm text-teal-deep shadow-sm hover:bg-orange-deep transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="min-w-[74px] text-right font-display text-base font-extrabold text-teal-deep tabular-nums">
                    {formatCurrency(Number(item.price) * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item.food_item_id)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-full p-2 text-ink-muted hover:bg-[#F9E0DC] hover:text-[#922B21] transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-[96px]">
          <div className="rounded-3xl border border-neutral-border bg-neutral-soft/80 p-6 shadow-card">
            <h2 className="font-display text-xl font-bold text-teal-deep">Order Summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between text-ink-muted">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-ink tabular-nums">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between text-ink-muted">
                <dt>Delivery Fee</dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {deliveryFee === 0 ? "Free" : formatCurrency(deliveryFee)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-neutral-border pt-3 text-base">
                <dt className="font-display font-bold text-teal-deep">Total</dt>
                <dd className="font-display text-xl font-extrabold text-teal-deep tabular-nums">
                  {formatCurrency(totalAmount)}
                </dd>
              </div>
            </dl>

            {belowMinimum && (
              <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[#F2CFA8] bg-[#FBE8D3] p-3 text-xs text-[#8A4B14]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>
                  Minimum order is{" "}
                  <strong>{formatCurrency(restaurant.min_order_amount)}</strong>. Add{" "}
                  <strong>{formatCurrency(Number(restaurant.min_order_amount) - subtotal)}</strong>{" "}
                  more to proceed.
                </p>
              </div>
            )}

            <Link
              href={belowMinimum ? "#" : "/checkout"}
              aria-disabled={belowMinimum}
              onClick={(e) => {
                if (belowMinimum) e.preventDefault();
              }}
              className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition-colors ${
                belowMinimum
                  ? "bg-neutral-border text-ink-muted cursor-not-allowed"
                  : "bg-teal-deep text-cream hover:bg-teal-soft shadow-sm"
              }`}
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4 text-orange-warm" />
            </Link>
            <p className="mt-3 text-center text-xs text-ink-muted">
              Cash on Delivery · Taxes included where applicable
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
