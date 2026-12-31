"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-paper px-4 py-16">
      <div className="w-full max-w-lg rounded-sm border border-ink bg-surface p-8 shadow-ink">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-vermilion">
          <AlertTriangle className="h-4 w-4" />
          Runtime Error
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink">
          Something broke on this page
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {error.message ||
            "An unexpected error occurred while loading this route. Try again or return to the homepage."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-xs border border-rule bg-paper px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:border-ink"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
