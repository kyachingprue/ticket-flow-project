import type { Metadata } from "next";
import { ShieldCheck, UserRound } from "lucide-react";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { requireAdminUser } from "@/lib/admin-access";

export const metadata: Metadata = {
  title: "Admin profile | TicketFlow",
  description: "Review and update your TicketFlow administrator profile."
};

export default async function AdminProfilePage() {
  const admin = await requireAdminUser("/dashboard/admin/profile");

  return (
    <div className="mx-auto max-w-6xl">
      <header className="relative isolate overflow-hidden rounded-3xl border border-primary/20 bg-base-100 p-6 shadow-sm sm:p-8">
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-primary/10 via-base-100 to-secondary/10" />
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <ShieldCheck size={15} /> Administrator account
          </p>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Admin profile</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-base-content/60">Manage your profile details. Administrator permissions and role are protected and cannot be changed here.</p>
        </div>
      </header>

      <div className="mt-5 flex items-center gap-3 rounded-2xl border border-info/20 bg-info/5 p-4 text-sm leading-6 text-base-content/65">
        <UserRound className="shrink-0 text-info" size={18} />
        Your account remains an administrator. The People page cannot change administrator roles.
      </div>

      <ProfileForm user={admin} />
    </div>
  );
}
