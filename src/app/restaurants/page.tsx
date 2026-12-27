import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { FoodCategory, Restaurant } from "@/lib/types";
import { RestaurantsBrowser } from "@/components/RestaurantsBrowser";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

interface RestaurantsPageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default async function RestaurantsPage({ searchParams }: RestaurantsPageProps) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  if (!configured) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <SetupBanner />
      </div>
    );
  }

  const supabase = await createClient();
  let restaurants: Restaurant[] = [];
  let categories: FoodCategory[] = [];
  const restaurantCategorySlugs: Record<string, string[]> = {};
  const restaurantItemNames: Record<string, string[]> = {};

  if (supabase) {
    const [restRes, catRes, itemRes] = await Promise.all([
      supabase
        .from("restaurants")
        .select("*")
        .eq("is_active", true)
        .order("is_featured", { ascending: false })
        .order("rating_display", { ascending: false }),
      supabase.from("food_categories").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("food_items")
        .select("restaurant_id, name, food_categories(slug)"),
    ]);

    restaurants = (restRes.data as Restaurant[]) ?? [];
    categories = (catRes.data as FoodCategory[]) ?? [];

    const rawItems = (itemRes.data ?? []) as unknown as {
      restaurant_id: string;
      name: string;
      food_categories: { slug: string } | { slug: string }[] | null;
    }[];

    for (const item of rawItems) {
      if (!restaurantItemNames[item.restaurant_id]) {
        restaurantItemNames[item.restaurant_id] = [];
      }
      restaurantItemNames[item.restaurant_id].push(item.name);

      const catObj = Array.isArray(item.food_categories)
        ? item.food_categories[0]
        : item.food_categories;
      if (catObj?.slug) {
        if (!restaurantCategorySlugs[item.restaurant_id]) {
          restaurantCategorySlugs[item.restaurant_id] = [];
        }
        if (!restaurantCategorySlugs[item.restaurant_id].includes(catObj.slug)) {
          restaurantCategorySlugs[item.restaurant_id].push(catObj.slug);
        }
      }
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">
          CraveNest Kitchens
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-teal-deep">
          All Restaurants
        </h1>
        <p className="mt-2 text-sm sm:text-base text-ink-muted max-w-2xl">
          Discover comforting local favorites, filter by category, or search straight for the dish
          you&apos;re craving tonight.
        </p>
      </div>

      <RestaurantsBrowser
        restaurants={restaurants}
        categories={categories}
        restaurantCategorySlugs={restaurantCategorySlugs}
        restaurantItemNames={restaurantItemNames}
        initialQuery={params.q ?? ""}
        initialCategory={params.category ?? ""}
      />
    </div>
  );
}
