import { formatCurrency, formatDate, formatDueDate } from "@/lib/format";

interface Bill {
  memberId: string;
  memberName?: string;
  amount: number;
  date: string;
  dueDate: string;
  description: string;
  status: "paid" | "pending" | "overdue";
  paymentMethod: string;
}

interface BillCardProps {
  bill: Bill;
}

const statusStyles: Record<string, { bg: string; text: string }> = {
  paid: { bg: "bg-green-500/15", text: "text-green-400" },
  pending: { bg: "bg-yellow-500/15", text: "text-yellow-400" },
  overdue: { bg: "bg-red-500/15", text: "text-red-400" },
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-gray-400 shrink-0">{label}</dt>
      <dd className="text-gray-200 text-right break-all">{children}</dd>
    </div>
  );
}

export default function BillCard({ bill }: BillCardProps) {
  const status = statusStyles[bill.status] || statusStyles.pending;

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <p className="text-sm text-gray-400 break-words">{bill.description}</p>
          <p className="mt-1 text-2xl font-bold text-white">{formatCurrency(bill.amount)}</p>
        </div>
        <span
          className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.text}`}
        >
          {bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}
        </span>
      </div>

      <dl className="space-y-2 text-sm">
        {bill.memberName && <Row label="Member">{bill.memberName}</Row>}
        <Row label="Bill Date">{formatDate(bill.date)}</Row>
        <Row label="Due Date">{formatDueDate(bill.dueDate)}</Row>
        <Row label="Payment Method">{bill.paymentMethod}</Row>
        <Row label="Member ID">
          <span className="font-mono text-xs">{bill.memberId}</span>
        </Row>
      </dl>
    </div>
  );
}
