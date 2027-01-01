"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { useAuth } from "@/components/providers/AppProviders";

function SharedProfileInner() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <DashboardShell
      role={user.role}
      title="Profile Settings"
      subtitle="Manage your personal information and avatar."
    >
      <ProfileEditor />
    </DashboardShell>
  );
}

export default function SharedProfilePage() {
  return (
    <AuthGuard>
      <SharedProfileInner />
    </AuthGuard>
  );
}
