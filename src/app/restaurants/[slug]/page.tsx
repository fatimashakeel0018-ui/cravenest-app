import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Star, Bike, MapPin, ShoppingBag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { FoodItem, Restaurant } from "@/lib/types";
import { RestaurantMenuView } from "@/components/RestaurantMenuView";
import { SetupBanner } from "@/components/SetupBanner";
import { formatCurrency, getSafeImageUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

interface RestaurantDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function RestaurantDetailPage({ params }: RestaurantDetailPageProps) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <SetupBanner />
      </div>
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return <SetupBanner />;
  }

  const { data: restaurantData, error } = await supabase
    .from("restaurants")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error || !restaurantData) {
    notFound();
  }

  const restaurant = restaurantData as Restaurant;

  const { data: itemsData } = await supabase
    .from("food_items")
    .select("*, food_categories(id, name, slug)")
    .eq("restaurant_id", restaurant.id)
    .order("is_popular", { ascending: false })
    .order("name", { ascending: true });

  const items = (itemsData as FoodItem[]) ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/restaurants"
        className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-teal-deep hover:bg-neutral-soft transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Restaurants
      </Link>

      {/* Restaurant Hero Banner */}
      <div className="relative overflow-hidden rounded-[32px] border border-neutral-border bg-teal-deep shadow-soft mb-8">
        <div className="grid md:grid-cols-12">
          <div className="relative md:col-span-5 aspect-[16/10] md:aspect-auto md:min-h-[280px] bg-teal-dark">
            <img
              src={getSafeImageUrl(restaurant.image_url, "/images/hero-feast.png")}
              alt={restaurant.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="md:col-span-7 flex flex-col justify-center p-6 sm:p-10 text-cream">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-orange-warm px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-teal-deep">
                {restaurant.cuisine_type}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-cream/15 px-3 py-1 text-xs font-bold text-cream">
                <Star className="h-3.5 w-3.5 fill-orange-warm text-orange-warm" />
                {Number(restaurant.rating_display).toFixed(1)} rating
              </span>
            </div>
            <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              {restaurant.name}
            </h1>
            {restaurant.description && (
              <p className="mt-3 max-w-xl text-sm sm:text-base text-neutral-soft/90 leading-relaxed">
                {restaurant.description}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-xs sm:text-sm text-neutral-soft">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-orange-warm" />
                {restaurant.delivery_time_min}–{restaurant.delivery_time_max} min
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Bike className="h-4 w-4 text-orange-warm" />
                {Number(restaurant.delivery_fee) === 0
                  ? "Free Delivery"
                  : `${formatCurrency(restaurant.delivery_fee)} delivery`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShoppingBag className="h-4 w-4 text-orange-warm" />
                Min. {formatCurrency(restaurant.min_order_amount)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-orange-warm" />
                {restaurant.address}
              </span>
            </div>
          </div>
        </div>
      </div>

      <RestaurantMenuView restaurant={restaurant} items={items} />
    </div>
  );
}
