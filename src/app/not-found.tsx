import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="rounded-[32px] border border-neutral-border bg-white p-12 shadow-soft">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cream text-teal-deep border border-neutral-border">
          <UtensilsCrossed className="h-7 w-7 text-orange-deep" />
        </span>
        <p className="mt-5 font-display text-sm font-bold uppercase tracking-wider text-orange-deep">
          404 · Not Found
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-teal-deep">
          This dish isn&apos;t on our menu
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          The page or restaurant you&apos;re looking for may have moved or been removed.
        </p>
        <Link
          href="/restaurants"
          className="mt-7 inline-flex items-center justify-center rounded-full bg-teal-deep px-7 py-3 text-sm font-bold text-cream hover:bg-teal-soft transition-colors"
        >
          Browse Restaurants
        </Link>
      </div>
    </div>
  );
}
