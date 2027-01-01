"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";

interface OrderItem {
  product?: { _id?: string; title?: string; slug?: string } | string;
  productId?: string;
  title?: string;
  price?: number;
}

interface OrderRecord {
  _id: string;
  orderNumber?: string;
  createdAt: string;
  items?: OrderItem[];
  product?: { _id?: string; title?: string; slug?: string } | string;
  productTitle?: string;
  amount?: number;
  totalAmount?: number;
  finalAmount?: number;
  paymentStatus?: string;
  orderStatus?: string;
  status?: string;
}

export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/orders/my-orders?status=all&limit=100",
          "/orders/my-orders",
          "/orders/my",
        ]);
        if (!cancelled) {
          setOrders(extractArray<OrderRecord>(res.data, ["orders"]));
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(
            err instanceof Error ? err.message : "Could not load purchases."
          );
        }
      } finally {
        if (!cancelled) setLoaded(true);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDownload = async (orderId: string, productId?: string) => {
    const key = productId ? `${orderId}-${productId}` : orderId;
    setDownloadingId(key);
    try {
      const endpoints = [
        `/orders/${orderId}/download`,
        ...(productId
          ? [
              `/orders/${orderId}/download/${productId}`,
              `/products/${productId}/download`,
            ]
          : []),
      ];

      const res = await fetchFirstAvailable<{
        url?: string;
        downloadUrl?: string;
        signedUrl?: string;
      }>(endpoints);
      const url = res.data?.signedUrl || res.data?.downloadUrl || res.data?.url;
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        toast.success("Secure download link opened!");
      } else {
        toast.error("Download link was not returned.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <DashboardShell
      role="buyer"
      title="My Purchases"
      subtitle="View your orders, payment statuses, and secure digital downloads."
    >
      <div className="overflow-hidden rounded-sm border border-ink bg-surface shadow-ink-sm">
        {!loaded ? (
          <div className="p-8 text-center font-mono text-xs text-ink-muted">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-xl font-bold">No orders yet</p>
            <Link
              href="/products"
              className="mt-4 inline-block rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs uppercase text-paper hover:bg-vermilion"
            >
              Browse Marketplace
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink bg-paper font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {orders.map((order) => {
                  const statusValue = (
                    order.paymentStatus ||
                    order.status ||
                    order.orderStatus ||
                    "pending"
                  ).toLowerCase();
                  const paid =
                    statusValue === "paid" || statusValue === "completed";
                  const items = order.items || [];
                  const singleProductTitle =
                    order.productTitle ||
                    (typeof order.product === "object"
                      ? order.product?.title
                      : undefined) ||
                    "Digital Asset";
                  const singleProductId =
                    typeof order.product === "object"
                      ? order.product?._id
                      : order.product;

                  return (
                    <tr key={order._id} className="hover:bg-sand/40">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold">
                        {order.orderNumber || order._id.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="space-y-1">
                          {items.length > 0 ? (
                            items.map((item, idx) => {
                              const title =
                                item.title ||
                                (typeof item.product === "object"
                                  ? item.product?.title
                                  : "Digital Asset");
                              return (
                                <p key={idx} className="font-medium text-ink">
                                  {title}
                                </p>
                              );
                            })
                          ) : (
                            <p className="font-medium text-ink">
                              {singleProductTitle}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold">
                        {formatPrice(
                          Number(
                            order.finalAmount ??
                              order.totalAmount ??
                              order.amount ??
                              0
                          )
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-xs border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] uppercase">
                          {order.paymentStatus || order.status || "pending"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-xs border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] uppercase">
                          {order.orderStatus || order.status || "processing"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {paid ? (
                          items.length > 0 ? (
                            <div className="flex flex-col items-end gap-1">
                              {items.map((item, idx) => {
                                const pid =
                                  item.productId ||
                                  (typeof item.product === "object"
                                    ? item.product?._id
                                    : item.product);
                                const key = pid
                                  ? `${order._id}-${pid}`
                                  : order._id;
                                const busy = downloadingId === key;
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      void handleDownload(order._id, pid)
                                    }
                                    className="inline-flex items-center gap-1 rounded-xs border border-ink bg-ink px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-paper hover:bg-vermilion disabled:opacity-60"
                                  >
                                    {busy ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <Download className="h-3 w-3" />
                                    )}
                                    Download
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={
                                downloadingId ===
                                (singleProductId
                                  ? `${order._id}-${singleProductId}`
                                  : order._id)
                              }
                              onClick={() =>
                                void handleDownload(order._id, singleProductId)
                              }
                              className="inline-flex items-center gap-1 rounded-xs border border-ink bg-ink px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-paper hover:bg-vermilion disabled:opacity-60"
                            >
                              {downloadingId ===
                              (singleProductId
                                ? `${order._id}-${singleProductId}`
                                : order._id) ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Download className="h-3 w-3" />
                              )}
                              Download
                            </button>
                          )
                        ) : (
                          <span className="font-mono text-[10px] text-ink-muted">
                            Unlocks when paid
                          </span>
                        )}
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
