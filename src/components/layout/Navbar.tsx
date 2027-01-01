"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { useCart } from "@/components/providers/CartProvider";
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
  { href: "/", label: "Home" },
  { href: "/products", label: "Explore Products" },
  { href: "/ai", label: "AI Finder" },
  { href: "/become-seller", label: "Become a Seller" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isLoading, signOut } = useAuth();
  const { itemCount } = useCart();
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

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  const visibleNavLinks = NAV_LINKS.filter((item) => {
    if (
      item.href === "/become-seller" &&
      (user?.role === "seller" || user?.role === "admin")
    ) {
      return false;
    }
    return true;
  });

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/buyer";

  const profileHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? "/dashboard/seller/profile"
        : "/dashboard/buyer/profile";

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-2.5 text-ink">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-ink bg-surface text-ink transition-colors group-hover:bg-ink group-hover:text-paper">
            <PixelMark />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">
            PixelMart
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {visibleNavLinks.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-sm px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-ink text-paper"
                    : "text-ink-muted hover:bg-sand hover:text-ink"
                )}
              >
                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-acid" />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/checkout"
            aria-label="Shopping cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-sm border border-rule bg-surface text-ink transition-colors hover:border-ink"
          >
            <ShoppingBag className="h-4 w-4" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-xs border border-ink bg-vermilion px-1 font-mono text-[10px] font-bold text-paper">
                {itemCount}
              </span>
            )}
          </Link>

          {isLoading ? (
            <div className="h-9 w-36 animate-pulse rounded-sm border border-rule bg-sand" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 rounded-sm border border-ink bg-surface px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wide text-ink hover:bg-acid"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-sm border border-rule bg-surface py-1 pl-1.5 pr-2.5 text-sm font-medium text-ink hover:border-ink"
                >
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name}
                      width={26}
                      height={26}
                      unoptimized
                      className="h-6.5 w-6.5 rounded-xs object-cover"
                    />
                  ) : (
                    <span className="flex h-6.5 w-6.5 items-center justify-center rounded-xs bg-ink font-mono text-[11px] font-bold text-acid">
                      {getInitials(user.name)}
                    </span>
                  )}
                  <span className="max-w-[95px] truncate">{user.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
                </button>

                {menuOpen && (
                  <div className="shadow-ink-sm absolute right-0 mt-2 w-56 rounded-sm border border-ink bg-surface p-1.5">
                    <div className="border-b border-rule px-3 py-2">
                      <p className="truncate text-sm font-semibold text-ink">
                        {user.name}
                      </p>
                      <p className="truncate font-mono text-[11px] text-ink-muted">
                        {user.email} · {user.role}
                      </p>
                    </div>
                    <div className="py-1">
                      <Link
                        href={dashboardHref}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xs px-3 py-2 text-sm text-ink hover:bg-sand"
                      >
                        <LayoutDashboard className="h-4 w-4 text-ink-muted" />
                        Dashboard
                      </Link>
                      <Link
                        href={profileHref}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xs px-3 py-2 text-sm text-ink hover:bg-sand"
                      >
                        <UserIcon className="h-4 w-4 text-ink-muted" />
                        {user.role === "admin" ? "Admin Console" : "Profile"}
                      </Link>
                    </div>
                    <div className="border-t border-rule pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          void signOut();
                        }}
                        className="flex w-full items-center gap-2 rounded-xs px-3 py-2 text-sm font-medium text-vermilion hover:bg-vermilion/10"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-sm border border-rule bg-surface px-3.5 py-2 text-sm font-medium text-ink hover:border-ink"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-sm border border-ink bg-ink px-4 py-2 text-sm font-semibold text-paper transition-colors hover:bg-vermilion"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/checkout"
            aria-label="Shopping cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-sm border border-rule bg-surface text-ink"
          >
            <ShoppingBag className="h-4 w-4" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-xs border border-ink bg-vermilion px-1 font-mono text-[10px] font-bold text-paper">
                {itemCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-rule bg-surface text-ink"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-rule bg-surface px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {visibleNavLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-sm px-3 py-2.5 text-sm font-medium",
                  pathname === item.href
                    ? "bg-ink text-paper"
                    : "text-ink hover:bg-sand"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-3 border-t border-rule pt-3">
            {user ? (
              <div className="flex flex-col gap-1.5">
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-sm bg-ink px-3 py-2 text-center font-mono text-xs font-semibold uppercase tracking-wider text-paper"
                >
                  Dashboard ({user.role})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="rounded-sm border border-vermilion px-3 py-2 text-center text-sm font-medium text-vermilion"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-sm border border-rule bg-paper px-3 py-2 text-center text-sm font-medium text-ink"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-sm border border-ink bg-ink px-3 py-2 text-center text-sm font-semibold text-paper"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
