"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Download, ShoppingBag, Star, Wallet } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";

interface BuyerOrder {
  _id: string;
  orderNumber?: string;
  amount?: number;
  totalAmount?: number;
  finalAmount?: number;
  paymentStatus?: string;
  orderStatus?: string;
  status?: string;
  createdAt: string;
  items?: Array<{
    product?: { _id?: string; title?: string; slug?: string };
    title?: string;
    price?: number;
  }>;
}

interface BuyerOverviewStats {
  totalPurchases: number;
  totalSpent: number;
  downloadableCount: number;
  totalReviews: number;
}

const getOrderAmount = (order: BuyerOrder): number =>
  Number(order.finalAmount ?? order.totalAmount ?? order.amount ?? 0);

export default function BuyerDashboardOverviewPage() {
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [stats, setStats] = useState<BuyerOverviewStats>({
    totalPurchases: 0,
    totalSpent: 0,
    downloadableCount: 0,
    totalReviews: 0,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [ordersRes, reviewsRes, analyticsRes] = await Promise.allSettled([
          fetchFirstAvailable<unknown>([
            "/orders/my-orders",
            "/orders/my",
            "/orders",
          ]),
          fetchFirstAvailable<unknown>([
            "/reviews/me",
            "/reviews/my-reviews",
            "/reviews/my",
          ]),
          fetchFirstAvailable<Record<string, number>>([
            "/analytics/buyer",
            "/analytics/buyer-overview",
          ]),
        ]);

        if (cancelled) return;

        const orderList =
          ordersRes.status === "fulfilled"
            ? extractArray<BuyerOrder>(ordersRes.value.data, ["orders"])
            : [];
        const reviewList =
          reviewsRes.status === "fulfilled"
            ? extractArray<unknown>(reviewsRes.value.data, ["reviews"])
            : [];
        const analytics =
          analyticsRes.status === "fulfilled" && analyticsRes.value.data
            ? analyticsRes.value.data
            : null;

        const paidOrders = orderList.filter(
          (o) =>
            o.paymentStatus === "paid" ||
            o.paymentStatus === "completed" ||
            o.orderStatus === "completed"
        );
        const computedSpent = paidOrders.reduce(
          (sum, o) => sum + getOrderAmount(o),
          0
        );
        const computedDownloads = paidOrders.reduce(
          (sum, o) => sum + (o.items?.length || 1),
          0
        );

        const analyticsSpent = Number(analytics?.totalSpent ?? 0);

        setOrders(orderList);
        setStats({
          totalPurchases: analytics?.totalPurchases || orderList.length,
          totalSpent: analyticsSpent > 0 ? analyticsSpent : computedSpent,
          downloadableCount:
            analytics?.downloadableProducts || computedDownloads,
          totalReviews: analytics?.totalReviews ?? reviewList.length,
        });
      } finally {
        if (!cancelled) setLoaded(true);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const statCards = [
    {
      label: "Total Purchases",
      value: String(stats.totalPurchases),
      icon: ShoppingBag,
    },
    {
      label: "Total Amount Spent",
      value: formatPrice(stats.totalSpent),
      icon: Wallet,
    },
    {
      label: "Downloadable Assets",
      value: String(stats.downloadableCount),
      icon: Download,
    },
    {
      label: "Submitted Reviews",
      value: String(stats.totalReviews),
      icon: Star,
    },
  ];

  return (
    <DashboardShell
      role="buyer"
      title="Buyer Dashboard"
      subtitle="Track your purchases, private downloads, and product reviews."
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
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
                {loaded ? card.value : "—"}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 rounded-sm border border-ink bg-surface p-6 shadow-ink-sm">
        <div className="flex items-center justify-between border-b border-rule pb-4">
          <h2 className="font-display text-xl font-bold text-ink">
            Recent Purchases &amp; Downloads
          </h2>
          <Link
            href="/dashboard/buyer/purchases"
            className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase text-vermilion hover:underline"
          >
            View All
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {!loaded ? (
          <div className="space-y-3 pt-4">
            <div className="h-12 animate-pulse bg-sand" />
            <div className="h-12 animate-pulse bg-sand" />
          </div>
        ) : orders.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-ink-muted">
              You have not purchased any digital products yet.
            </p>
            <Link
              href="/products"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase text-paper hover:bg-vermilion"
            >
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-rule">
            {orders.slice(0, 5).map((order) => (
              <div
                key={order._id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div>
                  <p className="font-mono text-xs font-bold text-ink">
                    Order #
                    {order.orderNumber || order._id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {new Date(order.createdAt).toLocaleDateString()} ·{" "}
                    {order.items?.length || 1} asset(s)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-xs border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] uppercase">
                    {order.paymentStatus || order.status || "pending"}
                  </span>
                  <span className="font-mono text-sm font-bold text-ink">
                    {formatPrice(getOrderAmount(order))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
