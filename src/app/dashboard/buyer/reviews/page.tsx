"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";

interface BuyerReviewItem {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  product?: { _id?: string; title?: string; slug?: string };
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<BuyerReviewItem[]>([]);
  const [reloadTick, setReloadTick] = useState(0);
  const [loadedTick, setLoadedTick] = useState(-1);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const loading = loadedTick !== reloadTick;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/reviews/me", "/reviews/my-reviews",
          "/reviews/my",
        ]);
        if (!cancelled) {
          setReviews(extractArray<BuyerReviewItem>(res.data, ["reviews"]));
        }
      } catch {
        if (!cancelled) setReviews([]);
      } finally {
        if (!cancelled) setLoadedTick(reloadTick);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleUpdate = async (id: string) => {
    if (!editComment.trim()) {
      toast.error("Review comment cannot be empty.");
      return;
    }
    try {
      await apiFetch(`/reviews/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          rating: editRating,
          comment: editComment.trim(),
        }),
      });
      toast.success("Review updated");
      setEditingId(null);
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update review."
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/reviews/${id}`, { method: "DELETE" });
      toast.success("Review deleted");
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete review."
      );
    }
  };

  return (
    <DashboardShell
      role="buyer"
      title="My Reviews"
      subtitle="Manage reviews you submitted for purchased digital assets."
    >
      {loading ? (
        <div className="rounded-sm border border-rule bg-surface p-8 text-center font-mono text-xs text-ink-muted">
          Loading your reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-sm border border-dashed border-rule bg-surface p-12 text-center">
          <p className="font-display text-xl font-bold">
            No reviews submitted yet
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Visit any product you have purchased to leave a verified review.
          </p>
          <Link
            href="/dashboard/buyer/purchases"
            className="mt-4 inline-block rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs uppercase text-paper hover:bg-vermilion"
          >
            View Purchases
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => {
            const isEditing = editingId === rev._id;
            return (
              <div
                key={rev._id}
                className="rounded-sm border border-ink bg-surface p-5 shadow-ink-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={
                        rev.product?.slug
                          ? `/products/${rev.product.slug}`
                          : "/products"
                      }
                      className="font-display text-lg font-bold text-ink hover:text-vermilion"
                    >
                      {rev.product?.title || "Purchased Asset"}
                    </Link>
                    <div className="mt-1 flex items-center gap-1">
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
                      <span className="ml-2 font-mono text-[10px] text-ink-muted">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Edit review"
                        onClick={() => {
                          setEditingId(rev._id);
                          setEditRating(rev.rating);
                          setEditComment(rev.comment);
                        }}
                        className="rounded-xs border border-rule p-1.5 hover:border-ink"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete review"
                        onClick={() => void handleDelete(rev._id)}
                        className="rounded-xs border border-rule p-1.5 text-ink-muted hover:border-vermilion hover:text-vermilion"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-3 border-t border-rule pt-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setEditRating(s)}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              s <= editRating
                                ? "fill-vermilion text-vermilion"
                                : "text-rule"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      className="w-full rounded-xs border border-rule bg-paper px-3 py-2 text-sm focus:border-ink focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleUpdate(rev._id)}
                        className="rounded-xs border border-ink bg-ink px-3 py-1.5 font-mono text-[11px] uppercase text-paper hover:bg-vermilion"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-xs border border-rule px-3 py-1.5 font-mono text-[11px] uppercase"
                      >
                        <X className="h-3 w-3" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-ink-muted">{rev.comment}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}

