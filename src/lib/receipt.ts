import { formatCurrency, formatDate, formatDueDate, formatLabel, type BillStatus } from "./format";

export interface ReceiptBill {
  _id: string;
  memberId: string;
  memberName: string;
  amount: number;
  date: string;
  dueDate: string;
  description: string;
  status: BillStatus;
  paymentMethod?: string;
}

/** Builds and downloads a PDF receipt. jsPDF is only loaded when it is needed. */
export async function downloadReceipt(bill: ReceiptBill) {
  const { default: jsPDF } = await import("jspdf");
  const doc = new jsPDF();

  // Header
  doc.setFillColor(249, 115, 22);
  doc.rect(0, 0, 210, 40, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("A1 GYM", 105, 18, { align: "center" });
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("Management System - Bill Receipt", 105, 30, { align: "center" });

  // Details
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(11);
  let y = 55;
  doc.setFont("helvetica", "bold");
  doc.text("Receipt Details", 20, y);
  y += 10;

  const details: [string, string][] = [
    ["Member", bill.memberName],
    ["Member ID", bill.memberId],
    ["Description", bill.description],
    ["Amount", formatCurrency(bill.amount)],
    ["Bill Date", formatDate(bill.date)],
    ["Due Date", formatDueDate(bill.dueDate)],
    ["Status", formatLabel(bill.status)],
    ["Payment Method", formatLabel(bill.paymentMethod)],
  ];

  details.forEach(([label, value]) => {
    // Long descriptions wrap instead of running off the page.
    const lines: string[] = doc.splitTextToSize(value, 110);
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, 20, y);
    doc.setFont("helvetica", "normal");
    doc.text(lines, 80, y);
    y += 8 + (lines.length - 1) * 5;
  });

  // Footer
  y += 15;
  doc.setDrawColor(200, 200, 200);
  doc.line(20, y, 190, y);
  y += 10;
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text("This is a computer-generated receipt from A1 GYM Management System.", 105, y, {
    align: "center",
  });
  doc.text(`Generated on: ${formatDate(new Date().toISOString())}`, 105, y + 6, {
    align: "center",
  });

  doc.save(`A1GYM_Receipt_${bill._id}.pdf`);
}
