import { StatusBadge } from "@/components/ui";
import { formatCurrency, formatDuration, formatLabel } from "@/lib/format";

export interface Package {
  _id: string;
  name: string;
  price: number;
  duration: number;
  durationUnit: "days" | "months" | "years";
  features: string[];
  description?: string;
  isActive?: boolean;
}

export interface Supplement {
  _id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  description?: string;
}

export interface DietPlan {
  _id: string;
  title: string;
  category: string;
  totalCalories: number;
  meals: { name: string; time: string; items: string[]; calories: number }[];
  description?: string;
}

const cardClasses =
  "h-full rounded-xl border border-gray-800 bg-gray-900/60 p-6 hover:border-orange-500/40 transition-colors";

export const cardGrid = "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6";

export function PackageCard({ pkg, showStatus }: { pkg: Package; showStatus?: boolean }) {
  return (
    <article className={cardClasses}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">{pkg.name}</h3>
        {showStatus && <StatusBadge status={pkg.isActive === false ? "inactive" : "active"} />}
      </div>
      <p className="mt-1 mb-3">
        <span className="text-orange-400 font-bold text-2xl">{formatCurrency(pkg.price)}</span>
        <span className="text-sm text-gray-400">
          {" "}
          / {formatDuration(pkg.duration, pkg.durationUnit)}
        </span>
      </p>
      {pkg.description && <p className="text-sm text-gray-400 mb-4">{pkg.description}</p>}
      {pkg.features?.length > 0 && (
        <ul className="space-y-2">
          {pkg.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm text-gray-300">
              <span className="text-orange-400" aria-hidden="true">
                ✓
              </span>
              {feature}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function SupplementCard({ supplement }: { supplement: Supplement }) {
  return (
    <article className={cardClasses}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-lg font-semibold text-white">{supplement.name}</h3>
        <span className="text-orange-400 font-bold text-lg">
          {formatCurrency(supplement.price)}
        </span>
      </div>
      <div className="flex items-center gap-3 mb-3">
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-300">
          {supplement.category}
        </span>
        <span className={`text-sm ${supplement.stock > 0 ? "text-green-400" : "text-red-400"}`}>
          {supplement.stock > 0 ? `${supplement.stock} in stock` : "Out of stock"}
        </span>
      </div>
      {supplement.description && (
        <p className="text-sm text-gray-400 leading-relaxed">{supplement.description}</p>
      )}
    </article>
  );
}

export function DietPlanCard({ plan }: { plan: DietPlan }) {
  return (
    <article className={cardClasses}>
      <h3 className="text-lg font-semibold text-white mb-2">{plan.title}</h3>
      <div className="flex items-center gap-3 mb-3">
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-300">
          {formatLabel(plan.category)}
        </span>
        <span className="text-sm text-orange-400 font-medium">{plan.totalCalories} kcal</span>
      </div>
      {plan.description && (
        <p className="text-sm text-gray-400 mb-4 leading-relaxed">{plan.description}</p>
      )}
      {plan.meals?.length > 0 && (
        <ul aria-label="Meals" className="divide-y divide-gray-800 border-t border-gray-800">
          {plan.meals.map((meal, index) => (
            <li key={index} className="py-2.5 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-gray-200 font-medium">
                  {meal.name} <span className="text-xs text-gray-400">{meal.time}</span>
                </span>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {meal.calories} kcal
                </span>
              </div>
              {meal.items?.length > 0 && (
                <p className="text-xs text-gray-400 mt-0.5">{meal.items.join(", ")}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/** Case-insensitive match of a search query against any of the given fields. */
export function matchesQuery(query: string, ...fields: (string | undefined)[]): boolean {
  const q = query.trim().toLowerCase();
  return !q || fields.some((field) => field?.toLowerCase().includes(q));
}
