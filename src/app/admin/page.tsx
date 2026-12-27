import Link from "next/link";
import {
  ClipboardList,
  Clock,
  Store,
  UtensilsCrossed,
  ArrowRight,
  Plus,
  DollarSign,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { formatCurrency, formatOrderDate, getStatusBadgeStyle } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const [ordersRes, pendingRes, restRes, itemsRes, recentRes, revenueRes] = await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "Pending"),
    supabase.from("restaurants").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("food_items").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(8),
    supabase.from("orders").select("total_amount, status").neq("status", "Cancelled"),
  ]);

  const totalOrders = ordersRes.count ?? 0;
  const pendingOrders = pendingRes.count ?? 0;
  const activeRestaurants = restRes.count ?? 0;
  const totalMenuItems = itemsRes.count ?? 0;
  const recentOrders = (recentRes.data as Order[]) ?? [];
  const totalRevenue = ((revenueRes.data ?? []) as { total_amount: number }[]).reduce(
    (sum, o) => sum + Number(o.total_amount ?? 0),
    0
  );

  const kpis = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ClipboardList,
      accent: "bg-teal-deep text-orange-warm",
    },
    {
      label: "Pending Orders",
      value: pendingOrders,
      icon: Clock,
      accent: "bg-orange-warm text-teal-deep",
    },
    {
      label: "Active Restaurants",
      value: activeRestaurants,
      icon: Store,
      accent: "bg-[#DCEBE9] text-teal-deep",
    },
    {
      label: "Menu Items",
      value: totalMenuItems,
      icon: UtensilsCrossed,
      accent: "bg-[#DDEFE2] text-[#1E5631]",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">
            Overview
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-teal-deep">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage CraveNest restaurants, menus, and incoming customer orders in real time.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/restaurants"
            className="inline-flex items-center gap-1.5 rounded-full bg-teal-deep px-4 py-2.5 text-xs sm:text-sm font-bold text-cream hover:bg-teal-soft transition-colors"
          >
            <Plus className="h-4 w-4 text-orange-warm" />
            Manage Restaurants
          </Link>
          <Link
            href="/admin/food-items"
            className="inline-flex items-center gap-1.5 rounded-full bg-orange-warm px-4 py-2.5 text-xs sm:text-sm font-bold text-teal-deep hover:bg-orange-deep transition-colors"
          >
            <Plus className="h-4 w-4" />
            Manage Menu
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-3xl border border-neutral-border bg-white p-6 shadow-card flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {kpi.label}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-teal-deep tabular-nums">
                  {kpi.value}
                </p>
              </div>
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${kpi.accent}`}>
                <Icon className="h-6 w-6" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Revenue Highlight Strip */}
      <div className="rounded-3xl bg-teal-deep p-6 text-cream shadow-soft flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-warm text-teal-deep">
            <DollarSign className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-soft/80">
              Gross Order Value (Excl. Cancelled)
            </p>
            <p className="font-display text-3xl font-extrabold tabular-nums">
              {formatCurrency(totalRevenue)}
            </p>
          </div>
        </div>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-sm font-bold text-teal-deep hover:bg-orange-warm transition-colors"
        >
          Process Orders
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-3xl border border-neutral-border bg-white shadow-card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-border/70">
          <h2 className="font-display text-lg font-bold text-teal-deep">Recent Orders</h2>
          <Link
            href="/admin/orders"
            className="text-xs font-bold text-orange-deep hover:underline inline-flex items-center gap-1"
          >
            View All Orders
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-muted">
            No customer orders yet. Place a test order from the storefront to see it appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-soft/60 text-xs font-bold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-6 py-3.5">Order #</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">Restaurant</th>
                  <th className="px-6 py-3.5">Total</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border/60">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream/60 transition-colors">
                    <td className="px-6 py-4 font-display font-bold text-teal-deep">
                      {order.order_number}
                    </td>
                    <td className="px-6 py-4 text-ink">{order.customer_name}</td>
                    <td className="px-6 py-4 text-ink-muted">{order.restaurant_name_snapshot}</td>
                    <td className="px-6 py-4 font-bold text-teal-deep tabular-nums">
                      {formatCurrency(order.total_amount)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${getStatusBadgeStyle(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-ink-muted whitespace-nowrap">
                      {formatOrderDate(order.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
