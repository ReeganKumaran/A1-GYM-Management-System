"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import DashboardLayout from "@/components/DashboardLayout";
import DashboardCard from "@/components/DashboardCard";
import QuickLink from "@/components/QuickLink";
import { Alert, ErrorState, LoadingState, PageHeader } from "@/components/ui";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { formatLabel, getBillStatus, type BillStatus } from "@/lib/format";

interface Member {
  _id: string;
  name: string;
  packageId?: { name: string } | null;
  joinDate: string;
  status: "active" | "inactive" | "expired";
}

interface Bill {
  _id: string;
  status: BillStatus;
  dueDate: string;
}

const statusCard: Record<string, { icon: string; color: string }> = {
  active: { icon: "✅", color: "green" },
  inactive: { icon: "⏸️", color: "yellow" },
  expired: { icon: "⚠️", color: "red" },
};

export default function MemberDashboard() {
  const { data: session } = useSession();
  const [member, setMember] = useState<Member | null>(null);
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Both endpoints only return the signed-in member's own records.
      const [members, ownBills] = await Promise.all([
        apiFetch<Member[]>("/api/members"),
        apiFetch<Bill[]>("/api/bills"),
      ]);
      setMember(members[0] ?? null);
      setBills(ownBills);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const statuses = bills.map((bill) => getBillStatus(bill));
  const overdue = statuses.filter((s) => s === "overdue").length;
  const unpaid = statuses.filter((s) => s !== "paid").length;
  const daysSinceJoined = member
    ? Math.max(0, Math.floor((Date.now() - new Date(member.joinDate).getTime()) / 86_400_000))
    : 0;
  const membership = statusCard[member?.status ?? ""] ?? { icon: "❔", color: "blue" };

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingState label="Loading your dashboard..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="space-y-8">
          <PageHeader
            title="Member Dashboard"
            description={`Welcome back, ${member?.name || session?.user?.name || "Member"}`}
          />

          {!member && (
            <Alert tone="error">
              We could not find a membership linked to your account. Please contact the gym.
            </Alert>
          )}
          {overdue > 0 && (
            <Alert tone="error">
              You have {overdue} overdue {overdue === 1 ? "bill" : "bills"}. Please settle{" "}
              {overdue === 1 ? "it" : "them"} at the front desk.
            </Alert>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            <DashboardCard
              title="Membership Status"
              value={formatLabel(member?.status)}
              icon={membership.icon}
              color={membership.color}
            />
            <DashboardCard
              title="Unpaid Bills"
              value={unpaid}
              icon="📄"
              color={overdue > 0 ? "red" : "yellow"}
            />
            <DashboardCard
              title="Package"
              value={member?.packageId?.name || "N/A"}
              icon="📦"
              color="orange"
            />
            <DashboardCard
              title="Days Since Joined"
              value={daysSinceJoined}
              icon="📅"
              color="blue"
            />
          </div>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">Quick Links</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <QuickLink
                href="/member/bills"
                icon="🧾"
                title="View Bills"
                description="Check receipts & payment history"
              />
              <QuickLink
                href="/member/notifications"
                icon="🔔"
                title="Notifications"
                description="Announcements & reminders"
              />
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
