"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { cn, getInitials } from "@/lib/utils";

function PixelMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none">
      <rect x="2" y="2" width="5.5" height="5.5" fill="currentColor" />
      <rect x="9.25" y="2" width="5.5" height="5.5" fill="currentColor" />
      <rect
        x="16.5"
        y="2"
        width="5.5"
        height="5.5"
        className="fill-vermilion transition-transform duration-200 group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]"
      />
      <rect x="2" y="9.25" width="5.5" height="5.5" fill="currentColor" />
      <rect x="9.25" y="9.25" width="5.5" height="5.5" fill="currentColor" />
      <rect x="2" y="16.5" width="5.5" height="5.5" fill="currentColor" />
      <rect x="16.5" y="16.5" width="5.5" height="5.5" fill="currentColor" />
    </svg>
  );
}

const NAV_LINKS = [
  { href: "/products", label: "Catalog" },
  { href: "/ai", label: "AI Finder" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isLoading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/buyer";

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-2.5 text-ink">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-ink bg-surface text-ink transition-colors group-hover:bg-ink group-hover:text-paper">
            <PixelMark />
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-xl font-extrabold tracking-tight">
              PIXELMART
            </span>
            <span className="hidden font-mono text-[10px] font-medium uppercase tracking-widest text-ink-muted sm:inline">
              v1.0
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-sm px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-ink text-paper"
                    : "text-ink-muted hover:bg-sand hover:text-ink",
                )}
              >
                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-acid" />
                )}
                {item.label}
              </Link>
            );
          })}

          {(!user || user.role === "buyer") && (
            <Link
              href="/become-seller"
              className={cn(
                "flex items-center gap-1 rounded-sm px-3.5 py-2 text-sm font-medium transition-colors",
                pathname === "/become-seller"
                  ? "bg-ink text-paper"
                  : "text-ink-muted hover:bg-sand hover:text-ink",
              )}
            >
              Sell Assets
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/products"
            aria-label="Search marketplace"
            className="flex h-9 items-center gap-2 rounded-sm border border-rule bg-surface px-3 font-mono text-xs text-ink-muted transition-colors hover:border-ink hover:text-ink"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden rounded-xs border border-rule bg-paper px-1 text-[10px] text-ink-muted lg:inline">
              /
            </kbd>
          </Link>

          {isLoading ? (
            <div className="h-9 w-28 animate-pulse rounded-sm border border-rule bg-sand" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="hover-lift-ink flex items-center gap-2.5 rounded-sm border border-rule bg-surface py-1 pl-1.5 pr-3 text-sm font-medium text-ink"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name}
                    width={28}
                    height={28}
                    unoptimized
                    className="h-7 w-7 rounded-xs object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-xs bg-ink font-mono text-xs font-semibold text-acid">
                    {getInitials(user.name)}
                  </span>
                )}
                <span className="max-w-[120px] truncate">{user.name}</span>
                <span className="rounded-xs border border-rule bg-paper px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                  {user.role}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
              </button>

              {menuOpen && (
                <div className="shadow-ink-sm absolute right-0 mt-2 w-56 rounded-sm border border-ink bg-surface p-1.5">
                  <div className="border-b border-rule px-3 py-2">
                    <p className="truncate text-sm font-semibold text-ink">
                      {user.name}
                    </p>
                    <p className="truncate font-mono text-[11px] text-ink-muted">
                      {user.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href={dashboardHref}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xs px-3 py-2 text-sm text-ink hover:bg-sand"
                    >
                      <LayoutDashboard className="h-4 w-4 text-ink-muted" />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xs px-3 py-2 text-sm text-ink hover:bg-sand"
                    >
                      <UserIcon className="h-4 w-4 text-ink-muted" />
                      Profile Settings
                    </Link>
                    {user.role === "seller" && (
                      <Link
                        href="/dashboard/seller/products"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xs px-3 py-2 text-sm text-ink hover:bg-sand"
                      >
                        <Package className="h-4 w-4 text-ink-muted" />
                        My Products
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-rule pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        void signOut();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xs px-3 py-2 text-sm font-medium text-vermilion hover:bg-vermilion/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-sm px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-sand"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-sm border border-ink bg-ink px-4 py-2 text-sm font-semibold text-paper transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-vermilion hover:border-ink hover:shadow-[3px_3px_0px_#111110]"
              >
                Start Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-rule bg-surface text-ink hover:border-ink md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-rule bg-surface px-4 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-sm px-3 py-2.5 text-sm font-medium",
                  pathname === item.href
                    ? "bg-ink text-paper"
                    : "text-ink hover:bg-sand",
                )}
              >
                {item.label}
              </Link>
            ))}
            {(!user || user.role === "buyer") && (
              <Link
                href="/become-seller"
                onClick={() => setMobileOpen(false)}
                className="rounded-sm px-3 py-2.5 text-sm font-medium text-ink hover:bg-sand"
              >
                Sell Assets
              </Link>
            )}
          </div>

          <div className="mt-3 border-t border-rule pt-3">
            {user ? (
              <div className="flex flex-col gap-1">
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-sm px-3 py-2 text-sm font-medium text-ink hover:bg-sand"
                >
                  Dashboard ({user.role})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="rounded-sm px-3 py-2 text-left text-sm font-medium text-vermilion hover:bg-vermilion/10"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-sm border border-rule bg-paper px-3 py-2 text-center text-sm font-medium text-ink"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-sm border border-ink bg-ink px-3 py-2 text-center text-sm font-semibold text-paper"
                >
                  Start Free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
