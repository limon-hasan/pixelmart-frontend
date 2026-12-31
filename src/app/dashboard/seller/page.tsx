"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
  XCircle,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

interface SellerSaleItem {
  _id?: string;
  createdAt?: string;
  grossAmount?: number;
  grossSale?: number;
  price?: number;
  netEarnings?: number;
  quantity?: number;
  product?: { _id?: string; title?: string };
}

interface MonthlyPoint {
  month: string;
  sales: number;
  earnings: number;
}

interface SellerAnalyticsResponse {
  totalProducts?: number;
  approvedProducts?: number;
  pendingProducts?: number;
  rejectedProducts?: number;
  totalSales?: number;
  estimatedEarnings?: number;
  netEarnings?: number;
  averageRating?: number;
  monthlyStats?: MonthlyPoint[];
  monthlySales?: MonthlyPoint[];
  bestSellingProducts?: Product[];
}

export default function SellerDashboardOverviewPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<SellerSaleItem[]>([]);
  const [analytics, setAnalytics] = useState<SellerAnalyticsResponse | null>(
    null,
  );
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [analyticsRes, productsRes, salesRes] = await Promise.allSettled([
          fetchFirstAvailable<SellerAnalyticsResponse>([
            "/analytics/seller",
            "/analytics/seller-overview",
            "/sellers/analytics",
          ]),
          fetchFirstAvailable<unknown>([
            "/products/seller/my-products",
            "/products/my-products",
            "/sellers/products",
          ]),
          fetchFirstAvailable<unknown>([
            "/orders/seller/sales",
            "/orders/seller",
            "/sellers/sales",
          ]),
        ]);

        if (cancelled) return;

        if (analyticsRes.status === "fulfilled" && analyticsRes.value.data) {
          setAnalytics(analyticsRes.value.data);
        }
        if (productsRes.status === "fulfilled") {
          setProducts(
            extractArray<Product>(productsRes.value.data, ["products"]),
          );
        }
        if (salesRes.status === "fulfilled") {
          setSales(
            extractArray<SellerSaleItem>(salesRes.value.data, [
              "sales",
              "orders",
            ]),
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

  const computed = useMemo(() => {
    const approved = products.filter((p) => p.status === "approved").length;
    const pending = products.filter((p) => p.status === "pending").length;
    const rejected = products.filter((p) => p.status === "rejected").length;
    const totalSalesCount =
      analytics?.totalSales ??
      (sales.length > 0
        ? sales.reduce((acc, s) => acc + Number(s.quantity || 1), 0)
        : products.reduce((acc, p) => acc + Number(p.totalSales || 0), 0));

    const grossFromSales = sales.reduce(
      (acc, s) => acc + Number(s.grossSale ?? s.grossAmount ?? s.price ?? 0),
      0,
    );
    const estimatedEarnings =
      analytics?.estimatedEarnings ??
      analytics?.netEarnings ??
      grossFromSales * 0.9;

    const ratedProducts = products.filter((p) => (p.averageRating || 0) > 0);
    const avgRating =
      analytics?.averageRating ??
      (ratedProducts.length > 0
        ? ratedProducts.reduce((sum, p) => sum + (p.averageRating || 0), 0) /
          ratedProducts.length
        : 0);

    // Build monthly buckets dynamically from real database sales if analytics didn't return them
    let monthly: MonthlyPoint[] =
      analytics?.monthlyStats || analytics?.monthlySales || [];

    if (monthly.length === 0 && sales.length > 0) {
      const bucket = new Map<string, MonthlyPoint>();
      sales.forEach((s) => {
        const dt = s.createdAt ? new Date(s.createdAt) : new Date();
        const label = dt.toLocaleDateString("en-US", {
          month: "short",
          year: "2-digit",
        });
        const gross = Number(s.grossSale ?? s.grossAmount ?? s.price ?? 0);
        const net = Number(s.netEarnings ?? gross * 0.9);
        const prev = bucket.get(label) || {
          month: label,
          sales: 0,
          earnings: 0,
        };
        prev.sales += Number(s.quantity || 1);
        prev.earnings = Number((prev.earnings + net).toFixed(2));
        bucket.set(label, prev);
      });
      monthly = Array.from(bucket.values());
    }

    const bestSelling =
      analytics?.bestSellingProducts && analytics.bestSellingProducts.length > 0
        ? analytics.bestSellingProducts
        : [...products]
            .sort((a, b) => (b.totalSales || 0) - (a.totalSales || 0))
            .slice(0, 5);

    return {
      totalProducts: analytics?.totalProducts ?? products.length,
      approved: analytics?.approvedProducts ?? approved,
      pending: analytics?.pendingProducts ?? pending,
      rejected: analytics?.rejectedProducts ?? rejected,
      totalSalesCount,
      estimatedEarnings,
      avgRating,
      monthly,
      bestSelling,
    };
  }, [analytics, products, sales]);

  const statCards = [
    {
      label: "Total Products",
      value: String(computed.totalProducts),
      icon: Package,
    },
    { label: "Approved", value: String(computed.approved), icon: CheckCircle2 },
    { label: "Pending Review", value: String(computed.pending), icon: Clock },
    { label: "Rejected", value: String(computed.rejected), icon: XCircle },
    {
      label: "Total Sales",
      value: String(computed.totalSalesCount),
      icon: ShoppingBag,
    },
    {
      label: "Est. Net Earnings (90%)",
      value: formatPrice(computed.estimatedEarnings),
      icon: DollarSign,
    },
    {
      label: "Average Rating",
      value: `${computed.avgRating.toFixed(1)} ★`,
      icon: Star,
    },
  ];

  return (
    <DashboardShell
      role="seller"
      title="Seller Studio Overview"
      subtitle="Live product metrics, monthly sales charts, and net creator earnings."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-ink-muted">
          Platform commission: <span className="font-bold text-ink">10%</span> ·
          Your net share: <span className="font-bold text-ink">90%</span>
        </p>
        <Link
          href="/dashboard/seller/products/add"
          className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Product
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              <p className="mt-3 font-mono text-2xl font-extrabold text-ink">
                {loaded ? card.value : "—"}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-sm border border-ink bg-surface p-5 shadow-ink-sm">
          <h2 className="font-display text-lg font-bold text-ink">
            Monthly Earnings (USD)
          </h2>
          <p className="text-xs text-ink-muted">
            Calculated from verified paid orders
          </p>
          <div className="mt-4 h-64 w-full">
            {computed.monthly.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xs border border-dashed border-rule bg-paper text-xs text-ink-muted">
                No paid monthly sales recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={computed.monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e0d8" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val) => formatPrice(Number(val ?? 0))} />
                  <Area
                    type="monotone"
                    dataKey="earnings"
                    stroke="#111110"
                    fill="#d9f94d"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-sm border border-ink bg-surface p-5 shadow-ink-sm">
          <h2 className="font-display text-lg font-bold text-ink">
            Monthly Unit Sales
          </h2>
          <p className="text-xs text-ink-muted">
            Total digital items sold per month
          </p>
          <div className="mt-4 h-64 w-full">
            {computed.monthly.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xs border border-dashed border-rule bg-paper text-xs text-ink-muted">
                Sales volume chart will populate as orders complete.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={computed.monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e0d8" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="sales" fill="#e64a19" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Best-Selling Products */}
      <div className="mt-8 rounded-sm border border-ink bg-surface p-6 shadow-ink-sm">
        <div className="flex items-center justify-between border-b border-rule pb-4">
          <h2 className="font-display text-xl font-bold text-ink">
            Best-Selling Products
          </h2>
          <Link
            href="/dashboard/seller/products"
            className="font-mono text-xs font-semibold uppercase text-vermilion hover:underline"
          >
            Manage All →
          </Link>
        </div>

        {computed.bestSelling.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-muted">
            No products listed yet. Add your first digital asset to get started.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-rule">
            {computed.bestSelling.map((prod) => (
              <div
                key={prod._id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-semibold text-ink">{prod.title}</p>
                  <p className="font-mono text-[11px] text-ink-muted">
                    Status: {prod.status} · Rating:{" "}
                    {(prod.averageRating || 0).toFixed(1)}★
                  </p>
                </div>
                <div className="flex items-center gap-4 font-mono text-xs">
                  <span className="rounded-xs border border-rule bg-paper px-2.5 py-1">
                    {prod.totalSales || 0} sales
                  </span>
                  <span className="font-bold text-ink">
                    {formatPrice(prod.discountPrice ?? prod.price)}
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
