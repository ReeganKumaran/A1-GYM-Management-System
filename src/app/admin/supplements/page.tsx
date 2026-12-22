"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { cardGrid, type Supplement } from "@/components/CatalogCards";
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
import { formatCurrency } from "@/lib/format";

const CATEGORIES = ["Protein", "Creatine", "Pre-Workout", "Vitamins", "Other"];

function SupplementForm({
  supplement,
  onSaved,
}: {
  supplement?: Supplement;
  onSaved: (message: string) => Promise<void>;
}) {
  const [formData, setFormData] = useState({
    name: supplement?.name ?? "",
    price: supplement?.price.toString() ?? "",
    category: supplement?.category ?? CATEGORIES[0],
    stock: supplement?.stock.toString() ?? "",
    description: supplement?.description ?? "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Keep a category that is not in the default list selectable when editing.
  const categories = CATEGORIES.includes(formData.category)
    ? CATEGORIES
    : [...CATEGORIES, formData.category];

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiFetch(supplement ? `/api/supplements?id=${supplement._id}` : "/api/supplements", {
        method: supplement ? "PUT" : "POST",
        body: {
          ...formData,
          price: parseFloat(formData.price),
          stock: parseInt(formData.stock, 10),
        },
      });
      await onSaved(`${formData.name.trim()} was ${supplement ? "updated" : "added"}.`);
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
          <label htmlFor="supplement-name" className={labelClasses}>
            Name
          </label>
          <input
            id="supplement-name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="Supplement name"
            className={inputClasses}
            required
          />
        </div>
        <div>
          <label htmlFor="supplement-price" className={labelClasses}>
            Price ($)
          </label>
          <input
            id="supplement-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            placeholder="Price"
            className={inputClasses}
            required
          />
        </div>
        <div>
          <label htmlFor="supplement-category" className={labelClasses}>
            Category
          </label>
          <select
            id="supplement-category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={inputClasses}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="supplement-stock" className={labelClasses}>
            Stock
          </label>
          <input
            id="supplement-stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={formData.stock}
            onChange={handleChange}
            placeholder="Stock quantity"
            className={inputClasses}
            required
          />
        </div>
      </div>
      <div>
        <label htmlFor="supplement-description" className={labelClasses}>
          Description
        </label>
        <textarea
          id="supplement-description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Supplement description"
          rows={3}
          className={inputClasses}
          required
        />
      </div>
      <div className="flex justify-end">
        <button type="submit" disabled={submitting} className={primaryButton}>
          {submitting && <Spinner />}
          {supplement ? "Save Changes" : "Add Supplement"}
        </button>
      </div>
    </form>
  );
}

function stockColor(stock: number): string {
  if (stock > 10) return "text-green-400";
  return stock > 0 ? "text-yellow-400" : "text-red-400";
}

export default function SupplementsPage() {
  const [supplements, setSupplements] = useState<Supplement[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  // "new" opens the add dialog, a supplement opens the edit dialog.
  const [editing, setEditing] = useState<Supplement | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Supplement | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setSupplements(await apiFetch<Supplement[]>("/api/supplements"));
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
      await apiFetch(`/api/supplements?id=${toDelete._id}`, { method: "DELETE" });
      setNotice(`${toDelete.name} was deleted.`);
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
          <LoadingState label="Loading supplements..." />
        ) : (
          <ErrorState message={loadError} onRetry={load} />
        )}
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader title="Supplement Store" description="Manage gym supplements and inventory">
          <button type="button" onClick={() => setEditing("new")} className={primaryButton}>
            + Add Supplement
          </button>
        </PageHeader>

        {notice && (
          <Alert tone="success" onDismiss={() => setNotice("")}>
            {notice}
          </Alert>
        )}

        {supplements.length === 0 ? (
          <EmptyState
            icon="💊"
            title="No supplements yet"
            description="Add your first supplement to stock the store."
          />
        ) : (
          <div className={cardGrid}>
            {supplements.map((supplement) => (
              <article
                key={supplement._id}
                className="flex flex-col bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-orange-500/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="text-base font-semibold text-white mb-1">{supplement.name}</h3>
                    <span className="text-xs text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full">
                      {supplement.category}
                    </span>
                  </div>
                  <span className="text-lg font-bold text-orange-400">
                    {formatCurrency(supplement.price)}
                  </span>
                </div>
                <p className="text-sm text-gray-400 mb-4 flex-1">{supplement.description}</p>
                <div className="flex items-center justify-between gap-3">
                  <span className={`text-sm font-medium ${stockColor(supplement.stock)}`}>
                    {supplement.stock > 0 ? `Stock: ${supplement.stock}` : "Out of stock"}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(supplement)}
                      aria-label={`Edit ${supplement.name}`}
                      className={editButton}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError("");
                        setToDelete(supplement);
                      }}
                      aria-label={`Delete ${supplement.name}`}
                      className={deleteButton}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <Modal
          title={editing === "new" ? "Add New Supplement" : "Edit Supplement"}
          size="lg"
          onClose={() => setEditing(null)}
        >
          <SupplementForm
            supplement={editing === "new" ? undefined : editing}
            onSaved={handleSaved}
          />
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete supplement"
          message={
            <>
              Delete <strong className="text-white">{toDelete.name}</strong>? This action cannot be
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
