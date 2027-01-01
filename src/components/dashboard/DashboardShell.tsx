"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  DollarSign,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
  Store,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { useAuth } from "@/components/providers/AppProviders";
import { cn, getInitials } from "@/lib/utils";
import type { UserRole } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
    {
      href: "/dashboard/buyer/purchases",
      label: "My Purchases",
      icon: ShoppingBag,
    },
    { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: UserIcon },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    {
      href: "/dashboard/seller/products/add",
      label: "Add Product",
      icon: PlusCircle,
    },
    { href: "/dashboard/seller/products", label: "My Products", icon: Package },
    { href: "/dashboard/seller/sales", label: "Sales", icon: BarChart3 },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: DollarSign },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
    {
      href: "/dashboard/seller/profile",
      label: "Seller Profile",
      icon: UserIcon,
    },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller Apps", icon: Store },
    { href: "/dashboard/admin/products", label: "Products", icon: Package },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquare },
  ],
};

interface DashboardShellProps {
  role: UserRole;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

function DashboardShellInner({
  role,
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = ROLE_NAV[role];

  const renderNav = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
          <Link
            href="/"
            className="font-display text-xl font-extrabold tracking-tight text-paper"
          >
            PIXEL<span className="text-vermilion">MART</span>
          </Link>
          <span className="rounded-xs border border-acid/40 bg-acid/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-acid">
            {role}
          </span>
        </div>

        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isBase = item.href === `/dashboard/${role}`;
            const isActive = isBase
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-xs px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-acid font-semibold text-ink"
                    : "text-paper/75 hover:bg-white/10 hover:text-paper",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Box */}
      <div className="border-t border-white/15 p-3">
        <div className="mb-3 flex items-center gap-2.5 rounded-xs bg-white/5 p-2.5">
          {user?.image ? (
            <Image
              src={user.image}
              alt={user.name}
              width={34}
              height={34}
              unoptimized
              className="h-8.5 w-8.5 rounded-xs object-cover"
            />
          ) : (
            <span className="flex h-8.5 w-8.5 items-center justify-center rounded-xs bg-acid font-mono text-xs font-bold text-ink">
              {getInitials(user?.name || "U")}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-paper">
              {user?.name}
            </p>
            <p className="truncate font-mono text-[10px] text-paper/55">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center justify-center gap-1.5 rounded-xs border border-white/20 px-2.5 py-2 font-mono text-[11px] uppercase text-paper/80 hover:border-acid hover:text-acid"
          >
            <Home className="h-3.5 w-3.5" />
            Store
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex items-center justify-center gap-1.5 rounded-xs border border-vermilion/60 bg-vermilion/15 px-2.5 py-2 font-mono text-[11px] uppercase text-paper hover:bg-vermilion"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      <aside className="hidden w-64 shrink-0 border-r border-ink bg-ink lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {renderNav()}
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-ink/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="relative h-full w-68 bg-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="absolute right-3 top-3.5 rounded-xs border border-white/20 p-1 text-paper"
            >
              <X className="h-4 w-4" />
            </button>
            {renderNav(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-rule bg-surface/95 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-xs border border-rule bg-paper text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-ink-muted">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/products"
              className="hidden rounded-xs border border-rule bg-paper px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink hover:border-ink sm:inline-block"
            >
              Explore Store
            </Link>
            <span className="rounded-xs border border-ink bg-acid px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
              {user?.role}
            </span>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}

export function DashboardShell(props: DashboardShellProps) {
  return (
    <AuthGuard allowedRoles={[props.role]}>
      <DashboardShellInner {...props} />
    </AuthGuard>
  );
}
