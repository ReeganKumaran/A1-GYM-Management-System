"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import BillCard from "@/components/BillCard";
import {
  Alert,
  EmptyState,
  ErrorState,
  FilterTabs,
  LoadingState,
  PageHeader,
} from "@/components/ui";
import { apiFetch, getErrorMessage } from "@/lib/api";
import {
  formatLabel,
  getBillStatus,
  getMemberId,
  getMemberName,
  type BillStatus,
} from "@/lib/format";
import { downloadReceipt, type ReceiptBill } from "@/lib/receipt";

interface ApiBill extends Omit<ReceiptBill, "memberId" | "memberName"> {
  // The API populates the member document on each bill.
  memberId: { _id: string; name: string } | string | null;
}

type StatusFilter = "all" | BillStatus;
const FILTERS: StatusFilter[] = ["all", "paid", "pending", "overdue"];

export default function MemberBills() {
  const [bills, setBills] = useState<ReceiptBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // The API only returns the signed-in member's own bills.
      const data = await apiFetch<ApiBill[]>("/api/bills");
      setBills(
        data.map((bill) => ({
          ...bill,
          memberId: getMemberId(bill.memberId),
          memberName: getMemberName(bill.memberId),
          status: getBillStatus(bill),
        }))
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDownload(bill: ReceiptBill) {
    setDownloadError("");
    try {
      await downloadReceipt(bill);
    } catch {
      setDownloadError("The receipt could not be generated. Please try again.");
    }
  }

  const visibleBills = filter === "all" ? bills : bills.filter((b) => b.status === filter);

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingState label="Loading your bills..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <PageHeader title="Bill Receipts" description="View and download your payment receipts" />

          {downloadError && (
            <Alert tone="error" onDismiss={() => setDownloadError("")}>
              {downloadError}
            </Alert>
          )}

          <FilterTabs
            label="Filter bills by status"
            value={filter}
            onChange={setFilter}
            options={FILTERS.map((value) => ({
              value,
              label: formatLabel(value),
              count: value === "all" ? undefined : bills.filter((b) => b.status === value).length,
            }))}
          />

          {visibleBills.length === 0 ? (
            <EmptyState
              icon="🧾"
              title="No bills found"
              description={
                filter === "all" ? "You have no bill records yet" : `No ${filter} bills to display`
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {visibleBills.map((bill) => (
                <div key={bill._id} className="space-y-3">
                  <BillCard
                    bill={{
                      ...bill,
                      memberName: undefined,
                      paymentMethod: formatLabel(bill.paymentMethod),
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleDownload(bill)}
                    aria-label={`Download receipt for ${bill.description}`}
                    className="w-full py-2.5 rounded-lg bg-orange-500/10 border border-orange-500/30 text-orange-400 hover:bg-orange-500/20 transition-colors text-sm font-medium"
                  >
                    Download Receipt
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
