"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";

export function HeroSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/restaurants?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/restaurants");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-7 flex w-full max-w-xl flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-3xl sm:rounded-full border border-neutral-border bg-white p-2 shadow-soft"
    >
      <div className="relative flex-1 flex items-center">
        <Search className="pointer-events-none ml-3.5 h-5 w-5 text-ink-muted shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search biryani, smash burgers, pizza..."
          aria-label="Search food or restaurants"
          className="w-full bg-transparent px-3 py-2.5 text-sm sm:text-[15px] text-ink placeholder:text-ink-muted/80 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-deep px-6 py-3 text-sm font-bold text-cream hover:bg-teal-soft transition-colors whitespace-nowrap"
      >
        Find Food
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
