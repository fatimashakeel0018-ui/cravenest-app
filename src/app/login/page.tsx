"use client";

import { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Eye, EyeOff, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { CraveNestLogo } from "@/components/CraveNestLogo";
import { SetupBanner } from "@/components/SetupBanner";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/";
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!supabase) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <SetupBanner />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError || !data.user) {
      setError(signInError?.message || "Invalid email or password.");
      setLoading(false);
      return;
    }

    const safeRedirect = redirectPath.startsWith("/") ? redirectPath : "/";
    router.push(safeRedirect);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid overflow-hidden rounded-[36px] border border-neutral-border bg-white shadow-soft md:grid-cols-2">
        {/* Brand Visual Panel */}
        <div className="relative hidden md:flex flex-col justify-between bg-teal-deep p-10 text-cream overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-orange-warm/20"
          />
          <CraveNestLogo variant="light" showTagline size="lg" asLink={false} />
          <div className="relative z-10 mt-10">
            <h2 className="font-display text-3xl font-extrabold leading-tight">
              Welcome back to cozy cravings.
            </h2>
            <p className="mt-3 text-sm text-neutral-soft/85 leading-relaxed">
              Sign in to place orders faster, check your live kitchen statuses, and manage your
              saved delivery addresses.
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border-2 border-white/15 aspect-[16/10]">
              <img
                src="/images/hero-feast.png"
                alt="CraveNest warm table spread"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-7 sm:p-10 flex flex-col justify-center">
          <div className="md:hidden mb-6">
            <CraveNestLogo variant="dark" showTagline size="md" asLink={false} />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-teal-deep">
            Log in to CraveNest
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            New here?{" "}
            <Link
              href={`/signup${redirectPath !== "/" ? `?redirect=${encodeURIComponent(redirectPath)}` : ""}`}
              className="font-bold text-orange-deep hover:underline"
            >
              Create an account
            </Link>
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#EAC0B9] bg-[#F9E0DC] p-3.5 text-sm text-[#922B21]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-neutral-border bg-cream/50 px-4 py-3 text-sm text-ink focus:border-teal-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPw ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-neutral-border bg-cream/50 px-4 py-3 pr-11 text-sm text-ink focus:border-teal-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((prev) => !prev)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-teal-deep"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-teal-deep px-6 py-3.5 text-sm font-bold text-cream hover:bg-teal-soft transition-colors disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Log In"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
