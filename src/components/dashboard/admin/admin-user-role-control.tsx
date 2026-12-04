"use client";

import { useState } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const editableRoles = ["PASSENGER", "SELLER", "OPERATOR"] as const;
type EditableRole = typeof editableRoles[number];

export function AdminUserRoleControl({
  userId,
  role,
  protectedAccount
}: {
  userId: string;
  role: string;
  protectedAccount: boolean;
}) {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<EditableRole>(
    editableRoles.includes(role as EditableRole) ? role as EditableRole : "PASSENGER"
  );
  const [saving, setSaving] = useState(false);
  const changed = selectedRole !== role;

  async function saveRole() {
    if (!changed || protectedAccount || saving) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/dashboard/admin/users/${encodeURIComponent(userId)}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: selectedRole })
      });
      const result = await response.json() as { role?: string; error?: string };
      if (!response.ok || result.role !== selectedRole) {
        throw new Error(result.error ?? "Could not update this account role.");
      }
      toast.success("Account role updated.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update this account role.");
    } finally {
      setSaving(false);
    }
  }

  if (protectedAccount) {
    return <span className="badge badge-primary">Admin protected</span>;
  }

  return (
    <div className="flex min-w-48 items-center gap-2">
      <select
        aria-label={`Role for account ${userId}`}
        className="select select-bordered select-sm min-w-0 flex-1"
        value={selectedRole}
        disabled={saving}
        onChange={(event) => setSelectedRole(event.target.value as EditableRole)}
      >
        {editableRoles.map((value) => <option key={value} value={value}>{value.toLowerCase()}</option>)}
      </select>
      <button
        className="btn btn-primary btn-sm"
        type="button"
        aria-label="Save account role"
        disabled={!changed || saving}
        onClick={() => void saveRole()}
      >
        {saving ? <LoaderCircle className="animate-spin" size={15} /> : <Save size={15} />}
      </button>
    </div>
  );
}
