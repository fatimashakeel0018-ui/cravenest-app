"use client";

import { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { CraveNestLogo } from "@/components/CraveNestLogo";
import { SetupBanner } from "@/components/SetupBanner";

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/";
  const supabase = useMemo(() => createClient(), []);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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
    setSuccessMsg(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      const safeRedirect = redirectPath.startsWith("/") ? redirectPath : "/";
      router.push(safeRedirect);
      router.refresh();
      return;
    }

    setSuccessMsg(
      "Account created! Please check your email inbox to confirm your account, then log in."
    );
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid overflow-hidden rounded-[36px] border border-neutral-border bg-white shadow-soft md:grid-cols-2">
        <div className="relative hidden md:flex flex-col justify-between bg-teal-deep p-10 text-cream overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-orange-warm/20"
          />
          <CraveNestLogo variant="light" showTagline size="lg" asLink={false} />
          <div className="relative z-10 mt-10">
            <h2 className="font-display text-3xl font-extrabold leading-tight">
              Create your CraveNest table.
            </h2>
            <p className="mt-3 text-sm text-neutral-soft/85 leading-relaxed">
              Save favorite addresses, enjoy effortless Cash on Delivery checkout, and follow every
              meal from kitchen to doorstep.
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border-2 border-white/15 aspect-[16/10]">
              <img
                src="/images/rest-hearth-burger.png"
                alt="Gourmet burger and golden fries"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="p-7 sm:p-10 flex flex-col justify-center">
          <div className="md:hidden mb-6">
            <CraveNestLogo variant="dark" showTagline size="md" asLink={false} />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-teal-deep">
            Join CraveNest
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Already have an account?{" "}
            <Link
              href={`/login${redirectPath !== "/" ? `?redirect=${encodeURIComponent(redirectPath)}` : ""}`}
              className="font-bold text-orange-deep hover:underline"
            >
              Log in here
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

          {successMsg && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#B5DCBF] bg-[#DDEFE2] p-3.5 text-sm text-[#1E5631]">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ayesha Khan"
                  className="w-full rounded-xl border border-neutral-border bg-cream/50 px-4 py-3 text-sm text-ink focus:border-teal-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
                />
              </div>
              <div>
                <label
                  htmlFor="signup-phone"
                  className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
                >
                  Phone (Optional)
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 234 5678"
                  className="w-full rounded-xl border border-neutral-border bg-cream/50 px-4 py-3 text-sm text-ink focus:border-teal-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-deep/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
              >
                Email Address *
              </label>
              <input
                id="signup-email"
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
                htmlFor="signup-password"
                className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
              >
                Password *
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPw ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-orange-warm px-6 py-3.5 text-sm font-extrabold text-teal-deep hover:bg-orange-deep transition-colors disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Loading...</div>}>
      <SignUpForm />
    </Suspense>
  );
}
