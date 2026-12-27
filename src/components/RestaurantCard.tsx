import Link from "next/link";
import { Clock, Star, Bike, ArrowUpRight } from "lucide-react";
import type { Restaurant } from "@/lib/types";
import { formatCurrency, getSafeImageUrl } from "@/lib/format";

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const imgSrc = getSafeImageUrl(restaurant.image_url, "/images/hero-feast.png");

  return (
    <Link
      href={`/restaurants/${restaurant.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-neutral-border bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-float focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-warm"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-soft">
        <img
          src={imgSrc}
          alt={restaurant.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-teal-dark/50 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {restaurant.is_featured && (
            <span className="rounded-full bg-orange-warm px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-teal-deep shadow-sm">
              Featured
            </span>
          )}
        </div>

        {/* Rating badge */}
        <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-cream/95 px-2.5 py-1 text-xs font-bold text-teal-deep shadow-sm backdrop-blur-sm">
          <Star className="h-3.5 w-3.5 fill-orange-warm text-orange-warm" />
          {Number(restaurant.rating_display).toFixed(1)}
        </div>

        {/* ETA pill */}
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-teal-deep/90 px-3 py-1 text-xs font-semibold text-cream backdrop-blur-sm">
          <Clock className="h-3.5 w-3.5 text-orange-warm" />
          {restaurant.delivery_time_min}–{restaurant.delivery_time_max} min
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-deep">
              {restaurant.cuisine_type}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-teal-deep group-hover:text-teal-soft transition-colors">
              {restaurant.name}
            </h3>
          </div>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-soft text-teal-deep transition-colors group-hover:bg-orange-warm">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        {restaurant.description && (
          <p className="mt-2 line-clamp-2 text-sm text-ink-muted leading-relaxed">
            {restaurant.description}
          </p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-neutral-border/70 text-xs font-medium text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Bike className="h-4 w-4 text-teal-deep" />
            {Number(restaurant.delivery_fee) === 0 ? (
              <strong className="text-[#1E5631]">Free Delivery</strong>
            ) : (
              <span>{formatCurrency(restaurant.delivery_fee)} delivery</span>
            )}
          </span>
          <span>Min. {formatCurrency(restaurant.min_order_amount)}</span>
        </div>
      </div>
    </Link>
  );
}
