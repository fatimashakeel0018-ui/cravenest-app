import Link from "next/link";
import { redirect } from "next/navigation";
import { ReceiptText, ArrowRight, ShoppingBag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Order } from "@/lib/types";
import { SetupBanner } from "@/components/SetupBanner";
import { formatCurrency, formatOrderDate, getStatusBadgeStyle } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MyOrdersPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
        <SetupBanner />
      </div>
    );
  }

  const supabase = await createClient();
  if (!supabase) return <SetupBanner />;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/orders");
  }

  const { data } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const orders = (data as Order[]) ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">
            Order History
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-teal-deep">
            My Orders
          </h1>
        </div>
        <Link
          href="/restaurants"
          className="inline-flex items-center gap-2 rounded-full bg-teal-deep px-5 py-2.5 text-sm font-bold text-cream hover:bg-teal-soft transition-colors"
        >
          Order Again
          <ArrowRight className="h-4 w-4 text-orange-warm" />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[32px] border border-neutral-border bg-white p-12 text-center shadow-card">
          <ShoppingBag className="mx-auto h-12 w-12 text-orange-deep" />
          <h2 className="mt-4 font-display text-xl font-bold text-teal-deep">
            No orders placed yet
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            When you place your first order, it will appear here with live status updates.
          </p>
          <Link
            href="/restaurants"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange-warm px-6 py-3 text-sm font-bold text-teal-deep hover:bg-orange-deep"
          >
            Browse Restaurants
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}/confirmation`}
              className="group block rounded-3xl border border-neutral-border bg-white p-5 sm:p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-orange-warm hover:shadow-soft"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cream text-teal-deep border border-neutral-border">
                    <ReceiptText className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-base font-extrabold text-teal-deep">
                      {order.restaurant_name_snapshot}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {order.order_number} · {formatOrderDate(order.created_at)}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${getStatusBadgeStyle(order.status)}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="mt-4 pt-4 border-t border-neutral-border/70 flex flex-wrap items-center justify-between gap-2 text-sm">
                <p className="text-ink-muted">
                  {(order.order_items ?? [])
                    .slice(0, 3)
                    .map((i) => `${i.quantity}x ${i.item_name_snapshot}`)
                    .join(", ")}
                  {(order.order_items?.length ?? 0) > 3 && "…"}
                </p>
                <span className="font-display text-base font-extrabold text-teal-deep group-hover:text-orange-deep transition-colors">
                  {formatCurrency(order.total_amount)} →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
