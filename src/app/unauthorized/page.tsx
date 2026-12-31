import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="bg-editorial-grid flex min-h-[72vh] items-center justify-center bg-paper px-4 py-16">
      <div className="w-full max-w-lg rounded-sm border border-ink bg-surface p-8 text-center shadow-ink">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm border border-ink bg-vermilion text-paper">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-vermilion">
          403 · Access Restricted
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
          You do not have permission to view this page
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          This route is restricted to a different account role. Sign in with an
          authorized account or return to the marketplace.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-xs border border-ink bg-ink px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
          >
            Return Home
          </Link>
          <Link
            href="/login"
            className="rounded-xs border border-rule bg-paper px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:border-ink"
          >
            Switch Account
          </Link>
        </div>
      </div>
    </div>
  );
}
