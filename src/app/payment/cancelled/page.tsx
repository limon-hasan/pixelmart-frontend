import Link from "next/link";
import { ArrowLeft, Ban } from "lucide-react";

export default function PaymentCancelledPage() {
  return (
    <div className="bg-editorial-grid flex min-h-[72vh] items-center justify-center bg-paper px-4 py-14">
      <div className="w-full max-w-lg rounded-sm border border-ink bg-surface p-8 text-center shadow-ink">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-sm border border-ink bg-sand text-ink">
          <Ban className="h-7 w-7" />
        </div>
        <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-ink-muted">
          Checkout Cancelled
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
          Your order was not completed
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          You cancelled the payment session. Return to checkout whenever you are
          ready to complete your order.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/checkout"
            className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Cart
          </Link>
          <Link
            href="/products"
            className="rounded-xs border border-rule bg-paper px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:border-ink"
          >
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}
