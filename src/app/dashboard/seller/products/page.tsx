"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, ExternalLink, PlusCircle, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";
import { getCategoryMeta } from "@/components/ui/ProductCard";
import type { Product } from "@/types";

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [reloadTick, setReloadTick] = useState(0);
  const [loadedTick, setLoadedTick] = useState(-1);

  const [editing, setEditing] = useState<Product | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDiscount, setEditDiscount] = useState("");
  const [saving, setSaving] = useState(false);

  const loading = loadedTick !== reloadTick;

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

  const openEdit = (p: Product) => {
    setEditing(p);
    setEditTitle(p.title);
    setEditPrice(String(p.price));
    setEditDiscount(p.discountPrice ? String(p.discountPrice) : "");
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await apiFetch(`/products/${editing._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: editTitle.trim(),
          price: Number(editPrice),
          discountPrice: editDiscount ? Number(editDiscount) : undefined,
        }),
      });
      toast.success("Product updated! Major edits may require re-approval.");
      setEditing(null);
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update product.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      toast.success("Product deleted / archived");
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete product.",
      );
    }
  };

  return (
    <DashboardShell
      role="seller"
      title="My Products"
      subtitle="Manage your submitted assets, approval statuses, and admin feedback."
    >
      <div className="mb-5 flex justify-end">
        <Link
          href="/dashboard/seller/products/add"
          className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
        >
          <PlusCircle className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {editing && (
        <div className="mb-6 rounded-sm border border-ink bg-surface p-5 shadow-ink-sm">
          <div className="flex items-center justify-between border-b border-rule pb-3">
            <h2 className="font-display text-lg font-bold">
              Edit: {editing.title}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1 text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Product title"
              className="rounded-xs border border-rule bg-paper px-3 py-2 text-sm focus:border-ink focus:outline-none"
            />
            <input
              type="number"
              min="0"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              placeholder="Regular price"
              className="rounded-xs border border-rule bg-paper px-3 py-2 text-sm focus:border-ink focus:outline-none"
            />
            <input
              type="number"
              min="0"
              value={editDiscount}
              onChange={(e) => setEditDiscount(e.target.value)}
              placeholder="Discount price (optional)"
              className="rounded-xs border border-rule bg-paper px-3 py-2 text-sm focus:border-ink focus:outline-none"
            />
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveEdit()}
              className="rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs uppercase text-paper hover:bg-vermilion disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Update"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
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
            Loading your products...
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-sm text-ink-muted">
            You have not submitted any products yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink bg-paper font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Sales</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {products.map((prod) => {
                  const cat = getCategoryMeta(prod);
                  return (
                    <tr key={prod._id} className="hover:bg-sand/40">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-ink">{prod.title}</p>
                        {prod.status === "rejected" && prod.rejectionReason && (
                          <p className="mt-1 rounded-xs bg-vermilion/10 px-2 py-1 text-xs text-vermilion-dark">
                            Rejection reason: {prod.rejectionReason}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted">
                        {cat.name}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-bold">
                        {formatPrice(prod.discountPrice ?? prod.price)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs">
                        {prod.totalSales || 0}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs">
                        {(prod.averageRating || 0).toFixed(1)}★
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
                            onClick={() => openEdit(prod)}
                            aria-label="Edit product"
                            className="rounded-xs border border-rule p-1.5 hover:border-ink"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(prod._id)}
                            aria-label="Delete product"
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
        )}
      </div>
    </DashboardShell>
  );
}
