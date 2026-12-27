"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  MapPin,
  ShieldCheck,
  Loader2,
  AlertCircle,
  LogIn,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import type { DeliveryAddress } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { SetupBanner } from "@/components/SetupBanner";

export default function CheckoutPage() {
  const router = useRouter();
  const { restaurant, items, subtotal, deliveryFee, totalAmount, hydrated, clearCart } = useCart();
  const { user, profile, loading: authLoading, configured } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  const [savedAddresses, setSavedAddresses] = useState<DeliveryAddress[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [addressLabel, setAddressLabel] = useState("Home");
  const [saveAddress, setSaveAddress] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (profile?.full_name && !customerName) {
      setCustomerName(profile.full_name);
    }
    if (profile?.phone && !customerPhone) {
      setCustomerPhone(profile.phone);
    }
  }, [profile, customerName, customerPhone]);

  useEffect(() => {
    if (!supabase || !user) return;
    supabase
      .from("delivery_addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => {
        if (data) setSavedAddresses(data as DeliveryAddress[]);
      });
  }, [supabase, user]);

  const applySavedAddress = (addr: DeliveryAddress) => {
    setCustomerName(addr.recipient_name);
    setCustomerPhone(addr.phone);
    setStreetAddress(addr.street_address);
    setArea(addr.area ?? "");
    setCity(addr.city);
    setDeliveryNotes(addr.instructions ?? "");
    setAddressLabel(addr.label);
    setSaveAddress(false);
  };

  if (!configured) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
        <SetupBanner />
      </div>
    );
  }

  if (!hydrated || authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="h-64 rounded-3xl bg-neutral-soft/70 animate-pulse" />
      </div>
    );
  }

  if (items.length === 0 || !restaurant) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="rounded-[32px] border border-neutral-border bg-white p-12 shadow-soft">
          <ShoppingBag className="mx-auto h-12 w-12 text-orange-deep" />
          <h1 className="mt-4 font-display text-2xl font-extrabold text-teal-deep">
            Nothing to check out yet
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Add your favorite dishes to the cart before heading to checkout.
          </p>
          <Link
            href="/restaurants"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-teal-deep px-6 py-3 text-sm font-bold text-cream hover:bg-teal-soft"
          >
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-[32px] border border-neutral-border bg-white p-10 text-center shadow-soft">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-deep text-orange-warm">
            <LogIn className="h-7 w-7" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-teal-deep">
            Sign in to complete your order
          </h1>
          <p className="mt-2 text-sm text-ink-muted leading-relaxed">
            Your cart from <strong className="text-ink">{restaurant.name}</strong> ({items.length}{" "}
            {items.length === 1 ? "item" : "items"}, {formatCurrency(totalAmount)}) is safely saved.
            Log in or create an account to place your order and track its status.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/login?redirect=/checkout"
              className="rounded-full bg-teal-deep px-7 py-3 text-sm font-bold text-cream hover:bg-teal-soft transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/signup?redirect=/checkout"
              className="rounded-full bg-orange-warm px-7 py-3 text-sm font-bold text-teal-deep hover:bg-orange-deep transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMsg(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          street_address: streetAddress,
          area,
          city,
          delivery_notes: deliveryNotes,
          save_address: saveAddress,
          address_label: addressLabel,
          payment_method: "COD",
          restaurant_id: restaurant.id,
          items: items.map((item) => ({
            food_item_id: item.food_item_id,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.details) {
          setFieldErrors(result.details);
        }
        setErrorMsg(result.error || "Could not place your order. Please review your details.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/orders/${result.order.id}/confirmation`);
    } catch {
      setErrorMsg("Network error while submitting your order. Your cart is safe—please retry.");
      setSubmitting(false);
    }
  };

  const renderError = (field: string) => {
    const msgs = fieldErrors[field];
    if (!msgs || msgs.length === 0) return null;
    return <p className="mt-1 text-xs font-medium text-[#922B21]">{msgs[0]}</p>;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/cart"
        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-deep hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Cart
      </Link>
      <h1 className="mt-1 mb-8 font-display text-3xl sm:text-4xl font-extrabold text-teal-deep">
        Checkout
      </h1>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12 items-start" noValidate>
        {/* Left: Form */}
        <div className="lg:col-span-7 space-y-6">
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-[#EAC0B9] bg-[#F9E0DC] p-4 text-sm text-[#922B21]"
            >
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <p className="font-medium">{errorMsg}</p>
            </div>
          )}

          {/* Saved Address Quick Pick */}
          {savedAddresses.length > 0 && (
            <div className="rounded-3xl border border-neutral-border bg-white p-5 shadow-card">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-deep mb-3">
                Quick-fill saved address
              </p>
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-cream px-4 py-2 text-xs font-semibold text-teal-deep hover:border-orange-warm hover:bg-neutral-soft transition-colors"
                  >
                    <MapPin className="h-3.5 w-3.5 text-orange-deep" />
                    {addr.label}: {addr.street_address}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customer & Delivery Details */}
          <div className="rounded-3xl border border-neutral-border bg-white p-6 sm:p-7 shadow-card">
            <h2 className="font-display text-xl font-bold text-teal-deep flex items-center gap-2">
              <MapPin className="h-5 w-5 text-orange-deep" />
              Delivery Details
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="customer_name"
                  className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="customer_name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ayesha Khan"
                  className="w-full rounded-xl border border-neutral-border bg-cream/50 px-4 py-3 text-sm text-ink focus:border-teal-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
                />
                {renderError("customer_name")}
              </div>
              <div>
                <label
                  htmlFor="customer_phone"
                  className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
                >
                  Phone Number *
                </label>
                <input
                  id="customer_phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+1 555 234 5678"
                  className="w-full rounded-xl border border-neutral-border bg-cream/50 px-4 py-3 text-sm text-ink focus:border-teal-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
                />
                {renderError("customer_phone")}
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="street_address"
                className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
              >
                Street Address *
              </label>
              <input
                id="street_address"
                type="text"
                required
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="House 14, Street 6, Maple Residency"
                className="w-full rounded-xl border border-neutral-border bg-cream/50 px-4 py-3 text-sm text-ink focus:border-teal-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
              />
              {renderError("street_address")}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="area"
                  className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
                >
                  Area / Landmark
                </label>
                <input
                  id="area"
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Near Central Park"
                  className="w-full rounded-xl border border-neutral-border bg-cream/50 px-4 py-3 text-sm text-ink focus:border-teal-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
                />
              </div>
              <div>
                <label
                  htmlFor="city"
                  className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
                >
                  City *
                </label>
                <input
                  id="city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore"
                  className="w-full rounded-xl border border-neutral-border bg-cream/50 px-4 py-3 text-sm text-ink focus:border-teal-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
                />
                {renderError("city")}
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="delivery_notes"
                className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
              >
                Delivery Notes (Optional)
              </label>
              <textarea
                id="delivery_notes"
                rows={2}
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="Ring bell twice, leave at reception..."
                className="w-full rounded-xl border border-neutral-border bg-cream/50 px-4 py-3 text-sm text-ink focus:border-teal-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
              <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-border text-teal-deep focus:ring-teal-deep"
                />
                Save this address for future orders
              </label>
              {saveAddress && (
                <select
                  value={addressLabel}
                  onChange={(e) => setAddressLabel(e.target.value)}
                  aria-label="Address label"
                  className="rounded-full border border-neutral-border bg-cream px-3 py-1.5 text-xs font-semibold text-teal-deep"
                >
                  <option value="Home">Home</option>
                  <option value="Office">Office</option>
                  <option value="Other">Other</option>
                </select>
              )}
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-3xl border border-neutral-border bg-white p-6 sm:p-7 shadow-card">
            <h2 className="font-display text-xl font-bold text-teal-deep flex items-center gap-2">
              <Banknote className="h-5 w-5 text-orange-deep" />
              Payment Method
            </h2>
            <label className="mt-4 flex items-start gap-3 rounded-2xl border-2 border-teal-deep bg-cream/60 p-4 cursor-pointer">
              <input
                type="radio"
                name="payment_method"
                value="COD"
                checked
                readOnly
                className="mt-1 h-4 w-4 text-teal-deep accent-teal-deep"
              />
              <div>
                <p className="font-display font-bold text-teal-deep text-sm">
                  Cash on Delivery (COD)
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Pay comfortably in cash when your freshly prepared meal arrives at your door.
                </p>
              </div>
            </label>
            <p className="mt-3 text-[11px] text-ink-muted">
              Online card payments are planned for a future release after the MVP.
            </p>
          </div>
        </div>

        {/* Right: Order Review */}
        <aside className="lg:col-span-5 lg:sticky lg:top-[96px]">
          <div className="rounded-3xl border border-neutral-border bg-neutral-soft/85 p-6 shadow-card">
            <h2 className="font-display text-xl font-bold text-teal-deep">Order Review</h2>
            <p className="mt-1 text-xs font-semibold text-orange-deep">{restaurant.name}</p>

            <ul className="mt-5 space-y-3 divide-y divide-neutral-border/70">
              {items.map((item) => (
                <li key={item.food_item_id} className="flex items-start justify-between gap-3 pt-3 first:pt-0 text-sm">
                  <div className="flex items-start gap-2.5">
                    <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-lg bg-teal-deep px-1.5 text-xs font-bold text-cream">
                      {item.quantity}x
                    </span>
                    <span className="font-medium text-ink">{item.name}</span>
                  </div>
                  <span className="font-bold text-teal-deep tabular-nums shrink-0">
                    {formatCurrency(Number(item.price) * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-6 space-y-2.5 border-t border-neutral-border pt-4 text-sm">
              <div className="flex justify-between text-ink-muted">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-ink tabular-nums">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-ink-muted">
                <dt>Delivery Fee</dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {deliveryFee === 0 ? "Free" : formatCurrency(deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-neutral-border pt-3">
                <dt className="font-display text-base font-bold text-teal-deep">Total Payable</dt>
                <dd className="font-display text-2xl font-extrabold text-teal-deep tabular-nums">
                  {formatCurrency(totalAmount)}
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-orange-warm px-6 py-4 text-sm sm:text-base font-extrabold text-teal-deep shadow-sm transition-all hover:bg-orange-deep disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>Place Order · {formatCurrency(totalAmount)}</>
              )}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-deep" />
              Prices are verified securely on the server before saving.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
