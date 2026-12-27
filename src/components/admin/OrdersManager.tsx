"use client";

import { useState, useMemo } from "react";
import { Search, Eye, X, MapPin, Phone, Banknote, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";
import { formatCurrency, formatOrderDate, getStatusBadgeStyle } from "@/lib/format";

interface OrdersManagerProps {
  initialOrders: Order[];
}

export function OrdersManager({ initialOrders }: OrdersManagerProps) {
  const supabase = useMemo(() => createClient(), []);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (q) {
        const hay = `${order.order_number} ${order.customer_name} ${order.restaurant_name_snapshot}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    if (!supabase) return;
    setUpdatingId(orderId);
    const { data, error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId)
      .select("status, updated_at")
      .single();

    if (error) {
      showToast(`Failed to update status: ${error.message}`);
      setUpdatingId(null);
      return;
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: data.status as OrderStatus, updated_at: data.updated_at } : o
      )
    );
    setSelectedOrder((prev) =>
      prev && prev.id === orderId
        ? { ...prev, status: data.status as OrderStatus, updated_at: data.updated_at }
        : prev
    );
    setUpdatingId(null);
    showToast(`Order status updated to "${newStatus}".`);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">Fulfillment</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-teal-deep">
          Order Management
        </h1>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#B5DCBF] bg-[#DDEFE2] px-4 py-3 text-sm font-semibold text-[#1E5631]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {["All", ...ORDER_STATUSES].map((status) => {
          const count =
            status === "All"
              ? orders.length
              : orders.filter((o) => o.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                statusFilter === status
                  ? "bg-teal-deep text-cream shadow-sm"
                  : "border border-neutral-border bg-white text-ink hover:bg-neutral-soft"
              }`}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order #, customer, or restaurant..."
          className="w-full rounded-full border border-neutral-border bg-white py-2.5 pl-10 pr-4 text-sm focus:border-teal-deep focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-neutral-border bg-white shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-soft/60 text-xs font-bold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-5 py-3.5">Order #</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Restaurant</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-border/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-ink-muted">
                    No orders found for this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-cream/50 transition-colors">
                    <td className="px-5 py-4 font-display font-bold text-teal-deep whitespace-nowrap">
                      {order.order_number}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ink">{order.customer_name}</p>
                      <p className="text-xs text-ink-muted">{order.customer_phone}</p>
                    </td>
                    <td className="px-5 py-4 text-ink-muted whitespace-nowrap">
                      {order.restaurant_name_snapshot}
                    </td>
                    <td className="px-5 py-4 font-display font-extrabold text-teal-deep tabular-nums">
                      {formatCurrency(order.total_amount)}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        aria-label={`Update status for ${order.order_number}`}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className={`rounded-full border px-3 py-1.5 text-xs font-bold focus:outline-none cursor-pointer disabled:opacity-60 ${getStatusBadgeStyle(order.status)}`}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-white text-ink font-medium">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-muted whitespace-nowrap">
                      {formatOrderDate(order.created_at)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-1 rounded-full border border-neutral-border bg-white px-3 py-1.5 text-xs font-bold text-teal-deep hover:bg-neutral-soft"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-teal-dark/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md h-full bg-cream overflow-y-auto shadow-float p-6 flex flex-col">
            <div className="flex items-start justify-between pb-4 border-b border-neutral-border">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">
                  Order Details
                </p>
                <h2 className="font-display text-2xl font-extrabold text-teal-deep">
                  {selectedOrder.order_number}
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  {formatOrderDate(selectedOrder.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-full p-2 text-ink-muted hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 flex-1">
              <div className="rounded-2xl border border-neutral-border bg-white p-4">
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                  Update Order Status
                </label>
                <select
                  value={selectedOrder.status}
                  disabled={updatingId === selectedOrder.id}
                  onChange={(e) =>
                    handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)
                  }
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-bold ${getStatusBadgeStyle(selectedOrder.status)}`}
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s} className="bg-white text-ink">
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-2xl border border-neutral-border bg-white p-4 space-y-3 text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Customer &amp; Delivery
                </p>
                <p className="font-display font-bold text-teal-deep">
                  {selectedOrder.customer_name}
                </p>
                <p className="flex items-center gap-2 text-ink-muted">
                  <Phone className="h-4 w-4 text-orange-deep shrink-0" />
                  {selectedOrder.customer_phone}
                </p>
                <p className="flex items-start gap-2 text-ink-muted">
                  <MapPin className="h-4 w-4 text-orange-deep shrink-0 mt-0.5" />
                  <span>{selectedOrder.delivery_address_snapshot}</span>
                </p>
                {selectedOrder.delivery_notes && (
                  <p className="rounded-xl bg-cream p-2.5 text-xs italic text-ink-muted">
                    &ldquo;{selectedOrder.delivery_notes}&rdquo;
                  </p>
                )}
                <p className="flex items-center gap-2 text-ink-muted">
                  <Banknote className="h-4 w-4 text-orange-deep shrink-0" />
                  Cash on Delivery (COD)
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-border bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-3">
                  Items · {selectedOrder.restaurant_name_snapshot}
                </p>
                <ul className="divide-y divide-neutral-border/70 text-sm">
                  {(selectedOrder.order_items ?? []).map((item) => (
                    <li key={item.id} className="flex justify-between py-2">
                      <span>
                        <strong className="text-teal-deep">{item.quantity}x</strong>{" "}
                        {item.item_name_snapshot}
                      </span>
                      <span className="font-bold text-teal-deep tabular-nums">
                        {formatCurrency(item.line_total)}
                      </span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-4 space-y-1.5 border-t border-neutral-border pt-3 text-sm">
                  <div className="flex justify-between text-ink-muted">
                    <dt>Subtotal</dt>
                    <dd>{formatCurrency(selectedOrder.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <dt>Delivery Fee</dt>
                    <dd>{formatCurrency(selectedOrder.delivery_fee)}</dd>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-neutral-border font-display text-base font-extrabold text-teal-deep">
                    <dt>Total</dt>
                    <dd>{formatCurrency(selectedOrder.total_amount)}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
