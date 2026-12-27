import { Database, KeyRound, Terminal } from "lucide-react";

interface SetupBannerProps {
  compact?: boolean;
}

export function SetupBanner({ compact = false }: SetupBannerProps) {
  if (compact) {
    return (
      <div className="rounded-2xl border border-[#F2CFA8] bg-[#FBE8D3] px-4 py-3 text-sm text-[#6E3B10] flex items-start gap-3">
        <Database className="h-5 w-5 shrink-0 mt-0.5 text-[#8A4B14]" />
        <p>
          <strong>Could not load live menu data from Supabase.</strong> Check that the schema,
          <code className="mx-1 rounded bg-white/70 px-1.5 py-0.5 text-xs font-mono">
            002_api_role_privileges.sql
          </code>
          , and seed data have been run in the Supabase SQL Editor.
        </p>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <div className="rounded-3xl border border-neutral-border bg-white p-8 shadow-soft">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-deep text-orange-warm">
            <Database className="h-6 w-6" />
          </span>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-orange-deep">
              Backend Configuration Needed
            </span>
            <h2 className="font-display text-2xl font-bold text-teal-deep">
              Connect Supabase to launch live CraveNest data
            </h2>
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-muted leading-relaxed">
          CraveNest is built to run directly against a real <strong>Supabase PostgreSQL</strong>{" "}
          database with Auth, Storage, and Row Level Security—no fake placeholder arrays are shown
          in place of live records. Complete these 3 quick steps to connect your project:
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-cream p-4 border border-neutral-border">
            <div className="flex items-center gap-2 font-display font-bold text-teal-deep text-sm">
              <Database className="h-4 w-4 text-orange-deep" />
              1. Run SQL Schema
            </div>
            <p className="mt-2 text-xs text-ink-muted leading-relaxed">
              In Supabase SQL Editor, run{" "}
              <code className="font-mono text-teal-deep">supabase/migrations/001_initial_schema.sql</code>,{" "}
              <code className="font-mono text-teal-deep">002_api_role_privileges.sql</code>, then{" "}
              <code className="font-mono text-teal-deep">supabase/seed.sql</code>. If the schema is
              already installed, run only the 002 migration.
            </p>
          </div>
          <div className="rounded-2xl bg-cream p-4 border border-neutral-border">
            <div className="flex items-center gap-2 font-display font-bold text-teal-deep text-sm">
              <KeyRound className="h-4 w-4 text-orange-deep" />
              2. Add Env Variables
            </div>
            <p className="mt-2 text-xs text-ink-muted leading-relaxed">
              Copy <code className="font-mono text-teal-deep">.env.example</code> to{" "}
              <code className="font-mono text-teal-deep">.env.local</code> and fill in{" "}
              <code className="font-mono text-teal-deep">NEXT_PUBLIC_SUPABASE_URL</code> &amp;{" "}
              <code className="font-mono text-teal-deep">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
            </p>
          </div>
          <div className="rounded-2xl bg-cream p-4 border border-neutral-border">
            <div className="flex items-center gap-2 font-display font-bold text-teal-deep text-sm">
              <Terminal className="h-4 w-4 text-orange-deep" />
              3. Restart Dev Server
            </div>
            <p className="mt-2 text-xs text-ink-muted leading-relaxed">
              Restart <code className="font-mono text-teal-deep">npm run dev</code>, sign up an
              account, then run{" "}
              <code className="font-mono text-teal-deep">supabase/make_admin.sql</code> to unlock
              the Admin Dashboard.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
