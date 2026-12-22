"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import {
  Alert,
  EmptyState,
  ErrorState,
  FilterTabs,
  LoadingState,
  PageHeader,
  Spinner,
  StatusBadge,
  secondaryButton,
} from "@/components/ui";
import { apiFetch, getErrorMessage } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatDueDate,
  formatLabel,
  getBillStatus,
  toCsv,
  type BillStatus,
} from "@/lib/format";

// Row shapes returned by /api/reports.
interface MemberRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  joinDate: string;
  package: string;
}

interface BillRow {
  id: string;
  memberName: string;
  amount: number;
  date: string;
  dueDate: string;
  status: BillStatus;
  description: string;
  paymentMethod: string;
}

type ReportType = "members" | "bills";

interface Report {
  title: string;
  columns: string[];
  /** Column widths in the PDF, in mm (landscape A4 leaves 269mm). */
  pdfWidths: number[];
  statusColumn: number;
  rows: { id: string; cells: string[] }[];
}

function buildReports(members: MemberRow[], bills: BillRow[]): Record<ReportType, Report> {
  return {
    members: {
      title: "Members Report",
      columns: ["Name", "Email", "Phone", "Status", "Package", "Join Date"],
      pdfWidths: [55, 74, 40, 25, 45, 30],
      statusColumn: 3,
      rows: members.map((m) => ({
        id: m.id,
        cells: [m.name, m.email, m.phone, m.status, m.package, formatDate(m.joinDate)],
      })),
    },
    bills: {
      title: "Bills Report",
      columns: ["Member", "Amount", "Description", "Date", "Due Date", "Status", "Payment"],
      pdfWidths: [50, 30, 74, 30, 30, 22, 33],
      statusColumn: 5,
      rows: bills.map((b) => ({
        id: b.id,
        cells: [
          b.memberName,
          formatCurrency(b.amount),
          b.description,
          formatDate(b.date),
          formatDueDate(b.dueDate),
          getBillStatus(b),
          b.paymentMethod === "N/A" ? "N/A" : formatLabel(b.paymentMethod),
        ],
      })),
    },
  };
}

function exportCSV(type: ReportType, report: Report) {
  const csv = toCsv(
    report.columns,
    report.rows.map((row) => row.cells)
  );
  // The BOM makes Excel read the file as UTF-8.
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${type}-report.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

async function exportPDF(type: ReportType, report: Report) {
  const { default: jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape" });
  const margin = 14;
  const lineHeight = 5;
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFontSize(18);
  doc.text(report.title, margin, 20);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(
    `Generated on ${formatDate(new Date().toISOString())} - ${report.rows.length} records`,
    margin,
    27
  );
  doc.setTextColor(0);
  doc.setFontSize(9);

  let y = 38;

  /** Wraps each cell inside its column and returns the height of the row. */
  function drawRow(lines: string[][]): number {
    let x = margin;
    lines.forEach((cell, i) => {
      doc.text(cell, x, y);
      x += report.pdfWidths[i];
    });
    return Math.max(...lines.map((cell) => cell.length)) * lineHeight + 3;
  }

  function drawHeader() {
    doc.setFont("helvetica", "bold");
    y += drawRow(report.columns.map((column) => [column]));
    doc.setDrawColor(200);
    doc.line(margin, y - lineHeight - 0.5, pageWidth - margin, y - lineHeight - 0.5);
    doc.setFont("helvetica", "normal");
  }

  drawHeader();
  report.rows.forEach(({ cells }) => {
    const lines = cells.map(
      (cell, i) => doc.splitTextToSize(cell, report.pdfWidths[i] - 3) as string[]
    );
    const height = Math.max(...lines.map((cell) => cell.length)) * lineHeight;
    if (y + height > pageHeight - margin) {
      doc.addPage();
      y = 20;
      drawHeader();
    }
    y += drawRow(lines);
  });

  doc.save(`${type}-report.pdf`);
}

export default function ReportsPage() {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [bills, setBills] = useState<BillRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [exportError, setExportError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<ReportType>("members");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [membersData, billsData] = await Promise.all([
        apiFetch<MemberRow[]>("/api/reports?type=members"),
        apiFetch<BillRow[]>("/api/reports?type=bills"),
      ]);
      setMembers(membersData);
      setBills(billsData);
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading || loadError) {
    return (
      <DashboardLayout>
        {loading ? (
          <LoadingState label="Loading reports..." />
        ) : (
          <ErrorState message={loadError} onRetry={load} />
        )}
      </DashboardLayout>
    );
  }

  const report = buildReports(members, bills)[activeTab];
  const isEmpty = report.rows.length === 0;

  async function handleExport(format: "csv" | "pdf") {
    setExportError("");
    setExporting(true);
    try {
      if (format === "csv") exportCSV(activeTab, report);
      else await exportPDF(activeTab, report);
    } catch {
      setExportError("The report could not be exported. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader title="Reports" description="View and export gym reports">
          <button
            type="button"
            onClick={() => handleExport("csv")}
            disabled={isEmpty || exporting}
            className={secondaryButton}
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport("pdf")}
            disabled={isEmpty || exporting}
            className={secondaryButton}
          >
            {exporting && <Spinner />}
            Export PDF
          </button>
        </PageHeader>

        {exportError && (
          <Alert tone="error" onDismiss={() => setExportError("")}>
            {exportError}
          </Alert>
        )}

        <FilterTabs
          label="Report type"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { value: "members", label: "Members Report", count: members.length },
            { value: "bills", label: "Bills Report", count: bills.length },
          ]}
        />

        {isEmpty ? (
          <EmptyState icon="📈" title={`No ${activeTab} to report yet`} />
        ) : (
          <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">{report.title}</caption>
              <thead>
                <tr className="border-b border-gray-800">
                  {report.columns.map((column) => (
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
                {report.rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-gray-800/50 last:border-0 hover:bg-gray-800/30 transition-colors"
                  >
                    {row.cells.map((cell, i) => (
                      <td
                        key={report.columns[i]}
                        className={`py-3 px-4 ${i === 0 ? "text-white font-medium" : "text-gray-300"}`}
                      >
                        {i === report.statusColumn ? <StatusBadge status={cell} /> : cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
