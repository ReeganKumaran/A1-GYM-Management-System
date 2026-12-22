"use client";

import { useSession } from "next-auth/react";
import DashboardLayout from "@/components/DashboardLayout";
import { DietPlanCard, PackageCard, cardGrid } from "@/components/CatalogCards";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/ui";
import { formatLabel } from "@/lib/format";
import { useCatalog } from "@/lib/useCatalog";

export default function UserDetails() {
  const { data: session } = useSession();
  const { packages, dietPlans, loading, error, reload } = useCatalog();

  const profile = [
    { label: "Full Name", value: session?.user?.name },
    { label: "Email Address", value: session?.user?.email },
    { label: "Account Role", value: formatLabel(session?.user?.role) },
  ];

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingState label="Loading details..." />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="space-y-8">
          <PageHeader
            title="View Details"
            description="Your profile, available packages, and diet plans"
          />

          <section className="rounded-xl border border-gray-800 bg-gray-900/60 p-6">
            <h2 className="text-xl font-semibold text-white mb-5">Profile Information</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {profile.map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-sm text-gray-400">{item.label}</dt>
                  <dd className="mt-1 text-lg text-white font-medium break-words">
                    {item.value || "N/A"}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">Available Packages</h2>
            {packages.length === 0 ? (
              <EmptyState icon="📦" title="No packages available" />
            ) : (
              <div className={cardGrid}>
                {packages.map((pkg) => (
                  <PackageCard key={pkg._id} pkg={pkg} />
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">Diet Plans Overview</h2>
            {dietPlans.length === 0 ? (
              <EmptyState icon="🥗" title="No diet plans available" />
            ) : (
              <div className={cardGrid}>
                {dietPlans.map((plan) => (
                  <DietPlanCard key={plan._id} plan={plan} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
