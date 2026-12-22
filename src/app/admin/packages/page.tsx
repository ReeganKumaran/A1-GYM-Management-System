"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { PackageCard, cardGrid, type Package } from "@/components/CatalogCards";
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Spinner,
  inputClasses,
  labelClasses,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { apiFetch, getErrorMessage } from "@/lib/api";

const emptyForm = {
  name: "",
  duration: "",
  durationUnit: "months",
  price: "",
  description: "",
  features: "",
};

export default function PackagesPage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setPackages(await apiFetch<Package[]>("/api/packages"));
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      await apiFetch("/api/packages", {
        method: "POST",
        body: {
          ...formData,
          duration: parseInt(formData.duration, 10),
          price: parseFloat(formData.price),
          features: Array.from(
            new Set(formData.features.split(",").map((f) => f.trim()).filter(Boolean))
          ),
        },
      });
      setNotice(`Package "${formData.name.trim()}" added.`);
      setFormData(emptyForm);
      setShowForm(false);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || loadError) {
    return (
      <DashboardLayout>
        {loading ? (
          <LoadingState label="Loading packages..." />
        ) : (
          <ErrorState message={loadError} onRetry={load} />
        )}
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader title="Fee Packages" description="Manage gym membership packages">
          <button
            type="button"
            aria-expanded={showForm}
            onClick={() => setShowForm((open) => !open)}
            className={showForm ? secondaryButton : primaryButton}
          >
            {showForm ? "Cancel" : "+ Add Package"}
          </button>
        </PageHeader>

        {error && (
          <Alert tone="error" onDismiss={() => setError("")}>
            {error}
          </Alert>
        )}
        {notice && (
          <Alert tone="success" onDismiss={() => setNotice("")}>
            {notice}
          </Alert>
        )}

        {showForm && (
          <section className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Add New Package</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="package-name" className={labelClasses}>
                    Package Name
                  </label>
                  <input
                    id="package-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Premium Monthly"
                    className={inputClasses}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="package-price" className={labelClasses}>
                    Price ($)
                  </label>
                  <input
                    id="package-price"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    className={inputClasses}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="package-duration" className={labelClasses}>
                    Duration
                  </label>
                  <input
                    id="package-duration"
                    name="duration"
                    type="number"
                    min="1"
                    step="1"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="Enter duration"
                    className={inputClasses}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="package-unit" className={labelClasses}>
                    Duration Unit
                  </label>
                  <select
                    id="package-unit"
                    name="durationUnit"
                    value={formData.durationUnit}
                    onChange={handleChange}
                    className={inputClasses}
                  >
                    <option value="days">Days</option>
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="package-description" className={labelClasses}>
                  Description
                </label>
                <textarea
                  id="package-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Package description"
                  rows={3}
                  className={inputClasses}
                  required
                />
              </div>
              <div>
                <label htmlFor="package-features" className={labelClasses}>
                  Features (comma-separated)
                </label>
                <input
                  id="package-features"
                  name="features"
                  type="text"
                  value={formData.features}
                  onChange={handleChange}
                  placeholder="e.g., Gym Access, Personal Trainer, Pool Access"
                  className={inputClasses}
                />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={submitting} className={primaryButton}>
                  {submitting && <Spinner />}
                  Add Package
                </button>
              </div>
            </form>
          </section>
        )}

        {packages.length === 0 ? (
          <EmptyState
            icon="📦"
            title="No packages yet"
            description="Add your first package to assign it to members."
          />
        ) : (
          <div className={cardGrid}>
            {packages.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} showStatus />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
