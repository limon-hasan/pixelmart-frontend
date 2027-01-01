"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";
import { getCategoryMeta } from "@/components/ui/ProductCard";
import type { Product } from "@/types";

interface AdminUserRow {
  _id: string;
  role: string;
  createdAt?: string;
}

interface AdminOrderRow {
  _id: string;
  totalAmount?: number;
  finalAmount?: number;
  paymentStatus?: string;
  orderStatus?: string;
  createdAt?: string;
}

interface AdminAnalytics {
  totalUsers?: number;
  totalSellers?: number;
  totalBuyers?: number;
  totalProducts?: number;
  pendingApprovals?: number;
  pendingProducts?: number;
  totalOrders?: number;
  grossRevenue?: number;
  verifiedRevenue?: number;
  monthlyRevenue?: Array<{ month: string; revenue: number; orders: number }>;
  userRegistrations?: Array<{ month: string; users: number }>;
  categoryDistribution?: Array<{ name: string; count: number }>;
}

const PIE_COLORS = [
  "#111110",
  "#e64a19",
  "#d9f94d",
  "#5c5a54",
  "#8a8478",
  "#2d6a4f",
];

export default function AdminOverviewPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [analyticsRes, usersRes, productsRes, ordersRes] =
          await Promise.allSettled([
            fetchFirstAvailable<AdminAnalytics>([
              "/analytics/admin",
              "/analytics/admin-overview",
              "/analytics/overview",
            ]),
            fetchFirstAvailable<unknown>(["/users?limit=200", "/users"]),
            fetchFirstAvailable<unknown>([
              "/products/admin/all?limit=200",
              "/products/admin?limit=200",
              "/products?limit=200",
            ]),
            fetchFirstAvailable<unknown>([
              "/orders/admin/all?limit=100&status=all",
              "/orders/admin/all?limit=100",
            ]),
          ]);

        if (cancelled) return;

        if (analyticsRes.status === "fulfilled" && analyticsRes.value.data) {
          setAnalytics(analyticsRes.value.data);
        }
        if (usersRes.status === "fulfilled") {
          setUsers(extractArray<AdminUserRow>(usersRes.value.data, ["users"]));
        }
        if (productsRes.status === "fulfilled") {
          setProducts(
            extractArray<Product>(productsRes.value.data, ["products"]),
          );
        }
        if (ordersRes.status === "fulfilled") {
          setOrders(
            extractArray<AdminOrderRow>(ordersRes.value.data, ["orders"]),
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

  const stats = useMemo(() => {
    const totalSellers =
      analytics?.totalSellers ??
      users.filter((u) => u.role === "seller").length;
    const totalBuyers =
      analytics?.totalBuyers ?? users.filter((u) => u.role === "buyer").length;
    const pendingApprovals =
      analytics?.pendingApprovals ??
      analytics?.pendingProducts ??
      products.filter((p) => p.status === "pending").length;

    const paidOrders = orders.filter(
      (o) =>
        o.paymentStatus === "paid" ||
        o.paymentStatus === "completed" ||
        o.orderStatus === "completed",
    );

    const grossRevenue =
      analytics?.verifiedRevenue ??
      analytics?.grossRevenue ??
      paidOrders.reduce(
        (sum, o) => sum + Number(o.finalAmount ?? o.totalAmount ?? 0),
        0,
      );

    let monthlyRevenue = analytics?.monthlyRevenue || [];
    if (monthlyRevenue.length === 0 && paidOrders.length > 0) {
      const map = new Map<
        string,
        { month: string; revenue: number; orders: number }
      >();
      paidOrders.forEach((o) => {
        const dt = o.createdAt ? new Date(o.createdAt) : new Date();
        const label = dt.toLocaleDateString("en-US", {
          month: "short",
          year: "2-digit",
        });
        const prev = map.get(label) || { month: label, revenue: 0, orders: 0 };
        prev.revenue = Number(
          (prev.revenue + Number(o.finalAmount ?? o.totalAmount ?? 0)).toFixed(
            2,
          ),
        );
        prev.orders += 1;
        map.set(label, prev);
      });
      monthlyRevenue = Array.from(map.values());
    }

    let userRegistrations = analytics?.userRegistrations || [];
    if (userRegistrations.length === 0 && users.length > 0) {
      const map = new Map<string, { month: string; users: number }>();
      users.forEach((u) => {
        const dt = u.createdAt ? new Date(u.createdAt) : new Date();
        const label = dt.toLocaleDateString("en-US", {
          month: "short",
          year: "2-digit",
        });
        const prev = map.get(label) || { month: label, users: 0 };
        prev.users += 1;
        map.set(label, prev);
      });
      userRegistrations = Array.from(map.values());
    }

    let categoryDistribution = analytics?.categoryDistribution || [];
    if (categoryDistribution.length === 0 && products.length > 0) {
      const map = new Map<string, number>();
      products.forEach((p) => {
        const catName = getCategoryMeta(p).name;
        map.set(catName, (map.get(catName) || 0) + 1);
      });
      categoryDistribution = Array.from(map.entries()).map(([name, count]) => ({
        name,
        count,
      }));
    }

    return {
      totalUsers: analytics?.totalUsers ?? users.length,
      totalSellers,
      totalBuyers,
      totalProducts: analytics?.totalProducts ?? products.length,
      pendingApprovals,
      totalOrders: analytics?.totalOrders ?? orders.length,
      grossRevenue,
      monthlyRevenue,
      userRegistrations,
      categoryDistribution,
    };
  }, [analytics, users, products, orders]);

  const kpis = [
    { label: "Total Users", value: String(stats.totalUsers), icon: Users },
    { label: "Total Sellers", value: String(stats.totalSellers), icon: Store },
    {
      label: "Total Buyers",
      value: String(stats.totalBuyers),
      icon: UserCheck,
    },
    {
      label: "Total Products",
      value: String(stats.totalProducts),
      icon: Package,
    },
    {
      label: "Pending Approvals",
      value: String(stats.pendingApprovals),
      icon: Clock,
    },
    {
      label: "Total Orders",
      value: String(stats.totalOrders),
      icon: ShoppingBag,
    },
    {
      label: "Verified Gross Revenue",
      value: formatPrice(stats.grossRevenue),
      icon: DollarSign,
    },
  ];

  return (
    <DashboardShell
      role="admin"
      title="Admin Command Center"
      subtitle="Platform-wide MongoDB metrics, user growth, category mix, and verified revenue."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((card) => {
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
                {loaded ? card.value : "â€”"}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-sm border border-ink bg-surface p-5 shadow-ink-sm">
          <h2 className="font-display text-lg font-bold text-ink">
            Monthly Sales &amp; Revenue
          </h2>
          <p className="text-xs text-ink-muted">
            Verified gross revenue across paid orders
          </p>
          <div className="mt-4 h-64 w-full">
            {stats.monthlyRevenue.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xs border border-dashed border-rule bg-paper text-xs text-ink-muted">
                No paid orders recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e0d8" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val) => formatPrice(Number(val ?? 0))} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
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
            User Registration Statistics
          </h2>
          <p className="text-xs text-ink-muted">
            New accounts registered by month
          </p>
          <div className="mt-4 h-64 w-full">
            {stats.userRegistrations.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xs border border-dashed border-rule bg-paper text-xs text-ink-muted">
                User registration chart will populate from live accounts.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.userRegistrations}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e0d8" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="users" fill="#e64a19" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-sm border border-ink bg-surface p-5 shadow-ink-sm">
        <h2 className="font-display text-lg font-bold text-ink">
          Product Category Distribution
        </h2>
        <p className="text-xs text-ink-muted">
          Breakdown of marketplace products by category
        </p>
        <div className="mt-4 h-72 w-full">
          {stats.categoryDistribution.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-xs border border-dashed border-rule bg-paper text-xs text-ink-muted">
              No product categories available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.categoryDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {stats.categoryDistribution.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}



