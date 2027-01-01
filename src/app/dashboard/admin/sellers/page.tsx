"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, XCircle } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";

interface SellerAppRecord {
  _id: string;
  name?: string;
  email?: string;
  user?: { _id?: string; name?: string; email?: string };
  sellerApplication?: {
    storeName?: string;
    storeDescription?: string;
    description?: string;
    expertise?: string;
    portfolioUrl?: string;
    status?: string;
    appliedAt?: string;
  };
  storeName?: string;
  storeDescription?: string;
  expertise?: string;
  portfolioUrl?: string;
  status?: string;
  createdAt?: string;
}

export default function AdminSellerApplicationsPage() {
  const [apps, setApps] = useState<SellerAppRecord[]>([]);
  const [reloadTick, setReloadTick] = useState(0);
  const [loadedTick, setLoadedTick] = useState(-1);

  const loading = loadedTick !== reloadTick;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/sellers/applications",
          "/sellers/admin/applications",
          "/users?sellerStatus=pending",
        ]);
        if (!cancelled) {
          setApps(
            extractArray<SellerAppRecord>(res.data, [
              "applications",
              "sellers",
              "users",
            ]),
          );
        }
      } catch {
        if (!cancelled) setApps([]);
      } finally {
        if (!cancelled) setLoadedTick(reloadTick);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleDecision = async (
    record: SellerAppRecord,
    decision: "approved" | "rejected",
  ) => {
    const id = record.user?._id || record._id;
    const actionWord = decision === "approved" ? "approve" : "reject";
    try {
      await fetchFirstAvailable(
        [
          `/sellers/applications/${id}/${actionWord}`,
          `/sellers/applications/${id}`,
          `/sellers/${id}/${actionWord}`,
        ],
        {
          method: "PATCH",
          body: JSON.stringify({ status: decision, decision }),
        },
      );
      toast.success(
        decision === "approved"
          ? "Seller approved! Role upgraded to Seller."
          : "Seller application rejected.",
      );
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not process application.",
      );
    }
  };

  return (
    <DashboardShell
      role="admin"
      title="Seller Applications"
      subtitle="Review creator onboarding requests. Approving upgrades the Buyer to Seller."
    >
      {loading ? (
        <div className="rounded-sm border border-rule bg-surface p-8 text-center font-mono text-xs text-ink-muted">
          Loading applications...
        </div>
      ) : apps.length === 0 ? (
        <div className="rounded-sm border border-dashed border-rule bg-surface p-12 text-center text-sm text-ink-muted">
          No seller applications found.
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {apps.map((app) => {
            const applicantName = app.name || app.user?.name || "Applicant";
            const applicantEmail = app.email || app.user?.email || "";
            const storeName =
              app.sellerApplication?.storeName ||
              app.storeName ||
              "Untitled Store";
            const desc =
              app.sellerApplication?.storeDescription ||
              app.sellerApplication?.description ||
              app.storeDescription ||
              "No description provided.";
            const expertise =
              app.sellerApplication?.expertise ||
              app.expertise ||
              "Digital Assets";
            const portfolio =
              app.sellerApplication?.portfolioUrl || app.portfolioUrl;
            const status =
              app.sellerApplication?.status || app.status || "pending";

            return (
              <div
                key={app._id}
                className="flex flex-col justify-between rounded-sm border border-ink bg-surface p-6 shadow-ink-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-xl font-bold text-ink">
                        {storeName}
                      </h2>
                      <p className="font-mono text-xs text-ink-muted">
                        {applicantName} · {applicantEmail}
                      </p>
                    </div>
                    <span
                      className={`rounded-xs border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        status === "approved"
                          ? "border-ink bg-acid text-ink"
                          : status === "rejected"
                            ? "border-vermilion bg-vermilion/10 text-vermilion-dark"
                            : "border-rule bg-paper text-ink-muted"
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-ink-muted">{desc}</p>
                  <p className="mt-2 font-mono text-xs text-ink">
                    Expertise: {expertise}
                  </p>
                  {portfolio && (
                    <a
                      href={portfolio}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-vermilion hover:underline"
                    >
                      View Portfolio
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {status === "pending" && (
                  <div className="mt-5 flex gap-2 border-t border-rule pt-4">
                    <button
                      type="button"
                      onClick={() => void handleDecision(app, "approved")}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xs border border-ink bg-ink px-3 py-2 font-mono text-xs font-semibold uppercase text-paper hover:bg-acid hover:text-ink"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve Seller
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDecision(app, "rejected")}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xs border border-vermilion px-3 py-2 font-mono text-xs font-semibold uppercase text-vermilion hover:bg-vermilion hover:text-paper"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
