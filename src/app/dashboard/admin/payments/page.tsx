"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";

interface PaymentRecord {
  _id: string;
  transactionId?: string;
  stripeSessionId?: string;
  order?: { _id?: string; orderNumber?: string } | string;
  buyer?: { name?: string; email?: string };
  user?: { name?: string; email?: string };
  gateway?: string;
  provider?: string;
  amount?: number;
  status?: string;
  validatedAt?: string;
  updatedAt?: string;
  createdAt: string;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/payments/admin?limit=200",
          "/payments?limit=200",
        ]);
        if (!cancelled) {
          setPayments(extractArray<PaymentRecord>(res.data, ["payments"]));
        }
      } catch {
        if (!cancelled) setPayments([]);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const st = (p.status || "").toLowerCase();
      if (statusFilter && st !== statusFilter) return false;
      if (!q) return true;
      const txn = (p.transactionId || p.stripeSessionId || p._id).toLowerCase();
      return txn.includes(q);
    });
  }, [payments, search, statusFilter]);

  return (
    <DashboardShell
      role="admin"
      title="Payment Audit Log"
      subtitle="Verify gateway transactions without exposing sensitive card or billing secrets."
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex flex-1 items-center gap-2 rounded-xs border border-rule bg-surface px-3 py-2 sm:max-w-sm">
          <Search className="h-4 w-4 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Transaction ID..."
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xs border border-rule bg-surface px-3 py-2 font-mono text-xs uppercase focus:border-ink focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="paid">Paid / Succeeded</option>
          <option value="succeeded">Succeeded</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-sm border border-ink bg-surface shadow-ink-sm">
        {!loaded ? (
          <div className="p-8 text-center font-mono text-xs text-ink-muted">
            Loading payments...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-ink-muted">
            No payment transactions found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink bg-paper font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Gateway</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Validated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {filtered.map((p) => {
                  const orderLabel =
                    typeof p.order === "object"
                      ? p.order?.orderNumber ||
                        p.order?._id?.slice(-8).toUpperCase()
                      : (p.order || "—").slice(-8).toUpperCase();
                  return (
                    <tr key={p._id} className="hover:bg-sand/40">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold">
                        {(p.transactionId || p.stripeSessionId || p._id).slice(
                          0,
                          22,
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs">
                        {orderLabel}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        {p.buyer?.email ||
                          p.user?.email ||
                          p.buyer?.name ||
                          "—"}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs uppercase">
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5 text-vermilion" />
                          {p.gateway || p.provider || "Stripe"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-bold">
                        {formatPrice(Number(p.amount || 0))}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-xs border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] uppercase">
                          {p.status || "pending"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">
                        {new Date(
                          p.validatedAt || p.updatedAt || p.createdAt,
                        ).toLocaleDateString()}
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
