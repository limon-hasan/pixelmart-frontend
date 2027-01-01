"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

export default function SellerProfilePage() {
  const [approvedProducts, setApprovedProducts] = useState<Product[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/products/seller/my-products",
          "/products/my-products",
          "/sellers/products",
        ]);
        if (!cancelled) {
          const list = extractArray<Product>(res.data, ["products"]);
          setApprovedProducts(list.filter((p) => p.status === "approved"));
        }
      } catch {
        // Ignore if unavailable
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardShell
      role="seller"
      title="Seller Profile"
      subtitle="Update your creator bio, contact details, and preview your public approved listings."
    >
      <ProfileEditor />

      <div className="mt-8 rounded-sm border border-ink bg-surface p-6 shadow-ink-sm">
        <h2 className="font-display text-xl font-bold text-ink">
          Approved Public Listings ({approvedProducts.length})
        </h2>
        {approvedProducts.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">
            No approved listings published yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {approvedProducts.map((item) => (
              <Link
                key={item._id}
                href={`/products/${item.slug}`}
                className="rounded-xs border border-rule bg-paper p-4 transition-colors hover:border-ink"
              >
                <p className="font-display text-base font-bold text-ink">
                  {item.title}
                </p>
                <p className="mt-1 font-mono text-xs text-ink-muted">
                  {formatPrice(item.discountPrice ?? item.price)} ·{" "}
                  {(item.averageRating || 0).toFixed(1)}★
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
