"use client";

import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";

interface SellerReviewItem {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyer?: { name?: string };
  user?: { name?: string };
  product?: { _id?: string; title?: string };
}

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<SellerReviewItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedRating, setSelectedRating] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/reviews/seller",
          "/sellers/reviews",
        ]);
        if (!cancelled) {
          setReviews(extractArray<SellerReviewItem>(res.data, ["reviews"]));
        }
      } catch {
        if (!cancelled) setReviews([]);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const productTitles = useMemo(() => {
    return Array.from(
      new Set(reviews.map((r) => r.product?.title).filter(Boolean)),
    ) as string[];
  }, [reviews]);

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      if (selectedProduct && r.product?.title !== selectedProduct) return false;
      if (selectedRating && r.rating !== Number(selectedRating)) return false;
      return true;
    });
  }, [reviews, selectedProduct, selectedRating]);

  return (
    <DashboardShell
      role="seller"
      title="Customer Reviews"
      subtitle="Read verified buyer feedback on your products (read-only)."
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <select
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
          className="rounded-xs border border-rule bg-surface px-3 py-2 text-xs focus:border-ink focus:outline-none"
        >
          <option value="">All Products</option>
          {productTitles.map((title) => (
            <option key={title} value={title}>
              {title}
            </option>
          ))}
        </select>

        <select
          value={selectedRating}
          onChange={(e) => setSelectedRating(e.target.value)}
          className="rounded-xs border border-rule bg-surface px-3 py-2 text-xs focus:border-ink focus:outline-none"
        >
          <option value="">All Ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)}>
              {r} Stars
            </option>
          ))}
        </select>
      </div>

      {!loaded ? (
        <div className="rounded-sm border border-rule bg-surface p-8 text-center font-mono text-xs text-ink-muted">
          Loading reviews...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-sm border border-dashed border-rule bg-surface p-12 text-center text-sm text-ink-muted">
          No matching customer reviews found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((rev) => (
            <div
              key={rev._id}
              className="rounded-sm border border-ink bg-surface p-5 shadow-ink-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-display text-base font-bold text-ink">
                    {rev.product?.title || "Digital Product"}
                  </p>
                  <p className="text-xs text-ink-muted">
                    by {rev.buyer?.name || rev.user?.name || "Verified Buyer"} ·{" "}
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < rev.rating
                          ? "fill-vermilion text-vermilion"
                          : "text-rule"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-3 text-sm text-ink-muted">{rev.comment}</p>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
