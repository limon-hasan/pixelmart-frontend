import Link from "next/link";
import { RotateCcw, XCircle } from "lucide-react";

export default function PaymentFailedPage() {
  return (
    <div className="bg-editorial-grid flex min-h-[72vh] items-center justify-center bg-paper px-4 py-14">
      <div className="w-full max-w-lg rounded-sm border border-ink bg-surface p-8 text-center shadow-ink">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-sm border border-ink bg-vermilion text-paper">
          <XCircle className="h-7 w-7" />
        </div>
        <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-vermilion">
          Payment Failed
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
          We could not process your payment
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          No charge was completed. Your items are still saved in your cart so
          you can try another payment method.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/checkout"
            className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retry Checkout
          </Link>
          <Link
            href="/products"
            className="rounded-xs border border-rule bg-paper px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:border-ink"
          >
            Explore Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
