"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { Loader2, Save, Shield } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AppProviders";
import { fetchFirstAvailable } from "@/lib/dashboard-api";
import { getInitials } from "@/lib/utils";

export function ProfileEditor() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [image, setImage] = useState(user?.image || "");
  const [phone, setPhone] = useState(
    (user as { phone?: string } | null)?.phone || "",
  );
  const [bio, setBio] = useState(user?.bio || "");
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required.");
      return;
    }

    setSaving(true);
    try {
      await fetchFirstAvailable(
        ["/users/me", "/users/profile", "/auth/profile"],
        {
          method: "PATCH",
          body: JSON.stringify({
            name: name.trim(),
            image: image.trim(),
            phone: phone.trim(),
            bio: bio.trim(),
          }),
        },
      );
      await refreshUser();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="rounded-sm border border-ink bg-surface p-6 shadow-ink-sm lg:col-span-4">
        <div className="flex flex-col items-center text-center">
          {image || user.image ? (
            <Image
              src={image || user.image || ""}
              alt={user.name}
              width={88}
              height={88}
              unoptimized
              className="h-22 w-22 rounded-sm border border-ink object-cover"
            />
          ) : (
            <span className="flex h-22 w-22 items-center justify-center rounded-sm border border-ink bg-ink font-mono text-2xl font-bold text-acid">
              {getInitials(user.name)}
            </span>
          )}
          <h2 className="mt-4 font-display text-xl font-bold text-ink">
            {user.name}
          </h2>
          <p className="font-mono text-xs text-ink-muted">{user.email}</p>

          <div className="mt-4 flex items-center gap-2">
            <span className="rounded-xs border border-ink bg-acid px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
              Role: {user.role}
            </span>
            <span className="rounded-xs border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] uppercase text-ink-muted">
              {user.status || "active"}
            </span>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2 rounded-xs border border-rule bg-paper p-3 text-xs text-ink-muted">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
          <span>
            Account role and status are managed securely by the server and
            cannot be edited directly.
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-sm border border-ink bg-surface p-6 shadow-ink-sm lg:col-span-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Email (Read-only)
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              className="mt-1.5 w-full cursor-not-allowed rounded-xs border border-rule bg-sand/70 px-3 py-2.5 text-sm text-ink-muted"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Profile Photo URL
            </label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1XXX-XXXXXX"
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Bio
          </label>
          <textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell others a bit about your work or design preferences..."
            className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Changes
        </button>
      </form>
    </div>
  );
}
