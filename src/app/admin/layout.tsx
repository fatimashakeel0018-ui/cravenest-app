import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminShell } from "@/components/AdminShell";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-cream py-12 px-4">
        <SetupBanner />
      </div>
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return <SetupBanner />;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/admin");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-[32px] border border-neutral-border bg-white p-10 text-center shadow-soft">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F9E0DC] text-[#922B21]">
            <ShieldAlert className="h-7 w-7" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-teal-deep">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-ink-muted leading-relaxed">
            Your account does not have administrator permissions. To promote your account during
            setup, run <code className="font-mono text-xs bg-neutral-soft px-1.5 py-0.5 rounded">supabase/make_admin.sql</code> in Supabase SQL Editor.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-teal-deep px-6 py-3 text-sm font-bold text-cream hover:bg-teal-soft"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
