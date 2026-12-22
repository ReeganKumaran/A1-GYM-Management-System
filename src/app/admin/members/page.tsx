"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import SearchBar from "@/components/SearchBar";
import MemberForm, { type MemberFormData } from "@/components/MemberForm";
import {
  Alert,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
  StatusBadge,
  deleteButton,
  editButton,
  primaryButton,
} from "@/components/ui";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";

interface Package {
  _id: string;
  name: string;
}

interface Member {
  _id: string;
  name: string;
  email: string;
  phone: string;
  status: "active" | "inactive" | "expired";
  packageId?: Package | null;
  joinDate: string;
}

const COLUMNS = ["Name", "Email", "Phone", "Status", "Package", "Joined", "Actions"];

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [membersData, packagesData] = await Promise.all([
        apiFetch<Member[]>("/api/members"),
        apiFetch<Package[]>("/api/packages"),
      ]);
      setMembers(membersData);
      setPackages(packagesData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Errors are shown inside the form by MemberForm.
  async function handleAddMember(data: MemberFormData) {
    await apiFetch("/api/members", { method: "POST", body: data });
    setShowAddModal(false);
    setNotice(`${data.name.trim()} was added.`);
    await load();
  }

  async function handleDelete() {
    if (!memberToDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await apiFetch(`/api/members/${memberToDelete._id}`, { method: "DELETE" });
      setNotice(`${memberToDelete.name} was deleted.`);
      setMemberToDelete(null);
      await load();
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  const q = query.trim().toLowerCase();
  const visibleMembers = members.filter(
    (m) =>
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.includes(q)
  );

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingState label="Loading members..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="Members Management"
          description={`Manage all gym members (${members.length} total)`}
        >
          <button type="button" onClick={() => setShowAddModal(true)} className={primaryButton}>
            + Add Member
          </button>
        </PageHeader>

        {notice && (
          <Alert tone="success" onDismiss={() => setNotice("")}>
            {notice}
          </Alert>
        )}

        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <>
            <div className="max-w-md">
              <SearchBar
                onSearch={setQuery}
                placeholder="Search members by name, email, or phone..."
              />
            </div>

            {visibleMembers.length === 0 ? (
              <EmptyState
                icon="👥"
                title={q ? "No members match your search" : "No members yet"}
                description={q ? undefined : "Add your first member to get started."}
              />
            ) : (
              <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800">
                      {COLUMNS.map((column) => (
                        <th
                          key={column}
                          scope="col"
                          className="text-left py-3 px-4 text-gray-400 font-medium"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visibleMembers.map((member) => (
                      <tr
                        key={member._id}
                        className="border-b border-gray-800/50 last:border-0 hover:bg-gray-800/30 transition-colors"
                      >
                        <td className="py-3 px-4 text-white font-medium">{member.name}</td>
                        <td className="py-3 px-4 text-gray-300">{member.email}</td>
                        <td className="py-3 px-4 text-gray-300 whitespace-nowrap">
                          {member.phone}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={member.status} />
                        </td>
                        <td className="py-3 px-4 text-gray-300">
                          {member.packageId?.name || "N/A"}
                        </td>
                        <td className="py-3 px-4 text-gray-300 whitespace-nowrap">
                          {formatDate(member.joinDate)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/admin/members/${member._id}`}
                              aria-label={`Edit ${member.name}`}
                              className={editButton}
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError("");
                                setMemberToDelete(member);
                              }}
                              aria-label={`Delete ${member.name}`}
                              className={deleteButton}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {showAddModal && (
        <Modal title="Add New Member" size="lg" onClose={() => setShowAddModal(false)}>
          <MemberForm packages={packages} onSubmit={handleAddMember} />
        </Modal>
      )}

      {memberToDelete && (
        <ConfirmDialog
          title="Delete member"
          message={
            <>
              Delete <strong className="text-white">{memberToDelete.name}</strong> and their login?
              Their bills are kept. This action cannot be undone.
            </>
          }
          confirmLabel="Delete"
          busy={deleting}
          error={deleteError}
          onConfirm={handleDelete}
          onClose={() => setMemberToDelete(null)}
        />
      )}
    </DashboardLayout>
  );
}
