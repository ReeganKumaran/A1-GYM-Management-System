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
  Spinner,
  StatusBadge,
  editButton,
  inputClasses,
  labelClasses,
  primaryButton,
  secondaryButton,
  successButton,
} from "@/components/ui";
import { apiFetch, getErrorMessage } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatDueDate,
  formatLabel,
  getBillStatus,
  getMemberId,
  getMemberName,
  type BillStatus,
} from "@/lib/format";

interface Member {
  _id: string;
  name: string;
  email: string;
}

interface Bill {
  _id: string;
  memberId: { _id: string; name: string } | string | null;
  amount: number;
  date: string;
  dueDate: string;
  description: string;
  status: BillStatus;
  paymentMethod?: string;
}

type StatusFilter = "all" | BillStatus;
const FILTERS: StatusFilter[] = ["all", "paid", "pending", "overdue"];
const PAYMENT_METHODS = ["cash", "card", "upi", "bank_transfer", "other"];
const COLUMNS = ["Member", "Amount", "Description", "Date", "Due Date", "Status", "Actions"];

const emptyForm = {
  memberId: "",
  amount: "",
  description: "",
  dueDate: "",
  paymentMethod: "cash",
  status: "pending",
};

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [formData, setFormData] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const [billsData, membersData] = await Promise.all([
        apiFetch<Bill[]>("/api/bills"),
        apiFetch<Member[]>("/api/members"),
      ]);
      setBills(billsData);
      setMembers(membersData);
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleCreateBill(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      await apiFetch("/api/bills", {
        method: "POST",
        body: { ...formData, amount: parseFloat(formData.amount) },
      });
      setFormData(emptyForm);
      setShowForm(false);
      setNotice("Bill created.");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSetStatus(bill: Bill, status: BillStatus) {
    setError("");
    setNotice("");
    setUpdatingId(bill._id);
    try {
      const updated = await apiFetch<Bill>(`/api/bills?id=${bill._id}`, {
        method: "PUT",
        body: { status },
      });
      setBills((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
      setNotice(
        `Bill for ${getMemberName(updated.memberId)} marked as ${
          status === "paid" ? "paid" : "unpaid"
        }.`
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  }

  function renderStatusAction(bill: Bill) {
    const paid = bill.status === "paid";
    const busy = updatingId === bill._id;
    return (
      <button
        type="button"
        disabled={busy}
        onClick={() => handleSetStatus(bill, paid ? "pending" : "paid")}
        aria-label={`Mark ${bill.description} for ${getMemberName(bill.memberId)} as ${
          paid ? "unpaid" : "paid"
        }`}
        className={`${paid ? editButton : successButton} whitespace-nowrap`}
      >
        {busy && <Spinner className="w-3 h-3 border-2" />}
        {paid ? "Mark unpaid" : "Mark paid"}
      </button>
    );
  }

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingState label="Loading bills..." />
      </DashboardLayout>
    );
  }

  if (loadError) {
    return (
      <DashboardLayout>
        <ErrorState message={loadError} onRetry={load} />
      </DashboardLayout>
    );
  }

  // Pending bills past their due date are shown as overdue.
  const billsWithStatus = bills.map((bill) => ({ ...bill, status: getBillStatus(bill) }));
  const visibleBills =
    filter === "all" ? billsWithStatus : billsWithStatus.filter((b) => b.status === filter);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="Bills Management"
          description={`${bills.length} total ${bills.length === 1 ? "bill" : "bills"}`}
        >
          <div className="flex bg-gray-800 rounded-lg p-1" role="group" aria-label="View mode">
            {(["table", "cards"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 text-sm rounded-md capitalize transition-colors ${
                  viewMode === mode
                    ? "bg-orange-500 text-gray-950 font-medium"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-expanded={showForm}
            onClick={() => setShowForm((open) => !open)}
            className={showForm ? secondaryButton : primaryButton}
          >
            {showForm ? "Cancel" : "+ Create Bill"}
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
            <h2 className="text-lg font-semibold text-white mb-4">Create New Bill</h2>
            <form onSubmit={handleCreateBill} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bill-member" className={labelClasses}>
                    Member
                  </label>
                  <select
                    id="bill-member"
                    name="memberId"
                    value={formData.memberId}
                    onChange={handleChange}
                    className={inputClasses}
                    required
                  >
                    <option value="">Select a member</option>
                    {members.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name} ({m.email})
                      </option>
                    ))}
                  </select>
                  {members.length === 0 && (
                    <p className="mt-1 text-xs text-yellow-400">
                      No members yet. Add one on the Members page first.
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="bill-amount" className={labelClasses}>
                    Amount ($)
                  </label>
                  <input
                    id="bill-amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="Enter amount"
                    className={inputClasses}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="bill-description" className={labelClasses}>
                    Description
                  </label>
                  <input
                    id="bill-description"
                    name="description"
                    type="text"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="e.g., Monthly membership fee"
                    className={inputClasses}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="bill-due" className={labelClasses}>
                    Due Date
                  </label>
                  <input
                    id="bill-due"
                    name="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={handleChange}
                    className={inputClasses}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="bill-method" className={labelClasses}>
                    Payment Method
                  </label>
                  <select
                    id="bill-method"
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    className={inputClasses}
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {formatLabel(method)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bill-status" className={labelClasses}>
                    Status
                  </label>
                  <select
                    id="bill-status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className={inputClasses}
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Already paid</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={submitting} className={primaryButton}>
                  {submitting && <Spinner />}
                  Create Bill
                </button>
              </div>
            </form>
          </section>
        )}

        <FilterTabs
          label="Filter bills by status"
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((value) => ({
            value,
            label: formatLabel(value),
            count:
              value === "all"
                ? undefined
                : billsWithStatus.filter((b) => b.status === value).length,
          }))}
        />

        {visibleBills.length === 0 ? (
          <EmptyState
            icon="💰"
            title={filter === "all" ? "No bills yet" : `No ${filter} bills`}
            description={filter === "all" ? "Create your first bill to get started." : undefined}
          />
        ) : viewMode === "table" ? (
          <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  {COLUMNS.map((column) => (
                    <th
                      key={column}
                      scope="col"
                      className="text-left py-3 px-4 text-gray-400 font-medium whitespace-nowrap"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleBills.map((bill) => (
                  <tr
                    key={bill._id}
                    className="border-b border-gray-800/50 last:border-0 hover:bg-gray-800/30 transition-colors"
                  >
                    <td className="py-3 px-4 text-white font-medium">
                      {getMemberName(bill.memberId)}
                    </td>
                    <td className="py-3 px-4 text-gray-300">{formatCurrency(bill.amount)}</td>
                    <td className="py-3 px-4 text-gray-300">{bill.description}</td>
                    <td className="py-3 px-4 text-gray-300 whitespace-nowrap">
                      {formatDate(bill.date)}
                    </td>
                    <td className="py-3 px-4 text-gray-300 whitespace-nowrap">
                      {formatDueDate(bill.dueDate)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={bill.status} />
                    </td>
                    <td className="py-3 px-4">{renderStatusAction(bill)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleBills.map((bill) => (
              <div key={bill._id} className="space-y-2">
                <BillCard
                  bill={{
                    ...bill,
                    memberId: getMemberId(bill.memberId),
                    memberName: getMemberName(bill.memberId),
                    paymentMethod: formatLabel(bill.paymentMethod),
                  }}
                />
                <div className="flex justify-end">{renderStatusAction(bill)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
