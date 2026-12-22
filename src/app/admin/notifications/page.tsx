"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import NotificationCard from "@/components/NotificationCard";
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

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: "general" | "fee_reminder" | "holiday" | "announcement";
  date: string;
  targetRole: string;
}

const emptyForm = { title: "", message: "", targetRole: "all", type: "general" };

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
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
      setNotifications(await apiFetch<Notification[]>("/api/notifications"));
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
      await apiFetch("/api/notifications", { method: "POST", body: formData });
      setFormData(emptyForm);
      setShowForm(false);
      setNotice("Notification sent.");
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
          <LoadingState label="Loading notifications..." />
        ) : (
          <ErrorState message={loadError} onRetry={load} />
        )}
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader title="Notifications" description="Send notifications and review past ones">
          <button
            type="button"
            aria-expanded={showForm}
            onClick={() => setShowForm((open) => !open)}
            className={showForm ? secondaryButton : primaryButton}
          >
            {showForm ? "Cancel" : "+ Create Notification"}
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
            <h2 className="text-lg font-semibold text-white mb-4">Create Notification</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="notification-title" className={labelClasses}>
                  Title
                </label>
                <input
                  id="notification-title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Notification title"
                  className={inputClasses}
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="notification-target" className={labelClasses}>
                    Send to
                  </label>
                  <select
                    id="notification-target"
                    name="targetRole"
                    value={formData.targetRole}
                    onChange={handleChange}
                    className={inputClasses}
                  >
                    <option value="all">Everyone</option>
                    <option value="member">Members</option>
                    <option value="user">Registered users</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="notification-type" className={labelClasses}>
                    Type
                  </label>
                  <select
                    id="notification-type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className={inputClasses}
                  >
                    <option value="general">General</option>
                    <option value="fee_reminder">Fee Reminder</option>
                    <option value="holiday">Holiday</option>
                    <option value="announcement">Announcement</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="notification-message" className={labelClasses}>
                  Message
                </label>
                <textarea
                  id="notification-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Notification message"
                  rows={4}
                  className={inputClasses}
                  required
                />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={submitting} className={primaryButton}>
                  {submitting && <Spinner />}
                  Send Notification
                </button>
              </div>
            </form>
          </section>
        )}

        {notifications.length === 0 ? (
          <EmptyState
            icon="🔔"
            title="No notifications yet"
            description="Create your first notification to reach members and users."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {notifications.map((notification) => (
              <NotificationCard key={notification._id} notification={notification} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
