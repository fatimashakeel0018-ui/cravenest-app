import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { OrdersManager } from "@/components/admin/OrdersManager";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  return <OrdersManager initialOrders={(data as Order[]) ?? []} />;
}
