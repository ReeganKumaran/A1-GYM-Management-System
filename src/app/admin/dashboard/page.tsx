"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import DashboardCard from "@/components/DashboardCard";
import { ErrorState, LoadingState, PageHeader, StatusBadge } from "@/components/ui";
import { apiFetch, getErrorMessage } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  getBillStatus,
  getMemberName,
  type BillStatus,
} from "@/lib/format";

interface Member {
  _id: string;
  name: string;
  email: string;
  status: string;
  joinDate: string;
}

interface Bill {
  _id: string;
  memberId: { name?: string } | string | null;
  amount: number;
  date: string;
  dueDate: string;
  status: BillStatus;
}

const RECENT_COUNT = 5;

function newestFirst<T>(items: T[], getDate: (item: T) => string): T[] {
  return [...items]
    .sort((a, b) => new Date(getDate(b)).getTime() - new Date(getDate(a)).getTime())
    .slice(0, RECENT_COUNT);
}

function RecentTable({
  title,
  href,
  columns,
  emptyText,
  children,
  isEmpty,
}: {
  title: string;
  href: string;
  columns: string[];
  emptyText: string;
  children: React.ReactNode;
  isEmpty: boolean;
}) {
  return (
    <section className="bg-gray-900 rounded-xl border border-gray-800 p-6 min-w-0">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <Link href={href} className="text-sm text-orange-400 hover:text-orange-300">
          View all<span className="sr-only"> {title.toLowerCase()}</span>
        </Link>
      </div>
      {isEmpty ? (
        <p className="text-center py-8 text-gray-400 text-sm">{emptyText}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                {columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="text-left py-3 px-2 text-gray-400 font-medium"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{children}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const [members, setMembers] = useState<Member[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [activePackages, setActivePackages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [membersData, billsData, packagesData] = await Promise.all([
        apiFetch<Member[]>("/api/members"),
        apiFetch<Bill[]>("/api/bills"),
        apiFetch<{ isActive?: boolean }[]>("/api/packages"),
      ]);
      setMembers(membersData);
      setBills(billsData.map((bill) => ({ ...bill, status: getBillStatus(bill) })));
      setActivePackages(packagesData.filter((pkg) => pkg.isActive !== false).length);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totalRevenue = bills
    .filter((bill) => bill.status === "paid")
    .reduce((sum, bill) => sum + bill.amount, 0);
  const unpaidBills = bills.filter((bill) => bill.status !== "paid").length;
  const recentMembers = newestFirst(members, (member) => member.joinDate);
  const recentBills = newestFirst(bills, (bill) => bill.date);

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingState label="Loading dashboard..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <PageHeader
            title="Admin Dashboard"
            description="Overview of your gym management system"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <DashboardCard title="Total Members" value={members.length} icon="👥" color="orange" />
            <DashboardCard
              title="Total Revenue"
              value={formatCurrency(totalRevenue)}
              icon="💰"
              color="green"
            />
            <DashboardCard title="Active Packages" value={activePackages} icon="📦" color="blue" />
            <DashboardCard title="Unpaid Bills" value={unpaidBills} icon="📋" color="yellow" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <RecentTable
              title="Recent Members"
              href="/admin/members"
              columns={["Name", "Email", "Status", "Joined"]}
              emptyText="No members yet"
              isEmpty={recentMembers.length === 0}
            >
              {recentMembers.map((member) => (
                <tr key={member._id} className="border-b border-gray-800/50 last:border-0">
                  <td className="py-3 px-2 text-white">{member.name}</td>
                  <td className="py-3 px-2 text-gray-300">{member.email}</td>
                  <td className="py-3 px-2">
                    <StatusBadge status={member.status} />
                  </td>
                  <td className="py-3 px-2 text-gray-300 whitespace-nowrap">
                    {formatDate(member.joinDate)}
                  </td>
                </tr>
              ))}
            </RecentTable>

            <RecentTable
              title="Recent Bills"
              href="/admin/bills"
              columns={["Member", "Amount", "Status", "Date"]}
              emptyText="No bills yet"
              isEmpty={recentBills.length === 0}
            >
              {recentBills.map((bill) => (
                <tr key={bill._id} className="border-b border-gray-800/50 last:border-0">
                  <td className="py-3 px-2 text-white">{getMemberName(bill.memberId)}</td>
                  <td className="py-3 px-2 text-gray-300">{formatCurrency(bill.amount)}</td>
                  <td className="py-3 px-2">
                    <StatusBadge status={bill.status} />
                  </td>
                  <td className="py-3 px-2 text-gray-300 whitespace-nowrap">
                    {formatDate(bill.date)}
                  </td>
                </tr>
              ))}
            </RecentTable>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
