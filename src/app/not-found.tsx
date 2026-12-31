import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="bg-editorial-grid flex min-h-[72vh] items-center justify-center bg-paper px-4 py-16">
      <div className="w-full max-w-lg rounded-sm border border-ink bg-surface p-8 text-center shadow-ink">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-vermilion">
          Error 404
        </p>
        <h1 className="mt-2 font-display text-6xl font-extrabold tracking-tight text-ink">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          The asset or route you are looking for does not exist or may have been
          moved.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Go Home
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xs border border-rule bg-paper px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:border-ink"
          >
            <Compass className="h-3.5 w-3.5" />
            Explore Products
          </Link>
        </div>
      </div>
    </div>
  );
}
