"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, Search, X } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";

interface AdminOrder {
  _id: string;
  orderNumber?: string;
  buyer?: { name?: string; email?: string };
  user?: { name?: string; email?: string };
  items?: Array<{
    title?: string;
    product?: { title?: string };
    price?: number;
  }>;
  totalAmount?: number;
  finalAmount?: number;
  orderStatus?: string;
  paymentStatus?: string;
  status?: string;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/orders/admin/all?limit=100&status=all",
          "/orders/admin/all?limit=100",
        ]);
        if (!cancelled) {
          setOrders(extractArray<AdminOrder>(res.data, ["orders"]));
        }
      } catch {
        if (!cancelled) setOrders([]);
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
    return orders.filter((o) => {
      const st = (o.orderStatus || o.status || "").toLowerCase();
      if (statusFilter && st !== statusFilter) return false;
      if (!q) return true;
      const buyerEmail = (o.buyer?.email || o.user?.email || "").toLowerCase();
      const orderId = (o.orderNumber || o._id).toLowerCase();
      return orderId.includes(q) || buyerEmail.includes(q);
    });
  }, [orders, search, statusFilter]);

  return (
    <DashboardShell
      role="admin"
      title="Order Management"
      subtitle="Monitor platform orders. Payment status is strictly gateway-verified (read-only)."
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex flex-1 items-center gap-2 rounded-xs border border-rule bg-surface px-3 py-2 sm:max-w-sm">
          <Search className="h-4 w-4 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID or Buyer Email..."
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xs border border-rule bg-surface px-3 py-2 font-mono text-xs uppercase focus:border-ink focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {selectedOrder && (
        <div className="mb-6 rounded-sm border border-ink bg-surface p-5 shadow-ink-sm">
          <div className="flex items-center justify-between border-b border-rule pb-3">
            <h2 className="font-display text-lg font-bold">
              Order #
              {selectedOrder.orderNumber ||
                selectedOrder._id.slice(-8).toUpperCase()}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="p-1 text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-xs text-ink-muted">
            Buyer:{" "}
            {selectedOrder.buyer?.name || selectedOrder.user?.name || "Buyer"} (
            {selectedOrder.buyer?.email || selectedOrder.user?.email || "â€”"})
          </p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {(selectedOrder.items || []).map((item, idx) => (
              <li key={idx} className="flex justify-between">
                <span>
                  {item.title || item.product?.title || "Digital Asset"}
                </span>
                <span className="font-mono font-semibold">
                  {formatPrice(Number(item.price || 0))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="overflow-hidden rounded-sm border border-ink bg-surface shadow-ink-sm">
        {!loaded ? (
          <div className="p-8 text-center font-mono text-xs text-ink-muted">
            Loading orders...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-ink-muted">
            No matching orders found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink bg-paper font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {filtered.map((order) => (
                  <tr key={order._id} className="hover:bg-sand/40">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold">
                      {order.orderNumber || order._id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">
                        {order.buyer?.name || order.user?.name || "Buyer"}
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted">
                        {order.buyer?.email || order.user?.email || "â€”"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs">
                      {order.items?.length || 1} product(s)
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-bold">
                      {formatPrice(
                        Number(order.finalAmount ?? order.totalAmount ?? 0),
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-xs border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] uppercase">
                        {order.orderStatus || order.status || "pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="rounded-xs border border-rule p-1.5 hover:border-ink"
                      >
                        <Eye className="h-3.5 w-3.5" />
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



