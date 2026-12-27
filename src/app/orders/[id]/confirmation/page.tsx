import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, MapPin, Phone, Banknote, ArrowRight, ReceiptText } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Order } from "@/lib/types";
import { OrderStatusStepper } from "@/components/OrderStatusStepper";
import { SetupBanner } from "@/components/SetupBanner";
import { formatCurrency, formatOrderDate, getStatusBadgeStyle } from "@/lib/format";

export const dynamic = "force-dynamic";

interface OrderConfirmationPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderConfirmationPage({ params }: OrderConfirmationPageProps) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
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
    redirect(`/login?redirect=/orders/${id}/confirmation`);
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .single();

  if (error || !data) {
    notFound();
  }

  const order = data as Order;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="rounded-[32px] border border-neutral-border bg-white p-6 sm:p-10 shadow-soft animate-fade-up">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DDEFE2] text-[#1E5631]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-orange-deep">
            Good Food. Happy Moments.
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-teal-deep">
            Order Confirmed!
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Thank you, <strong className="text-ink">{order.customer_name}</strong>. Your order from{" "}
            <strong className="text-ink">{order.restaurant_name_snapshot}</strong> has been received.
          </p>

          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-cream border border-neutral-border px-5 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted">
              <ReceiptText className="h-4 w-4 text-teal-deep" />
              Order No:
            </span>
            <span className="font-display text-sm sm:text-base font-extrabold text-teal-deep">
              {order.order_number}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getStatusBadgeStyle(order.status)}`}
            >
              {order.status}
            </span>
          </div>
        </div>

        {/* Status Stepper */}
        <div className="mt-8 rounded-2xl bg-cream/70 border border-neutral-border p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-deep mb-3 text-center">
            Order Status
          </p>
          <OrderStatusStepper status={order.status} />
          <p className="mt-2 text-center text-[11px] text-ink-muted">
            Placed on {formatOrderDate(order.created_at)} · Refresh page for the latest kitchen update
          </p>
        </div>

        {/* Delivery Info */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-neutral-border bg-neutral-soft/45 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-orange-deep" />
              Delivery Address
            </p>
            <p className="mt-2 text-sm font-medium text-ink leading-relaxed">
              {order.delivery_address_snapshot}
            </p>
            {order.delivery_notes && (
              <p className="mt-1.5 text-xs text-ink-muted italic">
                Note: &ldquo;{order.delivery_notes}&rdquo;
              </p>
            )}
          </div>
          <div className="rounded-2xl border border-neutral-border bg-neutral-soft/45 p-4 space-y-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-orange-deep" />
                Contact Phone
              </p>
              <p className="mt-1 text-sm font-medium text-ink">{order.customer_phone}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
                <Banknote className="h-3.5 w-3.5 text-orange-deep" />
                Payment Method
              </p>
              <p className="mt-1 text-sm font-medium text-ink">Cash on Delivery (COD)</p>
            </div>
          </div>
        </div>

        {/* Itemized Receipt */}
        <div className="mt-6 rounded-2xl border border-neutral-border p-5">
          <h2 className="font-display text-lg font-bold text-teal-deep">Order Summary</h2>
          <ul className="mt-4 divide-y divide-neutral-border/70">
            {(order.order_items ?? []).map((item) => (
              <li key={item.id} className="flex items-center justify-between py-2.5 text-sm">
                <span>
                  <strong className="text-teal-deep">{item.quantity}x</strong>{" "}
                  <span className="text-ink">{item.item_name_snapshot}</span>
                </span>
                <span className="font-semibold text-teal-deep tabular-nums">
                  {formatCurrency(item.line_total)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-neutral-border pt-4 text-sm">
            <div className="flex justify-between text-ink-muted">
              <dt>Subtotal</dt>
              <dd className="font-medium text-ink tabular-nums">
                {formatCurrency(order.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between text-ink-muted">
              <dt>Delivery Fee</dt>
              <dd className="font-medium text-ink tabular-nums">
                {Number(order.delivery_fee) === 0 ? "Free" : formatCurrency(order.delivery_fee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-neutral-border pt-2.5 text-base font-extrabold text-teal-deep">
              <dt>Total Payable</dt>
              <dd className="font-display tabular-nums">{formatCurrency(order.total_amount)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/orders"
            className="rounded-full border border-teal-deep px-6 py-3 text-center text-sm font-bold text-teal-deep hover:bg-neutral-soft transition-colors"
          >
            View My Orders
          </Link>
          <Link
            href="/restaurants"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-deep px-6 py-3 text-sm font-bold text-cream hover:bg-teal-soft transition-colors"
          >
            Explore More Food
            <ArrowRight className="h-4 w-4 text-orange-warm" />
          </Link>
        </div>
      </div>
    </div>
  );
}
