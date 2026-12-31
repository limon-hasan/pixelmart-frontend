"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AppProviders";
import type { UserRole } from "@/types";

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      const target = pathname
        ? `?redirect=${encodeURIComponent(pathname)}`
        : "";
      router.replace(`/login${target}`);
      return;
    }

    if (user.status === "banned" || user.status === "suspended") {
      router.replace("/unauthorized");
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [user, isLoading, allowedRoles, pathname, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-paper">
        <div className="rounded-sm border border-ink bg-surface px-6 py-5 font-mono text-xs uppercase tracking-widest text-ink-muted shadow-ink-sm">
          Verifying session...
        </div>
      </div>
    );
  }

  if (!user) return null;
  if (user.status === "banned" || user.status === "suspended") return null;
  if (allowedRoles && !allowedRoles.includes(user.role)) return null;

  return <>{children}</>;
}
