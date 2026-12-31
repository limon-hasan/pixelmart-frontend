"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Loader2,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { useAuth } from "@/components/providers/AppProviders";
import { ApiError, apiFetch } from "@/lib/api";

async function submitSellerApplication(payload: Record<string, string>) {
  const endpoints = [
    "/sellers/apply",
    "/sellers/application",
    "/users/become-seller",
  ];
  let lastErr: unknown = null;
  for (const ep of endpoints) {
    try {
      return await apiFetch<unknown>(ep, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 404) {
        lastErr = err;
        continue;
      }
      throw err;
    }
  }
  throw lastErr ?? new Error("Seller application endpoint not found.");
}

function BecomeSellerContent() {
  const { user, refreshUser } = useAuth();
  const [storeName, setStoreName] = useState(
    user?.sellerApplication?.storeName || "",
  );
  const [storeDescription, setStoreDescription] = useState("");
  const [expertise, setExpertise] = useState(
    user?.sellerApplication?.expertise || "",
  );
  const [portfolioUrl, setPortfolioUrl] = useState(
    user?.sellerApplication?.portfolioUrl || "",
  );
  const [submitting, setSubmitting] = useState(false);

  if (!user) return null;

  const appStatus = user.sellerApplication?.status || "none";

  if (user.role === "seller" || user.role === "admin") {
    return (
      <div className="bg-editorial-grid flex min-h-[70vh] items-center justify-center bg-paper px-4 py-14">
        <div className="max-w-lg rounded-sm border border-ink bg-surface p-8 text-center shadow-ink">
          <CheckCircle2 className="mx-auto h-10 w-10 text-ink" />
          <h1 className="mt-4 font-display text-3xl font-extrabold text-ink">
            {user.role === "admin"
              ? "Admin Account Active"
              : "You are already an approved Seller!"}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Head directly to your dashboard to manage listings, sales, and
            earnings.
          </p>
          <Link
            href={
              user.role === "admin" ? "/dashboard/admin" : "/dashboard/seller"
            }
            className="mt-6 inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
          >
            Open Dashboard
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!storeName.trim() || !storeDescription.trim()) {
      toast.error("Store name and description are required.");
      return;
    }

    setSubmitting(true);
    try {
      await submitSellerApplication({
        storeName: storeName.trim(),
        storeDescription: storeDescription.trim(),
        description: storeDescription.trim(),
        expertise: expertise.trim() || "Digital Products",
        portfolioUrl: portfolioUrl.trim(),
      });
      await refreshUser();
      toast.success(
        "Seller application submitted! Waiting for Admin approval.",
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit application.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-editorial-grid min-h-[78vh] bg-paper py-12 text-ink">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-sm border border-ink bg-surface p-7 shadow-ink sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-vermilion">
            <Store className="h-4 w-4" />
            Creator Onboarding
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
            Become a PixelMart Seller
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            Publish templates, UI kits, fonts, and source-code bundles. Keep 90%
            net earnings on every verified sale.
          </p>

          {appStatus === "pending" && (
            <div className="mt-6 rounded-sm border border-ink bg-acid/35 p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink">
                <Clock className="h-4 w-4" />
                Application Status: Pending Review
              </div>
              <p className="mt-1.5 text-sm text-ink-muted">
                Your store{" "}
                <span className="font-semibold text-ink">
                  {user.sellerApplication?.storeName}
                </span>{" "}
                is currently being reviewed by our Admin team. Once approved,
                your role automatically upgrades to Seller.
              </p>
            </div>
          )}

          {appStatus === "rejected" && (
            <div className="mt-6 rounded-sm border border-vermilion bg-vermilion/10 p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-vermilion-dark">
                <XCircle className="h-4 w-4" />
                Application Status: Rejected
              </div>
              <p className="mt-1.5 text-sm text-ink-muted">
                Your previous application was not approved. Update your store
                details and portfolio link below to re-apply.
              </p>
            </div>
          )}

          {appStatus !== "pending" && (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Store Name *
                </label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g. Studio Limon"
                  className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Primary Expertise *
                </label>
                <input
                  type="text"
                  required
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                  placeholder="e.g. Next.js Templates, Figma UI Systems, Typography"
                  className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Portfolio / GitHub URL
                </label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://github.com/yourhandle"
                  className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Store Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                  placeholder="Tell buyers and reviewers what kind of digital products you craft..."
                  className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xs border border-ink bg-ink px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-vermilion disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Seller Application
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BecomeSellerPage() {
  return (
    <AuthGuard>
      <BecomeSellerContent />
    </AuthGuard>
  );
}
