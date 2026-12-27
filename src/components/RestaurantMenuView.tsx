"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Flame, Leaf, ShoppingBag, ArrowRight, UtensilsCrossed } from "lucide-react";
import type { FoodItem, Restaurant } from "@/lib/types";
import { AddToCartButton } from "./AddToCartButton";
import { useCart } from "./CartProvider";
import { formatCurrency, getSafeImageUrl } from "@/lib/format";

interface RestaurantMenuViewProps {
  restaurant: Restaurant;
  items: FoodItem[];
}

export function RestaurantMenuView({ restaurant, items }: RestaurantMenuViewProps) {
  const { totalItems, totalAmount, restaurant: cartRest, hydrated } = useCart();
  const [selectedTab, setSelectedTab] = useState<string>("all");

  const groups = useMemo(() => {
    const map = new Map<string, { label: string; items: FoodItem[] }>();
    for (const item of items) {
      const catName = item.food_categories?.name || "Menu Specialties";
      const catSlug = item.food_categories?.slug || "specialties";
      if (!map.has(catSlug)) {
        map.set(catSlug, { label: catName, items: [] });
      }
      map.get(catSlug)!.items.push(item);
    }
    return Array.from(map.entries()).map(([slug, value]) => ({
      slug,
      label: value.label,
      items: value.items,
    }));
  }, [items]);

  const visibleGroups =
    selectedTab === "all" ? groups : groups.filter((g) => g.slug === selectedTab);

  const restMeta = {
    id: restaurant.id,
    name: restaurant.name,
    slug: restaurant.slug,
    delivery_fee: Number(restaurant.delivery_fee),
    min_order_amount: Number(restaurant.min_order_amount),
    delivery_time_min: restaurant.delivery_time_min,
    delivery_time_max: restaurant.delivery_time_max,
  };

  const showFloatingCart =
    hydrated && totalItems > 0 && cartRest?.id === restaurant.id;

  return (
    <div className={showFloatingCart ? "pb-24" : ""}>
      {/* Sticky Category Tabs */}
      {groups.length > 1 && (
        <div className="sticky top-[74px] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-cream/95 backdrop-blur-md border-b border-neutral-border/60 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedTab("all")}
              className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                selectedTab === "all"
                  ? "bg-teal-deep text-cream"
                  : "border border-neutral-border bg-white text-ink hover:bg-neutral-soft"
              }`}
            >
              All Dishes ({items.length})
            </button>
            {groups.map((g) => (
              <button
                key={g.slug}
                type="button"
                onClick={() => setSelectedTab(g.slug)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  selectedTab === g.slug
                    ? "bg-orange-warm text-teal-deep"
                    : "border border-neutral-border bg-white text-ink hover:bg-neutral-soft"
                }`}
              >
                {g.label} ({g.items.length})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Menu Content */}
      {items.length === 0 ? (
        <div className="rounded-3xl border border-neutral-border bg-white p-12 text-center shadow-card">
          <UtensilsCrossed className="mx-auto h-10 w-10 text-teal-deep/60" />
          <h3 className="mt-4 font-display text-xl font-bold text-teal-deep">
            Menu coming soon
          </h3>
          <p className="mt-2 text-sm text-ink-muted">
            This kitchen hasn&apos;t published any dishes yet. Check back shortly or browse other
            restaurants.
          </p>
        </div>
      ) : (
        <div className="space-y-12">
          {visibleGroups.map((group) => (
            <section key={group.slug}>
              <h2 className="font-display text-2xl font-extrabold text-teal-deep mb-5">
                {group.label}
              </h2>
              <div className="grid gap-5 md:grid-cols-2">
                {group.items.map((item) => (
                  <article
                    key={item.id}
                    className={`flex gap-4 rounded-3xl border border-neutral-border bg-white p-4 shadow-card transition-all duration-200 hover:shadow-soft ${
                      !item.is_available ? "opacity-65" : ""
                    }`}
                  >
                    <div className="relative h-28 w-28 sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded-2xl bg-neutral-soft">
                      <img
                        src={getSafeImageUrl(item.image_url, restaurant.image_url || "/images/hero-feast.png")}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="flex flex-1 flex-col min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        {item.is_popular && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-orange-warm/80 px-2 py-0.5 text-[10px] font-bold text-teal-deep">
                            <Flame className="h-2.5 w-2.5" />
                            Popular
                          </span>
                        )}
                        {item.is_vegetarian && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#DDEFE2] px-2 py-0.5 text-[10px] font-bold text-[#1E5631]">
                            <Leaf className="h-2.5 w-2.5" />
                            Veg
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-teal-deep truncate">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="mt-1 line-clamp-2 text-xs sm:text-sm text-ink-muted leading-relaxed">
                          {item.description}
                        </p>
                      )}
                      <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                        <span className="font-display text-base sm:text-lg font-extrabold text-teal-deep">
                          {formatCurrency(item.price)}
                        </span>
                        <AddToCartButton
                          restaurant={restMeta}
                          item={{
                            id: item.id,
                            name: item.name,
                            price: Number(item.price),
                            image_url: item.image_url,
                            is_available: item.is_available,
                          }}
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Floating View Cart Pill */}
      {showFloatingCart && (
        <div className="fixed bottom-5 left-1/2 z-30 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 animate-fade-up">
          <Link
            href="/cart"
            className="flex items-center justify-between rounded-full bg-teal-deep px-5 py-3.5 text-cream shadow-float hover:bg-teal-soft transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-warm text-teal-deep font-extrabold text-xs">
                {totalItems}
              </span>
              View Cart
            </span>
            <span className="inline-flex items-center gap-2 text-sm font-extrabold">
              {formatCurrency(totalAmount)}
              <ArrowRight className="h-4 w-4 text-orange-warm" />
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
