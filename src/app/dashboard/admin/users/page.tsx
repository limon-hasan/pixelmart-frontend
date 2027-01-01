"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { extractArray, fetchFirstAvailable } from "@/lib/dashboard-api";
import type { UserRole } from "@/types";

interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status?: string;
  isBlocked?: boolean;
  phone?: string;
  bio?: string;
  createdAt?: string;
}

const PAGE_SIZE = 8;

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [reloadTick, setReloadTick] = useState(0);
  const [loadedTick, setLoadedTick] = useState(-1);
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [page, setPage] = useState(1);

  const loading = loadedTick !== reloadTick;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchFirstAvailable<unknown>([
          "/users?limit=200",
          "/users",
        ]);
        if (!cancelled) {
          setUsers(extractArray<ManagedUser>(res.data, ["users"]));
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(
            err instanceof Error ? err.message : "Could not load users.",
          );
        }
      } finally {
        if (!cancelled) setLoadedTick(reloadTick);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const activeAdminCount = useMemo(
    () =>
      users.filter(
        (u) =>
          u.role === "admin" &&
          !u.isBlocked &&
          u.status !== "banned" &&
          u.status !== "blocked",
      ).length,
    [users],
  );

  const totalPages = Math.max(1, Math.ceil(users.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = users.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleRoleChange = async (target: ManagedUser, nextRole: UserRole) => {
    if (
      target.role === "admin" &&
      nextRole !== "admin" &&
      activeAdminCount <= 1
    ) {
      toast.error("Cannot demote the only active Admin account.");
      return;
    }

    try {
      await fetchFirstAvailable(
        [`/users/${target._id}/role`, `/users/${target._id}`],
        {
          method: "PATCH",
          body: JSON.stringify({ role: nextRole }),
        },
      );
      toast.success(`${target.name}'s role updated to ${nextRole}`);
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update role.",
      );
    }
  };

  const handleBlockToggle = async (target: ManagedUser) => {
    const currentlyBlocked =
      Boolean(target.isBlocked) ||
      target.status === "banned" ||
      target.status === "blocked" ||
      target.status === "suspended";

    if (!currentlyBlocked && target.role === "admin" && activeAdminCount <= 1) {
      toast.error("Cannot block the only active Admin account.");
      return;
    }

    const nextStatus = currentlyBlocked ? "active" : "banned";
    try {
      await fetchFirstAvailable(
        [
          `/users/${target._id}/status`,
          `/users/${target._id}/${currentlyBlocked ? "unblock" : "block"}`,
          `/users/${target._id}`,
        ],
        {
          method: "PATCH",
          body: JSON.stringify({
            status: nextStatus,
            isBlocked: !currentlyBlocked,
          }),
        },
      );
      toast.success(
        currentlyBlocked
          ? `${target.name} has been unblocked`
          : `${target.name} has been blocked`,
      );
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update account status.",
      );
    }
  };

  return (
    <DashboardShell
      role="admin"
      title="User Management"
      subtitle="Inspect accounts, manage roles, and block or unblock platform access."
    >
      {selectedUser && (
        <div className="mb-6 rounded-sm border border-ink bg-surface p-5 shadow-ink-sm">
          <div className="flex items-center justify-between border-b border-rule pb-3">
            <h2 className="font-display text-lg font-bold">
              User Details: {selectedUser.name}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedUser(null)}
              className="p-1 text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="font-mono uppercase text-ink-muted">Email</span>
              <p className="mt-0.5 font-semibold">{selectedUser.email}</p>
            </div>
            <div>
              <span className="font-mono uppercase text-ink-muted">Role</span>
              <p className="mt-0.5 font-mono uppercase">{selectedUser.role}</p>
            </div>
            <div>
              <span className="font-mono uppercase text-ink-muted">Phone</span>
              <p className="mt-0.5">{selectedUser.phone || "Not provided"}</p>
            </div>
            <div>
              <span className="font-mono uppercase text-ink-muted">Bio</span>
              <p className="mt-0.5">{selectedUser.bio || "—"}</p>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-sm border border-ink bg-surface shadow-ink-sm">
        {loading ? (
          <div className="p-8 text-center font-mono text-xs text-ink-muted">
            Loading users...
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-ink bg-paper font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Account Status</th>
                    <th className="px-4 py-3">Registered</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {paginatedUsers.map((u) => {
                    const blocked =
                      Boolean(u.isBlocked) ||
                      u.status === "banned" ||
                      u.status === "blocked" ||
                      u.status === "suspended";
                    return (
                      <tr key={u._id} className="hover:bg-sand/40">
                        <td className="px-4 py-3.5 font-semibold text-ink">
                          {u.name}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">
                          {u.email}
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={u.role}
                            onChange={(e) =>
                              void handleRoleChange(
                                u,
                                e.target.value as UserRole,
                              )
                            }
                            className="rounded-xs border border-rule bg-paper px-2 py-1 font-mono text-xs uppercase focus:border-ink focus:outline-none"
                          >
                            <option value="buyer">buyer</option>
                            <option value="seller">seller</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`rounded-xs border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              blocked
                                ? "border-vermilion bg-vermilion/10 text-vermilion-dark"
                                : "border-ink bg-acid text-ink"
                            }`}
                          >
                            {blocked ? "blocked" : "active"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedUser(u)}
                              aria-label="View details"
                              className="rounded-xs border border-rule p-1.5 hover:border-ink"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleBlockToggle(u)}
                              className={`inline-flex items-center gap-1 rounded-xs border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase ${
                                blocked
                                  ? "border-ink bg-acid text-ink"
                                  : "border-vermilion text-vermilion hover:bg-vermilion hover:text-paper"
                              }`}
                            >
                              {blocked ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3" />
                                  Unblock
                                </>
                              ) : (
                                <>
                                  <Ban className="h-3 w-3" />
                                  Block
                                </>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-rule px-4 py-3 font-mono text-xs">
              <span className="text-ink-muted">
                Page {safePage} of {totalPages} ({users.length} users)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xs border border-rule px-2.5 py-1 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-xs border border-rule px-2.5 py-1 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
