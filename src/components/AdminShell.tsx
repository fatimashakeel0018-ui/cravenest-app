"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Store,
  UtensilsCrossed,
  ClipboardList,
  ArrowLeft,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { CraveNestLogo } from "./CraveNestLogo";
import { useAuth } from "./AuthProvider";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/restaurants", label: "Restaurants", icon: Store },
  { href: "/admin/food-items", label: "Food Items", icon: UtensilsCrossed },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile, user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col bg-teal-deep text-cream">
      <div className="flex h-[74px] items-center justify-between px-5 border-b border-teal-soft/60">
        <CraveNestLogo variant="light" size="sm" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-neutral-soft hover:bg-teal-soft"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-3">
        <span className="inline-flex items-center rounded-full bg-orange-warm/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-warm">
          Admin Console
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Admin navigation">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                active
                  ? "bg-orange-warm text-teal-deep shadow-sm"
                  : "text-neutral-soft/90 hover:bg-teal-soft hover:text-cream"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-teal-soft/60 p-4 space-y-2">
        <div className="px-2 pb-1">
          <p className="text-xs font-bold text-cream truncate">
            {profile?.full_name || "Administrator"}
          </p>
          <p className="text-[11px] text-neutral-soft/75 truncate">{user?.email}</p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-neutral-soft hover:bg-teal-soft transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-orange-warm" />
          Back to Storefront
        </Link>
        <button
          type="button"
          onClick={() => signOut()}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#F9E0DC] hover:bg-[#922B21]/40 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Log Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-cream">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-float">{navContent}</div>
          <div
            className="flex-1 bg-teal-dark/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-neutral-border bg-white/95 backdrop-blur-md px-4 sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-border text-teal-deep hover:bg-neutral-soft"
            aria-label="Open admin menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-sm font-extrabold text-teal-deep">
            CraveNest Admin
          </span>
          <Link href="/" className="text-xs font-bold text-orange-deep">
            Store
          </Link>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</div>
      </div>
    </div>
  );
}
