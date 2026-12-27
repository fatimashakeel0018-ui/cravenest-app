"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  User,
  LogOut,
  ShieldCheck,
  ReceiptText,
  ChevronDown,
} from "lucide-react";
import { CraveNestLogo } from "./CraveNestLogo";
import { useCart } from "./CartProvider";
import { useAuth } from "./AuthProvider";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, hydrated } = useCart();
  const { user, profile, isAdmin, signOut } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Hide storefront navbar inside /admin (Admin uses its own dedicated sidebar shell)
  const isAdminArea = pathname.startsWith("/admin");

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  if (isAdminArea) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/restaurants?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/restaurants");
    }
    setMobileOpen(false);
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/restaurants", label: "Restaurants" },
    { href: "/orders", label: "My Orders", authOnly: true },
  ];

  const visibleLinks = navLinks.filter((l) => !l.authOnly || Boolean(user));

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-border/80 bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <CraveNestLogo variant="dark" size="md" />

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {visibleLinks.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-teal-deep text-cream"
                    : "text-ink hover:bg-neutral-soft hover:text-teal-deep"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Quick Search */}
        <form onSubmit={handleSearch} className="hidden lg:flex items-center relative w-64 xl:w-72">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dishes or kitchens..."
            aria-label="Search dishes or restaurants"
            className="w-full rounded-full border border-neutral-border bg-white py-2 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/80 focus:border-teal-deep focus:outline-none focus:ring-2 focus:ring-teal-deep/15 transition-all"
          />
        </form>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/cart"
            aria-label={`Shopping cart with ${hydrated ? totalItems : 0} items`}
            className="relative inline-flex items-center gap-2 rounded-full bg-teal-deep px-3.5 py-2.5 text-sm font-semibold text-cream shadow-sm hover:bg-teal-soft transition-all"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span
              className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-orange-warm px-1.5 text-xs font-extrabold text-teal-deep transition-transform ${
                hydrated && totalItems > 0 ? "scale-100" : "scale-95 opacity-90"
              }`}
            >
              {hydrated ? totalItems : 0}
            </span>
          </Link>

          {/* Desktop Auth */}
          <div className="hidden md:block relative" ref={userMenuRef}>
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-white px-3.5 py-2 text-sm font-semibold text-ink hover:bg-neutral-soft transition-colors"
                  aria-expanded={userMenuOpen}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-soft text-teal-deep">
                    <User className="h-3.5 w-3.5" />
                  </span>
                  <span className="max-w-[110px] truncate">
                    {profile?.full_name?.split(" ")[0] || user.email?.split("@")[0] || "Account"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-ink-muted" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-neutral-border bg-white p-2 shadow-float animate-fade-up">
                    <div className="px-3 py-2 border-b border-neutral-border/70 mb-1">
                      <p className="text-sm font-bold text-teal-deep truncate">
                        {profile?.full_name || "CraveNest Member"}
                      </p>
                      <p className="text-xs text-ink-muted truncate">{user.email}</p>
                    </div>
                    <Link
                      href="/orders"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-neutral-soft transition-colors"
                    >
                      <ReceiptText className="h-4 w-4 text-teal-deep" />
                      My Orders
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-teal-deep hover:bg-neutral-soft transition-colors"
                      >
                        <ShieldCheck className="h-4 w-4 text-orange-deep" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => signOut()}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#922B21] hover:bg-[#F9E0DC] transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Log Out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-teal-deep hover:bg-neutral-soft transition-colors"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full bg-orange-warm px-4 py-2 text-sm font-bold text-teal-deep hover:bg-orange-deep transition-colors shadow-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-full border border-neutral-border bg-white text-teal-deep hover:bg-neutral-soft transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-neutral-border bg-cream px-4 pb-5 pt-4 shadow-soft animate-fade-up">
          <form onSubmit={handleSearch} className="relative mb-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes or restaurants..."
              className="w-full rounded-full border border-neutral-border bg-white py-2.5 pl-10 pr-4 text-sm text-ink focus:border-teal-deep focus:outline-none"
            />
          </form>
          <div className="flex flex-col gap-1.5">
            {visibleLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-ink hover:bg-neutral-soft"
              >
                {link.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-teal-deep bg-neutral-soft"
              >
                <ShieldCheck className="h-4 w-4 text-orange-deep" />
                Admin Dashboard
              </Link>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-border flex flex-col gap-2">
            {user ? (
              <>
                <p className="px-2 text-xs text-ink-muted">
                  Signed in as <strong className="text-ink">{user.email}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#EAC0B9] bg-[#F9E0DC] px-4 py-2.5 text-sm font-semibold text-[#922B21]"
                >
                  <LogOut className="h-4 w-4" />
                  Log Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  className="text-center rounded-full border border-teal-deep px-4 py-2.5 text-sm font-semibold text-teal-deep"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  className="text-center rounded-full bg-orange-warm px-4 py-2.5 text-sm font-bold text-teal-deep"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
