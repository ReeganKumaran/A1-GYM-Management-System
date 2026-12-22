export type BillStatus = "paid" | "pending" | "overdue";

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "short",
  day: "numeric",
};

export function formatDate(value?: string | null): string {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString("en-US", DATE_FORMAT);
}

/**
 * Due dates come from a date picker and are stored as midnight UTC, so they
 * must be formatted in UTC or they show up a day early west of Greenwich.
 */
export function formatDueDate(value?: string | null): string {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleDateString("en-US", { ...DATE_FORMAT, timeZone: "UTC" });
}

export function formatCurrency(amount?: number | null): string {
  return (
    "$" +
    (amount ?? 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

/** "bank_transfer" -> "Bank Transfer", "upi" -> "UPI" */
export function formatLabel(value?: string | null): string {
  if (!value) return "N/A";
  if (value.toLowerCase() === "upi") return "UPI";
  return value.replace(/_/g, " ").replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

/** { duration: 1, durationUnit: "months" } -> "1 month" */
export function formatDuration(duration: number, unit = "months"): string {
  return `${duration} ${duration === 1 ? unit.replace(/s$/, "") : unit}`;
}

function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** A pending bill becomes overdue once its due date has fully passed. */
export function getBillStatus(
  bill: { status: BillStatus; dueDate?: string | null },
  now: Date = new Date()
): BillStatus {
  if (bill.status !== "pending" || !bill.dueDate) return bill.status;
  return bill.dueDate.slice(0, 10) < toDateKey(now) ? "overdue" : "pending";
}

/** Members are populated on bills; deleted members come back as null. */
export function getMemberName(member?: { name?: string } | string | null): string {
  if (!member) return "Deleted member";
  if (typeof member === "string") return member;
  return member.name || "Unknown";
}

export function getMemberId(member?: { _id?: string } | string | null): string {
  if (!member) return "N/A";
  return typeof member === "string" ? member : member._id || "N/A";
}

/**
 * Quotes a CSV cell. Cells that a spreadsheet would run as a formula are
 * prefixed with an apostrophe (phone numbers such as "+91 98..." are kept).
 */
export function toCsvCell(value: unknown): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text) && !/^[+-]?[\d\s().-]+$/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(header: string[], rows: unknown[][]): string {
  return [header, ...rows].map((row) => row.map(toCsvCell).join(",")).join("\r\n");
}
