"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import NotificationCard from "@/components/NotificationCard";
import { EmptyState, ErrorState, FilterTabs, LoadingState, PageHeader } from "@/components/ui";
import { apiFetch, getErrorMessage } from "@/lib/api";

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: "general" | "fee_reminder" | "holiday" | "announcement";
  date: string;
  targetRole: string;
}

type TypeFilter = "all" | Notification["type"];

const filterLabels: Record<TypeFilter, string> = {
  all: "All",
  general: "General",
  fee_reminder: "Fee Reminder",
  holiday: "Holiday",
  announcement: "Announcement",
};

/** Notifications addressed to the given role plus those addressed to everyone. */
export default function NotificationsFeed({ role }: { role: "member" | "user" }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<TypeFilter>("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const lists = await Promise.all([
        apiFetch<Notification[]>(`/api/notifications?targetRole=${role}`),
        apiFetch<Notification[]>("/api/notifications?targetRole=all"),
      ]);
      setNotifications(
        lists.flat().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    load();
  }, [load]);

  const visible =
    filter === "all" ? notifications : notifications.filter((n) => n.type === filter);

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingState label="Loading notifications..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <PageHeader
            title="Notifications"
            description="Stay updated with announcements and reminders"
          />

          <FilterTabs
            label="Filter by type"
            value={filter}
            onChange={setFilter}
            options={(Object.keys(filterLabels) as TypeFilter[]).map((type) => ({
              value: type,
              label: filterLabels[type],
              count:
                type === "all"
                  ? undefined
                  : notifications.filter((n) => n.type === type).length,
            }))}
          />

          {visible.length === 0 ? (
            <EmptyState
              icon="🔔"
              title="No notifications"
              description={
                filter === "all"
                  ? "You have no notifications yet"
                  : `No ${filterLabels[filter].toLowerCase()} notifications`
              }
            />
          ) : (
            <div className="space-y-4">
              {visible.map((notification) => (
                <NotificationCard key={notification._id} notification={notification} />
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
