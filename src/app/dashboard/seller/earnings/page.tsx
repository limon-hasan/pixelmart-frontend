"use client";

import { useEffect, useMemo, useState } from "react";
import { DollarSign, Percent, Wallet } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";

interface EarningEntry {
  _id: string;
  orderNumber?: string;
  productTitle?: string;
  product?: { title?: string };
  createdAt: string;
  grossSale?: number;
  grossAmount?: number;
  price?: number;
}

export default function SellerEarningsPage() {
  const [entries, setEntries] = useState<EarningEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/payments/seller/me?limit=100",
          "/sellers/earnings",
          "/orders/seller/me?limit=100&status=paid",
          "/orders/seller",
        ]);
        if (!cancelled) {
          setEntries(
            extractArray<EarningEntry>(res.data, [
              "earnings",
              "sales",
              "orders",
            ]),
          );
        }
      } catch {
        if (!cancelled) setEntries([]);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const summary = useMemo(() => {
    const gross = entries.reduce(
      (sum, item) =>
        sum + Number(item.grossSale ?? item.grossAmount ?? item.price ?? 0),
      0,
    );
    const commission = gross * 0.1;
    const net = gross * 0.9;
    return { gross, commission, net };
  }, [entries]);

  return (
    <DashboardShell
      role="seller"
      title="Earnings & Commission"
      subtitle="Transparent 90/10 revenue split calculated from verified paid orders."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Gross Sales",
            value: formatPrice(summary.gross),
            icon: DollarSign,
          },
          {
            label: "Platform Commission (10%)",
            value: formatPrice(summary.commission),
            icon: Percent,
          },
          {
            label: "Estimated Net Earnings (90%)",
            value: formatPrice(summary.net),
            icon: Wallet,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-sm border border-ink bg-surface p-5 shadow-ink-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-vermilion" />
              </div>
              <p className="mt-3 font-mono text-3xl font-extrabold text-ink">
                {loaded ? card.value : "â€”"}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 overflow-hidden rounded-sm border border-ink bg-surface shadow-ink-sm">
        <div className="border-b border-rule px-5 py-4">
          <h2 className="font-display text-lg font-bold">Earnings Ledger</h2>
        </div>
        {entries.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-muted">
            No earnings entries yet. Verified Stripe sales will appear here
            automatically.
          </div>
        ) : (
          <div className="divide-y divide-rule">
            {entries.map((entry, idx) => {
              const gross = Number(
                entry.grossSale ?? entry.grossAmount ?? entry.price ?? 0,
              );
              return (
                <div
                  key={entry._id || idx}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      {entry.productTitle ||
                        entry.product?.title ||
                        "Product Sale"}
                    </p>
                    <p className="font-mono text-[11px] text-ink-muted">
                      {new Date(entry.createdAt).toLocaleDateString()} Â· Gross{" "}
                      {formatPrice(gross)}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-bold text-ink">
                    +{formatPrice(gross * 0.9)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}



