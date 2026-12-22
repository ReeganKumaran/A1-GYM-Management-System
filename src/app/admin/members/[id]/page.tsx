"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import MemberForm, { type MemberFormData } from "@/components/MemberForm";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui";
import { apiFetch, getErrorMessage } from "@/lib/api";

interface Package {
  _id: string;
  name: string;
}

interface Member extends Omit<MemberFormData, "packageId"> {
  _id: string;
  packageId?: Package | null;
}

export default function EditMemberPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [member, setMember] = useState<Member | null>(null);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [memberData, packagesData] = await Promise.all([
        apiFetch<Member>(`/api/members/${id}`),
        apiFetch<Package[]>("/api/packages"),
      ]);
      setMember(memberData);
      setPackages(packagesData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Errors are shown inside the form by MemberForm.
  async function handleSubmit(data: MemberFormData) {
    await apiFetch(`/api/members/${id}`, { method: "PUT", body: data });
    router.push("/admin/members");
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        <Link
          href="/admin/members"
          className="inline-block text-sm text-gray-400 hover:text-white transition-colors"
        >
          <span aria-hidden="true">&larr;</span> Back to members
        </Link>

        {loading ? (
          <LoadingState label="Loading member..." />
        ) : error || !member ? (
          <ErrorState message={error || "Member not found"} onRetry={load} />
        ) : (
          <>
            <PageHeader title="Edit Member" description={`Update information for ${member.name}`} />
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-6">
              <MemberForm
                initialData={{ ...member, packageId: member.packageId?._id }}
                packages={packages}
                onSubmit={handleSubmit}
              />
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
