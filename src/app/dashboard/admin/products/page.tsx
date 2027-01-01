"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";
import { getCategoryMeta, getSellerMeta } from "@/components/ui/ProductCard";
import type { Product } from "@/types";

const PAGE_SIZE = 8;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [reloadTick, setReloadTick] = useState(0);
  const [loadedTick, setLoadedTick] = useState(-1);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [rejectingProduct, setRejectingProduct] = useState<Product | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");

  const loading = loadedTick !== reloadTick;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/products/admin/all?limit=200",
          "/products/admin?limit=200",
          "/products?limit=200",
        ]);
        if (!cancelled) {
          setProducts(extractArray<Product>(res.data, ["products"]));
        }
      } catch {
        if (!cancelled) setProducts([]);
      } finally {
        if (!cancelled) setLoadedTick(reloadTick);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const filtered = statusFilter
    ? products.filter((p) => p.status === statusFilter)
    : products;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const updateProductStatus = async (
    productId: string,
    status: "approved" | "rejected" | "archived",
    reason?: string,
  ) => {
    try {
      await fetchFirstAvailable(
        [
          `/products/${productId}/status`,
          `/products/admin/${productId}/status`,
          `/products/${productId}`,
        ],
        {
          method: "PATCH",
          body: JSON.stringify({
            status,
            rejectionReason: reason,
          }),
        },
      );
      toast.success(`Product marked as ${status}`);
      setRejectingProduct(null);
      setRejectionReason("");
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update product status.",
      );
    }
  };

  const handleDelete = async (productId: string) => {
    try {
      await apiFetch(`/products/${productId}`, { method: "DELETE" });
      toast.success("Product deleted");
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete product.",
      );
    }
  };

  return (
    <DashboardShell
      role="admin"
      title="Product Moderation"
      subtitle="Approve, reject with feedback, archive, or remove marketplace listings."
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["", "pending", "approved", "rejected", "archived"].map((st) => (
            <button
              key={st || "all"}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`rounded-xs border px-3 py-1.5 font-mono text-xs uppercase ${
                statusFilter === st
                  ? "border-ink bg-ink text-acid"
                  : "border-rule bg-surface text-ink-muted hover:border-ink"
              }`}
            >
              {st || "All"}
            </button>
          ))}
        </div>
      </div>

      {rejectingProduct && (
        <div className="mb-6 rounded-sm border border-vermilion bg-surface p-5 shadow-ink-sm">
          <h2 className="font-display text-lg font-bold text-vermilion-dark">
            Reject: {rejectingProduct.title}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Provide a clear rejection reason so the seller can fix and resubmit.
          </p>
          <textarea
            rows={3}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="e.g. Missing preview screenshots or broken ZIP archive..."
            className="mt-3 w-full rounded-xs border border-rule bg-paper px-3 py-2 text-sm focus:border-ink focus:outline-none"
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (!rejectionReason.trim()) {
                  toast.error("A rejection reason is required.");
                  return;
                }
                void updateProductStatus(
                  rejectingProduct._id,
                  "rejected",
                  rejectionReason.trim(),
                );
              }}
              className="rounded-xs border border-vermilion bg-vermilion px-4 py-2 font-mono text-xs font-semibold uppercase text-paper"
            >
              Confirm Rejection
            </button>
            <button
              type="button"
              onClick={() => {
                setRejectingProduct(null);
                setRejectionReason("");
              }}
              className="rounded-xs border border-rule px-4 py-2 font-mono text-xs uppercase"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-sm border border-ink bg-surface shadow-ink-sm">
        {loading ? (
          <div className="p-8 text-center font-mono text-xs text-ink-muted">
            Loading products...
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-ink bg-paper font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {paginated.map((prod) => {
                    const seller = getSellerMeta(prod);
                    const cat = getCategoryMeta(prod);
                    return (
                      <tr key={prod._id} className="hover:bg-sand/40">
                        <td className="px-4 py-3.5 font-semibold text-ink">
                          {prod.title}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-muted">
                          {seller.storeName}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-muted">
                          {cat.name}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-bold">
                          {formatPrice(prod.discountPrice ?? prod.price)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`rounded-xs border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              prod.status === "approved"
                                ? "border-ink bg-acid text-ink"
                                : prod.status === "rejected"
                                  ? "border-vermilion bg-vermilion/10 text-vermilion-dark"
                                  : "border-rule bg-paper text-ink-muted"
                            }`}
                          >
                            {prod.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">
                          {new Date(prod.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              href={`/products/${prod.slug}`}
                              aria-label="View product"
                              className="rounded-xs border border-rule p-1.5 hover:border-ink"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              title="Approve"
                              onClick={() =>
                                void updateProductStatus(prod._id, "approved")
                              }
                              className="rounded-xs border border-rule p-1.5 text-ink hover:border-ink hover:bg-acid"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Reject with reason"
                              onClick={() => setRejectingProduct(prod)}
                              className="rounded-xs border border-rule p-1.5 text-vermilion hover:border-vermilion"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Archive"
                              onClick={() =>
                                void updateProductStatus(prod._id, "archived")
                              }
                              className="rounded-xs border border-rule p-1.5 text-ink-muted hover:border-ink"
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Delete"
                              onClick={() => void handleDelete(prod._id)}
                              className="rounded-xs border border-rule p-1.5 text-ink-muted hover:border-vermilion hover:text-vermilion"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-rule px-4 py-3 font-mono text-xs">
              <span className="text-ink-muted">
                Page {safePage} of {totalPages} ({filtered.length} products)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xs border border-rule px-2.5 py-1 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-xs border border-rule px-2.5 py-1 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
