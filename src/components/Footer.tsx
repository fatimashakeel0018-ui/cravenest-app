"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CraveNestLogo } from "./CraveNestLogo";
import { Heart, MapPin, Clock, PhoneCall } from "lucide-react";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 bg-teal-deep text-cream border-t border-teal-soft/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <CraveNestLogo variant="light" showTagline size="lg" />
            <p className="mt-4 max-w-md text-sm text-neutral-soft/85 leading-relaxed">
              Your warm neighborhood food ordering platform. Explore curated local kitchens,
              discover fresh comfort dishes, and enjoy effortless Cash on Delivery straight to your
              table.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-neutral-soft/90">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-orange-warm" />
                Daily 11:00 AM – 11:30 PM
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-orange-warm" />
                Local Partner Kitchens
              </span>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-orange-warm">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-soft/90">
              <li>
                <Link href="/" className="hover:text-orange-warm transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/restaurants" className="hover:text-orange-warm transition-colors">
                  All Restaurants
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-orange-warm transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-orange-warm transition-colors">
                  My Orders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-orange-warm">
              Account &amp; Ops
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-soft/90">
              <li>
                <Link href="/login" className="hover:text-orange-warm transition-colors">
                  Log In
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-orange-warm transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-orange-warm transition-colors">
                  Admin Dashboard
                </Link>
              </li>
              <li className="inline-flex items-center gap-1.5 text-neutral-soft/80 pt-1">
                <PhoneCall className="h-3.5 w-3.5 text-orange-warm" />
                Support: hello@cravenest.local
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-teal-soft/70 pt-6 text-xs text-neutral-soft/75">
          <p>© {new Date().getFullYear()} CraveNest. Good Food. Happy Moments.</p>
          <p className="inline-flex items-center gap-1.5">
            Crafted with <Heart className="h-3.5 w-3.5 fill-orange-warm text-orange-warm" /> for
            comfort food lovers.
          </p>
        </div>
      </div>
    </footer>
  );
}
