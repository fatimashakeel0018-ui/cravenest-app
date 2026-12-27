import { createClient } from "@/lib/supabase/server";
import type { Restaurant } from "@/lib/types";
import { RestaurantsManager } from "@/components/admin/RestaurantsManager";

export const dynamic = "force-dynamic";

export default async function AdminRestaurantsPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("restaurants")
    .select("*")
    .order("created_at", { ascending: false });

  return <RestaurantsManager initialRestaurants={(data as Restaurant[]) ?? []} />;
}
