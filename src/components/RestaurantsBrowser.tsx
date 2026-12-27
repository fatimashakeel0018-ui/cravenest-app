"use client";

import { useMemo, useState } from "react";
import { Search, X, SlidersHorizontal, UtensilsCrossed } from "lucide-react";
import type { FoodCategory, Restaurant } from "@/lib/types";
import { RestaurantCard } from "./RestaurantCard";

interface RestaurantsBrowserProps {
  restaurants: Restaurant[];
  categories: FoodCategory[];
  restaurantCategorySlugs: Record<string, string[]>;
  restaurantItemNames: Record<string, string[]>;
  initialQuery?: string;
  initialCategory?: string;
}

type SortKey = "featured" | "rating" | "fastest" | "name";

export function RestaurantsBrowser({
  restaurants,
  categories,
  restaurantCategorySlugs,
  restaurantItemNames,
  initialQuery = "",
  initialCategory = "",
}: RestaurantsBrowserProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<SortKey>("featured");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matches = restaurants.filter((rest) => {
      if (selectedCategory) {
        const slugs = restaurantCategorySlugs[rest.id] ?? [];
        if (!slugs.includes(selectedCategory)) {
          return false;
        }
      }

      if (q) {
        const inRest =
          rest.name.toLowerCase().includes(q) ||
          rest.cuisine_type.toLowerCase().includes(q) ||
          (rest.description ?? "").toLowerCase().includes(q);
        const dishNames = restaurantItemNames[rest.id] ?? [];
        const inDishes = dishNames.some((name) => name.toLowerCase().includes(q));
        if (!inRest && !inDishes) return false;
      }

      return true;
    });

    return [...matches].sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return Number(b.rating_display) - Number(a.rating_display);
        case "fastest":
          return a.delivery_time_min - b.delivery_time_min;
        case "name":
          return a.name.localeCompare(b.name);
        default:
          if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
          return Number(b.rating_display) - Number(a.rating_display);
      }
    });
  }, [restaurants, query, selectedCategory, sortBy, restaurantCategorySlugs, restaurantItemNames]);

  const clearAll = () => {
    setQuery("");
    setSelectedCategory("");
    setSortBy("featured");
  };

  return (
    <div>
      {/* Search & Sort Controls */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by restaurant name, cuisine, or dish..."
            aria-label="Search restaurants and dishes"
            className="w-full rounded-full border border-neutral-border bg-white py-3 pl-11 pr-10 text-sm text-ink shadow-sm focus:border-teal-deep focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted hover:bg-neutral-soft hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-ink-muted shrink-0" />
          <label htmlFor="sort-restaurants" className="text-xs font-semibold text-ink-muted">
            Sort:
          </label>
          <select
            id="sort-restaurants"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="rounded-full border border-neutral-border bg-white px-4 py-2 text-sm font-semibold text-teal-deep focus:border-teal-deep focus:outline-none"
          >
            <option value="featured">Featured First</option>
            <option value="rating">Highest Rated</option>
            <option value="fastest">Fastest Delivery</option>
            <option value="name">Alphabetical (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory("")}
          className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            selectedCategory === ""
              ? "bg-teal-deep text-cream shadow-sm"
              : "border border-neutral-border bg-white text-ink hover:bg-neutral-soft"
          }`}
        >
          All Cuisines
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              selectedCategory === cat.slug
                ? "bg-orange-warm text-teal-deep shadow-sm"
                : "border border-neutral-border bg-white text-ink hover:bg-neutral-soft"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Result Count */}
      <div className="mt-6 flex items-center justify-between text-sm text-ink-muted">
        <p>
          Showing <strong className="text-teal-deep">{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "restaurant" : "restaurants"}
          {query.trim() && (
            <>
              {" "}
              for <strong className="text-teal-deep">&ldquo;{query.trim()}&rdquo;</strong>
            </>
          )}
        </p>
        {(query || selectedCategory) && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-bold text-orange-deep hover:underline"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-neutral-border bg-white p-12 text-center shadow-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-soft text-teal-deep">
            <UtensilsCrossed className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-teal-deep">
            No matching restaurants found
          </h3>
          <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto">
            Try another keyword or clear your selected category to explore all available CraveNest
            kitchens.
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-6 rounded-full bg-teal-deep px-6 py-2.5 text-sm font-bold text-cream hover:bg-teal-soft transition-colors"
          >
            Clear Search &amp; Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      )}
    </div>
  );
}
