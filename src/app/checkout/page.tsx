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
import { apiFetch } from "@/lib/api";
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
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleCheckout = async (productId?: string) => {
    const targetItem = productId
      ? items.find((i) => i._id === productId)
      : items[0];

    if (!targetItem) {
      toast.error("Your cart is empty.");
      return;
    }

    setProcessingId(targetItem._id);
    try {
      const res = await apiFetch<CheckoutResponse>("/orders/checkout-session", {
        method: "POST",
        body: JSON.stringify({
          productId: targetItem._id,
        }),
      });

      const data = res.data || {};
      const redirectUrl =
        data.url || data.checkoutUrl || data.sessionUrl || data.gatewayUrl;

      if (typeof window !== "undefined") {
        sessionStorage.setItem("pixelmart_pending_product_id", targetItem._id);
      }

      if (redirectUrl) {
        toast.success(`Redirecting to Stripe for "${targetItem.title}"...`);
        window.location.assign(redirectUrl);
        return;
      }

      if (data.orderId || data.sessionId) {
        if (items.length <= 1) {
          clearCart();
        } else {
          removeFromCart(targetItem._id);
        }
        window.location.assign(`/payment/success?session_id=${encodeURIComponent(
          data.sessionId || ""
        )}&orderId=${encodeURIComponent(data.orderId || "")}`);
        return;
      }

      toast.error("Payment session URL was not returned by the server.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not initiate Stripe checkout."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const firstItem = items[0];
  const firstItemPrice = firstItem
    ? getEffectivePrice(firstItem.price, firstItem.discountPrice)
    : 0;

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
              {items.length > 1 && (
                <div className="rounded-xs border border-ink bg-acid/30 px-4 py-3 text-xs text-ink">
                  Each digital license is processed as an individual verified
                  Stripe checkout. Pay for any item below—remaining items stay
                  in your cart.
                </div>
              )}

              {items.map((item) => {
                const cat = getCategoryMeta(item);
                const seller = getSellerMeta(item);
                const effective = getEffectivePrice(
                  item.price,
                  item.discountPrice
                );
                const isBusy = processingId === item._id;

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

                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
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
                      <div className="flex items-center gap-1.5">
                        {items.length > 1 && (
                          <button
                            type="button"
                            disabled={processingId !== null}
                            onClick={() => void handleCheckout(item._id)}
                            className="inline-flex items-center gap-1 rounded-xs border border-ink bg-ink px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-paper hover:bg-vermilion disabled:opacity-60"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <CreditCard className="h-3 w-3" />
                            )}
                            Pay
                          </button>
                        )}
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
                    <span>
                      {items.length === 1 ? "Final Amount" : "Cart Total"}
                    </span>
                    <span className="font-mono text-2xl text-ink">
                      {formatPrice(finalTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={processingId !== null}
                  onClick={() => void handleCheckout(firstItem?._id)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xs border border-ink bg-vermilion px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-paper shadow-ink-sm transition-colors hover:bg-vermilion-dark disabled:opacity-60"
                >
                  {processingId !== null ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Connecting Stripe...
                    </>
                  ) : items.length === 1 ? (
                    <>
                      <CreditCard className="h-4 w-4" />
                      Pay {formatPrice(finalTotal)} with Stripe
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      Pay {formatPrice(firstItemPrice)} for First Item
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



