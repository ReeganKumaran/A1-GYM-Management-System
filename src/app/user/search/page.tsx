"use client";

import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import SearchBar from "@/components/SearchBar";
import {
  DietPlanCard,
  PackageCard,
  SupplementCard,
  cardGrid,
  matchesQuery,
} from "@/components/CatalogCards";
import { EmptyState, ErrorState, FilterTabs, LoadingState, PageHeader } from "@/components/ui";
import { formatDuration, formatLabel } from "@/lib/format";
import { useCatalog } from "@/lib/useCatalog";

type Tab = "packages" | "supplements" | "diet";

const emptyStates: Record<Tab, { icon: string; title: string }> = {
  packages: { icon: "📦", title: "No packages found" },
  supplements: { icon: "💊", title: "No supplements found" },
  diet: { icon: "🥗", title: "No diet plans found" },
};

export default function UserSearch() {
  const { packages, supplements, dietPlans, loading, error, reload } = useCatalog();
  const [activeTab, setActiveTab] = useState<Tab>("packages");
  const [query, setQuery] = useState("");

  const results = {
    packages: packages
      .filter((p) =>
        matchesQuery(
          query,
          p.name,
          p.description,
          formatDuration(p.duration, p.durationUnit),
          ...(p.features ?? [])
        )
      )
      .map((p) => <PackageCard key={p._id} pkg={p} />),
    supplements: supplements
      .filter((s) => matchesQuery(query, s.name, s.category, s.description))
      .map((s) => <SupplementCard key={s._id} supplement={s} />),
    diet: dietPlans
      .filter((d) =>
        matchesQuery(
          query,
          d.title,
          formatLabel(d.category),
          d.description,
          ...(d.meals ?? []).flatMap((meal) => [meal.name, ...(meal.items ?? [])])
        )
      )
      .map((d) => <DietPlanCard key={d._id} plan={d} />),
  };

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingState label="Loading records..." />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="space-y-6">
          <PageHeader
            title="Search Records"
            description="Browse packages, supplements, and diet plans"
          />

          <SearchBar
            onSearch={setQuery}
            placeholder="Search packages, supplements, diet plans..."
          />

          <FilterTabs
            label="Record type"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { value: "packages", label: "Packages", count: results.packages.length },
              { value: "supplements", label: "Supplements", count: results.supplements.length },
              { value: "diet", label: "Diet Plans", count: results.diet.length },
            ]}
          />

          {results[activeTab].length === 0 ? (
            <EmptyState
              {...emptyStates[activeTab]}
              description={query.trim() ? `Nothing matches "${query.trim()}"` : undefined}
            />
          ) : (
            <div className={cardGrid}>{results[activeTab]}</div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
