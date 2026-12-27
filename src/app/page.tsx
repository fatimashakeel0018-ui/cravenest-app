import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  UtensilsCrossed,
  Flame,
  Leaf,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { FoodCategory, FoodItem, Restaurant } from "@/lib/types";
import { RestaurantCard } from "@/components/RestaurantCard";
import { HeroSearchBar } from "@/components/HeroSearchBar";
import { SetupBanner } from "@/components/SetupBanner";
import { AddToCartButton } from "@/components/AddToCartButton";
import { formatCurrency, getSafeImageUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const configured = isSupabaseConfigured();

  let categories: FoodCategory[] = [];
  let featuredRestaurants: Restaurant[] = [];
  let popularItems: FoodItem[] = [];
  let dbError: string | null = null;

  if (configured) {
    const supabase = await createClient();
    if (supabase) {
      const [catRes, restRes, itemRes] = await Promise.all([
        supabase.from("food_categories").select("*").order("sort_order", { ascending: true }),
        supabase
          .from("restaurants")
          .select("*")
          .eq("is_active", true)
          .eq("is_featured", true)
          .order("rating_display", { ascending: false })
          .limit(6),
        supabase
          .from("food_items")
          .select(
            "*, restaurants!inner(id, name, slug, delivery_fee, delivery_time_min, delivery_time_max, is_active)"
          )
          .eq("is_popular", true)
          .eq("is_available", true)
          .eq("restaurants.is_active", true)
          .limit(6),
      ]);

      if (catRes.error || restRes.error || itemRes.error) {
        dbError = "We couldn't load live menu data right now. Make sure the SQL schema and seed script have been executed in Supabase.";
      } else {
        categories = (catRes.data as FoodCategory[]) ?? [];
        featuredRestaurants = (restRes.data as Restaurant[]) ?? [];
        popularItems = (itemRes.data as FoodItem[]) ?? [];
      }
    }
  }

  return (
    <div className="pb-6">
      {/* Split Editorial Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-cream via-cream to-cream-dark/60 pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="lg:col-span-6 animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-teal-deep shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-orange-deep" />
                Good Food. Happy Moments.
              </span>
              <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] tracking-tight text-teal-deep">
                Warm, crafted meals brought to your{" "}
                <span className="relative inline-block">
                  <span className="relative z-10 text-teal-deep">table</span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1.5 left-0 -z-0 h-3 w-full rounded-full bg-orange-warm/60"
                  />
                </span>
                .
              </h1>
              <p className="mt-5 max-w-lg text-base sm:text-lg text-ink-muted leading-relaxed">
                CraveNest connects you with cozy neighborhood kitchens serving burgers, saffron
                biryanis, wood-fired pizzas, ramen bowls, and sweet treats—ordered effortlessly with
                Cash on Delivery.
              </p>

              <HeroSearchBar />

              <div className="mt-7 flex flex-wrap items-center gap-5 text-xs sm:text-sm font-medium text-ink-muted">
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-soft text-teal-deep">
                    <Clock className="h-3.5 w-3.5" />
                  </span>
                  Avg. 25–35 min delivery
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-soft text-teal-deep">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </span>
                  Simple Cash on Delivery
                </span>
              </div>
            </div>

            {/* Right Curated Editorial Food Collage */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-xl">
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-[36px] bg-orange-warm/25 rotate-2"
                />
                <div className="relative grid grid-cols-12 gap-3 sm:gap-4">
                  <div className="col-span-7 overflow-hidden rounded-[28px] border-4 border-white bg-neutral-soft shadow-float aspect-[4/3]">
                    <img
                      src="/images/rest-spice-hearth.png"
                      alt="Aromatic saffron chicken biryani in a warm copper bowl"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="col-span-5 overflow-hidden rounded-[28px] border-4 border-white bg-neutral-soft shadow-float aspect-[4/5]">
                    <img
                      src="/images/rest-hearth-burger.png"
                      alt="Gourmet double smash burger with golden fries"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="col-span-5 overflow-hidden rounded-[28px] border-4 border-white bg-neutral-soft shadow-float aspect-[4/5] -mt-6 sm:-mt-8">
                    <img
                      src="/images/rest-noodle-nest.png"
                      alt="Glossy sesame chicken ramen bowl in deep teal ceramic"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="col-span-7 overflow-hidden rounded-[28px] border-4 border-white bg-neutral-soft shadow-float aspect-[4/3]">
                    <img
                      src="/images/rest-ember-crust.png"
                      alt="Fresh wood-fired artisan Margherita and pepperoni pizza"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                </div>

                {/* Floating Highlight Chip 1 */}
                <div className="hidden sm:flex absolute -bottom-4 left-1/2 -translate-x-1/2 items-center gap-3 rounded-2xl border border-neutral-border bg-white px-4 py-2.5 shadow-float">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-warm text-teal-deep font-display font-extrabold text-sm">
                    4.8
                  </span>
                  <div>
                    <p className="text-xs font-bold text-teal-deep whitespace-nowrap">Top-Rated Kitchens</p>
                    <p className="text-[11px] text-ink-muted whitespace-nowrap">Freshly prepared to order</p>
                  </div>
                </div>

                {/* Floating Highlight Chip 2 */}
                <div className="hidden sm:flex absolute -top-3 -left-3 items-center gap-2 rounded-full bg-teal-deep px-4 py-2 text-xs font-bold text-cream shadow-float">
                  <Flame className="h-3.5 w-3.5 text-orange-warm" />
                  Hot &amp; Ready Daily
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Setup Banner or DB error if unconfigured */}
      {!configured && <SetupBanner />}
      {configured && dbError && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
          <SetupBanner compact />
        </div>
      )}

      {/* Food Categories */}
      {categories.length > 0 && (
        <section id="categories" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">
                Explore by craving
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-teal-deep">
                Browse Food Categories
              </h2>
            </div>
            <Link
              href="/restaurants"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-teal-deep hover:text-orange-deep transition-colors"
            >
              View all menus
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/restaurants?category=${encodeURIComponent(cat.slug)}`}
                className="group flex flex-col items-center rounded-3xl border border-neutral-border bg-white p-3.5 text-center shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-orange-warm hover:shadow-soft"
              >
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-neutral-soft">
                  <img
                    src={getSafeImageUrl(cat.image_url, "/images/hero-feast.png")}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
                <span className="mt-3 font-display text-sm font-bold text-teal-deep group-hover:text-orange-deep transition-colors">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Restaurants */}
      {featuredRestaurants.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">
                Handpicked kitchens
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-teal-deep">
                Featured Restaurants
              </h2>
            </div>
            <Link
              href="/restaurants"
              className="inline-flex items-center gap-1.5 rounded-full border border-teal-deep/20 bg-white px-4 py-2 text-sm font-semibold text-teal-deep hover:bg-teal-deep hover:text-cream transition-colors"
            >
              All Restaurants
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Dishes */}
      {popularItems.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-20">
          <div className="rounded-[36px] bg-neutral-soft/75 border border-neutral-border px-5 py-10 sm:px-8 sm:py-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">
                  Crowd favorites
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-teal-deep">
                  Popular Food Items
                </h2>
              </div>
              <Link
                href="/restaurants"
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-teal-deep hover:text-orange-deep transition-colors"
              >
                Explore full menu
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {popularItems.map((item) => {
                const rest = item.restaurants;
                if (!rest) return null;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col rounded-3xl border border-neutral-border bg-white overflow-hidden shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft"
                  >
                    <div className="relative h-44 w-full bg-neutral-soft overflow-hidden">
                      <img
                        src={getSafeImageUrl(item.image_url, "/images/hero-feast.png")}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-warm px-2.5 py-1 text-[11px] font-bold text-teal-deep shadow-sm">
                          <Flame className="h-3 w-3" />
                          Popular
                        </span>
                        {item.is_vegetarian && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#DDEFE2] px-2.5 py-1 text-[11px] font-bold text-[#1E5631] shadow-sm">
                            <Leaf className="h-3 w-3" />
                            Veg
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <Link
                        href={`/restaurants/${rest.slug}`}
                        className="text-xs font-semibold text-orange-deep hover:underline"
                      >
                        {rest.name}
                      </Link>
                      <h3 className="mt-0.5 font-display text-base font-bold text-teal-deep">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="mt-1.5 line-clamp-2 text-xs text-ink-muted leading-relaxed">
                          {item.description}
                        </p>
                      )}
                      <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                        <span className="font-display text-lg font-extrabold text-teal-deep">
                          {formatCurrency(item.price)}
                        </span>
                        <AddToCartButton
                          compact
                          restaurant={{
                            id: rest.id,
                            name: rest.name,
                            slug: rest.slug,
                            delivery_fee: Number(rest.delivery_fee),
                            min_order_amount: 0,
                            delivery_time_min: rest.delivery_time_min,
                            delivery_time_max: rest.delivery_time_max,
                          }}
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
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* How CraveNest Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">
            Simple &amp; stress-free
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-teal-deep">
            How CraveNest Works
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: UtensilsCrossed,
              title: "Choose Your Kitchen",
              desc: "Explore curated local restaurants by cuisine, rating, or search straight for your favorite dish.",
            },
            {
              step: "02",
              icon: ShoppingBag,
              title: "Build Your Cart",
              desc: "Add fresh dishes, tweak quantities effortlessly, and review your clear total with zero surprises.",
            },
            {
              step: "03",
              icon: Clock,
              title: "Confirm & Enjoy",
              desc: "Place your Cash on Delivery order, get an instant order number, and track status until it arrives.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-3xl border border-neutral-border bg-white p-7 shadow-card"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-deep text-orange-warm">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="font-display text-3xl font-extrabold text-neutral-border">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-teal-deep">{item.title}</h3>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
