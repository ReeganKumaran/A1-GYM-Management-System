"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import type { DietPlan } from "@/components/CatalogCards";
import {
  Alert,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
  Spinner,
  deleteButton,
  editButton,
  inputClasses,
  labelClasses,
  primaryButton,
} from "@/components/ui";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { formatLabel } from "@/lib/format";

const CATEGORIES = ["weight_loss", "muscle_gain", "maintenance", "general"];

const categoryStyles: Record<string, string> = {
  weight_loss: "bg-red-500/15 text-red-300",
  muscle_gain: "bg-blue-500/15 text-blue-300",
  maintenance: "bg-green-500/15 text-green-300",
  general: "bg-purple-500/15 text-purple-300",
};

const emptyMeal = { name: "", time: "", items: "", calories: "" };
type MealInput = typeof emptyMeal;

const MEAL_FIELDS: {
  key: keyof MealInput;
  label: string;
  placeholder: string;
  type: "text" | "number";
  required: boolean;
}[] = [
  { key: "name", label: "Meal", placeholder: "e.g., Breakfast", type: "text", required: true },
  { key: "time", label: "Time", placeholder: "e.g., 8:00 AM", type: "text", required: true },
  { key: "items", label: "Items", placeholder: "Comma-separated", type: "text", required: false },
  { key: "calories", label: "Calories", placeholder: "kcal", type: "number", required: true },
];

function DietPlanForm({
  plan,
  onSaved,
}: {
  plan?: DietPlan;
  onSaved: (message: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(plan?.title ?? "");
  const [category, setCategory] = useState(plan?.category ?? "general");
  const [description, setDescription] = useState(plan?.description ?? "");
  const [meals, setMeals] = useState<MealInput[]>(
    plan?.meals?.length
      ? plan.meals.map((meal) => ({
          name: meal.name,
          time: meal.time,
          items: (meal.items ?? []).join(", "),
          calories: meal.calories.toString(),
        }))
      : [emptyMeal]
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const totalCalories = meals.reduce((sum, meal) => sum + (parseInt(meal.calories, 10) || 0), 0);

  function updateMeal(index: number, field: keyof MealInput, value: string) {
    setMeals((prev) =>
      prev.map((meal, i) => (i === index ? { ...meal, [field]: value } : meal))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiFetch(plan ? `/api/diet?id=${plan._id}` : "/api/diet", {
        method: plan ? "PUT" : "POST",
        body: {
          title,
          category,
          description,
          totalCalories,
          meals: meals.map((meal) => ({
            name: meal.name.trim(),
            time: meal.time.trim(),
            items: meal.items.split(",").map((item) => item.trim()).filter(Boolean),
            calories: parseInt(meal.calories, 10) || 0,
          })),
        },
      });
      await onSaved(`"${title.trim()}" was ${plan ? "updated" : "added"}.`);
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="diet-title" className={labelClasses}>
            Title
          </label>
          <input
            id="diet-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Diet plan title"
            className={inputClasses}
            required
          />
        </div>
        <div>
          <label htmlFor="diet-category" className={labelClasses}>
            Category
          </label>
          <select
            id="diet-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClasses}
          >
            {CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {formatLabel(value)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="diet-description" className={labelClasses}>
          Description
        </label>
        <textarea
          id="diet-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Diet plan description"
          rows={3}
          className={inputClasses}
          required
        />
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-300">Meals (Total: {totalCalories} kcal)</h3>
        <button
          type="button"
          onClick={() => setMeals((prev) => [...prev, emptyMeal])}
          className="text-sm text-orange-400 hover:text-orange-300 transition-colors"
        >
          + Add Meal
        </button>
      </div>
      <div className="space-y-3">
        {meals.map((meal, index) => (
          <fieldset
            key={index}
            className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4 min-w-0"
          >
            <legend className="sr-only">Meal {index + 1}</legend>
            <div className="flex items-center justify-between mb-3">
              <span aria-hidden="true" className="text-sm font-medium text-gray-300">
                Meal {index + 1}
              </span>
              {meals.length > 1 && (
                <button
                  type="button"
                  onClick={() => setMeals((prev) => prev.filter((_, i) => i !== index))}
                  aria-label={`Remove meal ${index + 1}`}
                  className="text-xs text-red-400 hover:text-red-300 transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MEAL_FIELDS.map((field) => (
                <div key={field.key}>
                  <label htmlFor={`meal-${index}-${field.key}`} className={labelClasses}>
                    {field.label}
                  </label>
                  <input
                    id={`meal-${index}-${field.key}`}
                    type={field.type}
                    min={field.type === "number" ? 0 : undefined}
                    value={meal[field.key]}
                    onChange={(e) => updateMeal(index, field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className={inputClasses}
                    required={field.required}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={submitting} className={primaryButton}>
          {submitting && <Spinner />}
          {plan ? "Save Changes" : "Add Diet Plan"}
        </button>
      </div>
    </form>
  );
}

export default function DietPage() {
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  // "new" opens the add dialog, a plan opens the edit dialog.
  const [editing, setEditing] = useState<DietPlan | "new" | null>(null);
  const [toDelete, setToDelete] = useState<DietPlan | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setDietPlans(await apiFetch<DietPlan[]>("/api/diet"));
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSaved(message: string) {
    setEditing(null);
    setNotice(message);
    await load();
  }

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await apiFetch(`/api/diet?id=${toDelete._id}`, { method: "DELETE" });
      setNotice(`"${toDelete.title}" was deleted.`);
      setToDelete(null);
      await load();
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  if (loading || loadError) {
    return (
      <DashboardLayout>
        {loading ? (
          <LoadingState label="Loading diet plans..." />
        ) : (
          <ErrorState message={loadError} onRetry={load} />
        )}
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader title="Diet Plans" description="Manage diet plans and meal schedules">
          <button type="button" onClick={() => setEditing("new")} className={primaryButton}>
            + Add Diet Plan
          </button>
        </PageHeader>

        {notice && (
          <Alert tone="success" onDismiss={() => setNotice("")}>
            {notice}
          </Alert>
        )}

        {dietPlans.length === 0 ? (
          <EmptyState
            icon="🥗"
            title="No diet plans yet"
            description="Add your first diet plan for members and users to browse."
          />
        ) : (
          <div className="space-y-4">
            {dietPlans.map((plan) => {
              const isExpanded = expandedId === plan._id;
              const mealCount = plan.meals?.length ?? 0;

              return (
                <article
                  key={plan._id}
                  className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden hover:border-orange-500/20 transition-colors"
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`plan-${plan._id}`}
                    onClick={() => setExpandedId(isExpanded ? null : plan._id)}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left focus-visible:outline-offset-[-2px]"
                  >
                    <span className="min-w-0">
                      <span className="block text-base font-semibold text-white">{plan.title}</span>
                      <span className="flex flex-wrap items-center gap-2 mt-1 text-xs text-gray-400">
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold ${
                            categoryStyles[plan.category] || categoryStyles.general
                          }`}
                        >
                          {formatLabel(plan.category)}
                        </span>
                        <span>{plan.totalCalories} kcal</span>
                        <span>
                          {mealCount} {mealCount === 1 ? "meal" : "meals"}
                        </span>
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`text-gray-400 text-lg transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    >
                      &#9662;
                    </span>
                  </button>

                  {isExpanded && (
                    <div id={`plan-${plan._id}`} className="border-t border-gray-800 p-5 space-y-4">
                      <p className="text-sm text-gray-300">{plan.description}</p>

                      {mealCount > 0 && (
                        <ul aria-label="Meals" className="space-y-2">
                          {plan.meals.map((meal, i) => (
                            <li
                              key={i}
                              className="bg-gray-800/50 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                            >
                              <div>
                                <span className="text-sm font-medium text-white">{meal.name}</span>{" "}
                                <span className="text-xs text-gray-400">{meal.time}</span>
                                {meal.items?.length > 0 && (
                                  <p className="text-xs text-gray-300 mt-1">
                                    {meal.items.join(", ")}
                                  </p>
                                )}
                              </div>
                              <span className="text-sm font-semibold text-orange-400 whitespace-nowrap">
                                {meal.calories} kcal
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditing(plan)}
                          aria-label={`Edit ${plan.title}`}
                          className={editButton}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError("");
                            setToDelete(plan);
                          }}
                          aria-label={`Delete ${plan.title}`}
                          className={deleteButton}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {editing && (
        <Modal
          title={editing === "new" ? "Add New Diet Plan" : "Edit Diet Plan"}
          size="lg"
          onClose={() => setEditing(null)}
        >
          <DietPlanForm plan={editing === "new" ? undefined : editing} onSaved={handleSaved} />
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete diet plan"
          message={
            <>
              Delete <strong className="text-white">{toDelete.title}</strong>? This action cannot be
              undone.
            </>
          }
          confirmLabel="Delete"
          busy={deleting}
          error={deleteError}
          onConfirm={handleDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </DashboardLayout>
  );
}
