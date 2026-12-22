"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch, getErrorMessage } from "./api";
import type { DietPlan, Package, Supplement } from "@/components/CatalogCards";

/** Everything the gym offers: active packages, supplements and diet plans. */
export function useCatalog() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [supplements, setSupplements] = useState<Supplement[]>([]);
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [packagesData, supplementsData, dietData] = await Promise.all([
        apiFetch<Package[]>("/api/packages"),
        apiFetch<Supplement[]>("/api/supplements"),
        apiFetch<DietPlan[]>("/api/diet"),
      ]);
      setPackages(packagesData.filter((pkg) => pkg.isActive !== false));
      setSupplements(supplementsData);
      setDietPlans(dietData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { packages, supplements, dietPlans, loading, error, reload };
}
