"use client";

import { useSession } from "next-auth/react";
import DashboardLayout from "@/components/DashboardLayout";
import DashboardCard from "@/components/DashboardCard";
import QuickLink from "@/components/QuickLink";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui";
import { useCatalog } from "@/lib/useCatalog";

export default function UserDashboard() {
  const { data: session } = useSession();
  const { packages, supplements, dietPlans, loading, error, reload } = useCatalog();

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingState label="Loading your dashboard..." />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="space-y-8">
          <PageHeader
            title="User Dashboard"
            description={`Welcome, ${session?.user?.name || "User"}`}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
            <DashboardCard
              title="Available Packages"
              value={packages.length}
              icon="📦"
              color="orange"
            />
            <DashboardCard
              title="Supplements"
              value={supplements.length}
              icon="💊"
              color="purple"
            />
            <DashboardCard title="Diet Plans" value={dietPlans.length} icon="🥗" color="blue" />
          </div>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">Quick Links</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <QuickLink
                href="/user/details"
                icon="📋"
                title="View Details"
                description="Profile, packages & diet plans"
              />
              <QuickLink
                href="/user/search"
                icon="🔍"
                title="Search Records"
                description="Packages, supplements & diets"
              />
              <QuickLink
                href="/user/notifications"
                icon="🔔"
                title="Notifications"
                description="Announcements & holidays"
              />
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
