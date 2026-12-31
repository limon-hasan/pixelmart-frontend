"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { useCart } from "@/components/providers/CartProvider";
import { ApiError, apiFetch } from "@/lib/api";
import { formatPrice, getEffectivePrice } from "@/lib/utils";
import { getCategoryMeta, getSellerMeta } from "@/components/ui/ProductCard";

interface CheckoutResponse {
  url?: string;
  checkoutUrl?: string;
  sessionUrl?: string;
  gatewayUrl?: string;
  orderId?: string;
  sessionId?: string;
}

async function initiateCheckoutSession(payload: Record<string, unknown>) {
  const endpoints = [
    "/payments/checkout",
    "/payments/create-checkout-session",
    "/orders/checkout",
    "/orders",
  ];

  let lastError: unknown = null;
  for (const endpoint of endpoints) {
    try {
      return await apiFetch<CheckoutResponse>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 404) {
        lastError = err;
        continue;
      }
      throw err;
    }
  }
  throw lastError ?? new Error("Checkout endpoint could not be reached.");
}

function CheckoutContent() {
  const {
    items,
    subtotal,
    discountTotal,
    finalTotal,
    removeFromCart,
    clearCart,
  } = useCart();
  const [couponCode, setCouponCode] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setProcessing(true);
    try {
      const origin = window.location.origin;
      const res = await initiateCheckoutSession({
        items: items.map((item) => ({
          productId: item._id,
          product: item._id,
          quantity: 1,
        })),
        productIds: items.map((item) => item._id),
        couponCode: couponCode.trim() || undefined,
        successUrl: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}/payment/cancelled`,
      });

      const data = res.data || {};
      const redirectUrl =
        data.url || data.checkoutUrl || data.sessionUrl || data.gatewayUrl;

      if (redirectUrl) {
        toast.success("Redirecting to secure Stripe checkout...");
        window.location.href = redirectUrl;
        return;
      }

      if (data.orderId || data.sessionId) {
        clearCart();
        window.location.href = `/payment/success?orderId=${encodeURIComponent(
          data.orderId || data.sessionId || "",
        )}`;
        return;
      }

      toast.error("Payment session URL was not returned by the server.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not initiate Stripe checkout.",
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-paper text-ink">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-vermilion">
          Secure Checkout
        </p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">
          Order Summary
        </h1>

        {items.length === 0 ? (
          <div className="mt-8 rounded-sm border border-dashed border-ink/40 bg-surface p-14 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-ink-muted" />
            <h2 className="mt-4 font-display text-2xl font-bold text-ink">
              Your cart is empty
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Browse the catalog to add templates, UI kits, fonts, or code
              packages.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
            >
              Explore Products
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Cart Items */}
            <div className="space-y-4 lg:col-span-7">
              {items.map((item) => {
                const cat = getCategoryMeta(item);
                const seller = getSellerMeta(item);
                const effective = getEffectivePrice(
                  item.price,
                  item.discountPrice,
                );
                return (
                  <div
                    key={item._id}
                    className="flex flex-col gap-4 rounded-sm border border-rule bg-surface p-4 sm:flex-row sm:items-center"
                  >
                    <div className="relative h-22 w-full shrink-0 overflow-hidden rounded-xs border border-rule bg-sand sm:w-32">
                      <Image
                        src={item.thumbnail}
                        alt={item.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                        {cat.name}
                      </p>
                      <Link
                        href={`/products/${item.slug}`}
                        className="mt-0.5 block truncate font-display text-lg font-bold text-ink hover:text-vermilion"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-ink-muted">
                        by {seller.storeName} · {item.licenseType} license
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="text-right">
                        <p className="font-mono text-base font-bold text-ink">
                          {formatPrice(effective)}
                        </p>
                        {effective < item.price && (
                          <p className="font-mono text-xs text-ink-muted line-through">
                            {formatPrice(item.price)}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item._id)}
                        className="inline-flex items-center gap-1 rounded-xs border border-rule px-2.5 py-1 font-mono text-[10px] uppercase text-ink-muted hover:border-vermilion hover:text-vermilion"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Payment Summary */}
            <div className="lg:col-span-5">
              <div className="rounded-sm border border-ink bg-surface p-6 shadow-ink">
                <h2 className="font-display text-xl font-bold text-ink">
                  Payment Breakdown
                </h2>

                {/* Optional Coupon */}
                <div className="mt-4">
                  <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    <Tag className="h-3 w-3 text-vermilion" />
                    Promo / Coupon Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) =>
                      setCouponCode(e.target.value.toUpperCase())
                    }
                    placeholder="e.g. LAUNCH20"
                    className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2 font-mono text-xs uppercase text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="mt-5 space-y-2.5 border-y border-rule py-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">
                      Subtotal ({items.length}{" "}
                      {items.length === 1 ? "item" : "items"})
                    </span>
                    <span className="font-mono font-semibold text-ink">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">Applicable Discount</span>
                    <span className="font-mono font-semibold text-vermilion">
                      -{formatPrice(discountTotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-rule pt-3 text-base font-bold">
                    <span>Final Amount</span>
                    <span className="font-mono text-2xl text-ink">
                      {formatPrice(finalTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={processing}
                  onClick={() => void handleCheckout()}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xs border border-ink bg-vermilion px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-paper shadow-ink-sm transition-colors hover:bg-vermilion-dark disabled:opacity-60"
                >
                  {processing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Connecting Stripe...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      Pay {formatPrice(finalTotal)} with Stripe
                    </>
                  )}
                </button>

                <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-ink" />
                  Server-verified Stripe checkout. Downloads unlock immediately
                  in your Buyer Dashboard.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <AuthGuard>
      <CheckoutContent />
    </AuthGuard>
  );
}
