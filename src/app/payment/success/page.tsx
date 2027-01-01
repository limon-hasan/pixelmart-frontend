"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Download, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useCart } from "@/components/providers/CartProvider";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId =
    searchParams.get("session_id") || searchParams.get("sessionId") || "";
  const orderId = searchParams.get("orderId") || "";
  const { removeFromCart, clearCart } = useCart();

  const [verifiedSession, setVerifiedSession] = useState<string>("");
  const [statusNote, setStatusNote] = useState<string>(
    "Your payment has been confirmed and your digital assets are ready."
  );
  const cartCleanedRef = useRef(false);

  const verifying = Boolean(sessionId) && verifiedSession !== sessionId;

  useEffect(() => {
    if (!cartCleanedRef.current) {
      cartCleanedRef.current = true;
      const pendingId =
        typeof window !== "undefined"
          ? sessionStorage.getItem("pixelmart_pending_product_id")
          : null;
      if (pendingId) {
        removeFromCart(pendingId);
        sessionStorage.removeItem("pixelmart_pending_product_id");
      } else {
        clearCart();
      }
    }

    if (!sessionId) return;

    let cancelled = false;

    const verify = async () => {
      try {
        const res = await apiFetch<Record<string, unknown>>(
          "/orders/verify-session",
          {
            method: "POST",
            body: JSON.stringify({ sessionId }),
          }
        );
        if (!cancelled && res.message) {
          setStatusNote(res.message);
        }
      } catch (err) {
        if (!cancelled && err instanceof Error) {
          setStatusNote(err.message);
        }
      } finally {
        if (!cancelled) setVerifiedSession(sessionId);
      }
    };

    void verify();
    return () => {
      cancelled = true;
    };
  }, [sessionId, clearCart, removeFromCart]);

  return (
    <div className="bg-editorial-grid flex min-h-[72vh] items-center justify-center bg-paper px-4 py-14">
      <div className="w-full max-w-lg rounded-sm border border-ink bg-surface p-8 text-center shadow-ink">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-sm border border-ink bg-acid text-ink">
          {verifying ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : (
            <CheckCircle2 className="h-7 w-7" />
          )}
        </div>

        <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-ink-muted">
          {verifying ? "Verifying Transaction..." : "Payment Confirmed"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
          Thank you for your purchase!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {statusNote}
        </p>

        {(orderId || sessionId) && (
          <div className="mt-5 rounded-xs border border-rule bg-paper px-4 py-2.5 font-mono text-xs text-ink">
            Ref: {(orderId || sessionId).slice(0, 32)}
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/buyer/purchases"
            className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
          >
            <Download className="h-3.5 w-3.5" />
            Go to Downloads
          </Link>
          <Link
            href="/products"
            className="rounded-xs border border-rule bg-paper px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:border-ink"
          >
            Continue Exploring
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh] bg-paper" />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
