"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default function BuyerProfilePage() {
  return (
    <DashboardShell
      role="buyer"
      title="Buyer Profile"
      subtitle="Update your name, avatar, phone number, and bio."
    >
      <ProfileEditor />
    </DashboardShell>
  );
}
