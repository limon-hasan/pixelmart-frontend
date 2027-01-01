"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";

interface SaleRow {
  _id: string;
  orderId?: string;
  orderNumber?: string;
  productTitle?: string;
  product?: { title?: string };
  createdAt: string;
  quantity?: number;
  amount?: number;
  totalAmount?: number;
  grossSale?: number;
  grossAmount?: number;
  price?: number;
  commission?: number;
  platformFee?: number;
  netEarnings?: number;
  sellerEarnings?: number;
}

export default function SellerSalesPage() {
  const [rows, setRows] = useState<SaleRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/orders/seller/me?limit=100&status=paid",
          "/orders/seller",
          "/sellers/sales",
        ]);
        if (!cancelled) {
          setRows(extractArray<SaleRow>(res.data, ["sales", "orders"]));
        }
      } catch {
        if (!cancelled) setRows([]);
      } finally {
        if (!cancelled) setLoaded(true);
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
      title="Sales History"
      subtitle="Paid order items for your digital products with 10% commission breakdown."
    >
      <div className="overflow-hidden rounded-sm border border-ink bg-surface shadow-ink-sm">
        {!loaded ? (
          <div className="p-8 text-center font-mono text-xs text-ink-muted">
            Loading sales...
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-sm text-ink-muted">
            No paid sales recorded for your products yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink bg-paper font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Purchase Date</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Gross Sale</th>
                  <th className="px-4 py-3">Commission (10%)</th>
                  <th className="px-4 py-3">Net Earnings (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {rows.map((row, idx) => {
                  const gross = Number(
                    row.grossSale ??
                      row.grossAmount ??
                      row.totalAmount ??
                      row.amount ??
                      row.price ??
                      0
                  );
                  const commission = Number(
                    row.commission ?? row.platformFee ?? gross * 0.1
                  );
                  const net = Number(
                    row.netEarnings ?? row.sellerEarnings ?? gross * 0.9
                  );
                  return (
                    <tr key={row._id || idx} className="hover:bg-sand/40">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold">
                        {row.orderNumber ||
                          (row.orderId || row._id || "").slice(-8).toUpperCase()}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-ink">
                        {row.productTitle ||
                          row.product?.title ||
                          "Digital Product"}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">
                        {new Date(row.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs">
                        {row.quantity || 1}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs">
                        {formatPrice(gross)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-vermilion">
                        -{formatPrice(commission)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-ink">
                        {formatPrice(net)}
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
