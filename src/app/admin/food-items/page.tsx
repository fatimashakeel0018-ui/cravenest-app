import { createClient } from "@/lib/supabase/server";
import type { FoodCategory, FoodItem, Restaurant } from "@/lib/types";
import { FoodItemsManager } from "@/components/admin/FoodItemsManager";

export const dynamic = "force-dynamic";

export default async function AdminFoodItemsPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const [itemsRes, restRes, catRes] = await Promise.all([
    supabase.from("food_items").select("*").order("created_at", { ascending: false }),
    supabase.from("restaurants").select("id, name").order("name", { ascending: true }),
    supabase.from("food_categories").select("*").order("sort_order", { ascending: true }),
  ]);

  return (
    <FoodItemsManager
      initialItems={(itemsRes.data as FoodItem[]) ?? []}
      restaurants={(restRes.data as Pick<Restaurant, "id" | "name">[]) ?? []}
      categories={(catRes.data as FoodCategory[]) ?? []}
    />
  );
}
