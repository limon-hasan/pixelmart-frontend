"use client";

import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";

interface AdminReviewRow {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyer?: { name?: string; email?: string };
  user?: { name?: string; email?: string };
  product?: { title?: string };
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [reloadTick, setReloadTick] = useState(0);
  const [loadedTick, setLoadedTick] = useState(-1);

  const [moderating, setModerating] = useState<AdminReviewRow | null>(null);
  const [reason, setReason] = useState("");

  const loading = loadedTick !== reloadTick;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/reviews/admin?limit=200",
          "/reviews?limit=200",
        ]);
        if (!cancelled) {
          setReviews(extractArray<AdminReviewRow>(res.data, ["reviews"]));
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

  const handleConfirmRemove = async () => {
    if (!moderating) return;
    if (!reason.trim()) {
      toast.error("Please enter a moderation reason before removing a review.");
      return;
    }

    try {
      await fetchFirstAvailable(
        [`/reviews/admin/${moderating._id}`, `/reviews/${moderating._id}`],
        {
          method: "DELETE",
          body: JSON.stringify({
            moderationReason: reason.trim(),
            reason: reason.trim(),
          }),
        },
      );
      toast.success("Review removed with moderation log.");
      setModerating(null);
      setReason("");
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not remove review.",
      );
    }
  };

  return (
    <DashboardShell
      role="admin"
      title="Review Moderation"
      subtitle="Audit verified buyer reviews and remove entries that violate platform rules."
    >
      {moderating && (
        <div className="mb-6 rounded-sm border border-vermilion bg-surface p-5 shadow-ink-sm">
          <h2 className="font-display text-lg font-bold text-vermilion-dark">
            Remove Review by{" "}
            {moderating.buyer?.name || moderating.user?.name || "Buyer"}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Required: document why this review violates PixelMart guidelines.
          </p>
          <textarea
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Spam links, abusive language, or off-topic solicitation..."
            className="mt-3 w-full rounded-xs border border-rule bg-paper px-3 py-2 text-sm focus:border-ink focus:outline-none"
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => void handleConfirmRemove()}
              className="rounded-xs border border-vermilion bg-vermilion px-4 py-2 font-mono text-xs font-semibold uppercase text-paper"
            >
              Remove Review
            </button>
            <button
              type="button"
              onClick={() => {
                setModerating(null);
                setReason("");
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
            Loading reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-sm text-ink-muted">
            No customer reviews available.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink bg-paper font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Reviewer</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Comment</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {reviews.map((rev) => (
                  <tr key={rev._id} className="hover:bg-sand/40">
                    <td className="px-4 py-3.5 font-semibold text-ink">
                      {rev.buyer?.name || rev.user?.name || "Buyer"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-muted">
                      {rev.product?.title || "Product"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold">
                        <Star className="h-3.5 w-3.5 fill-vermilion text-vermilion" />
                        {rev.rating}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3.5 text-xs text-ink-muted">
                      {rev.comment}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setModerating(rev)}
                        aria-label="Remove violating review"
                        className="rounded-xs border border-rule p-1.5 text-ink-muted hover:border-vermilion hover:text-vermilion"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
