import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Settings2,
  ShieldCheck,
  UserRound,
  Sparkles,
} from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/lib/prisma";
import { ProfileForm } from "@/components/dashboard/profile-form";

export default async function ProfilePage() {
  // Authentication
  const session = await auth();

  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    redirect("/login?callbackUrl=/dashboard/profile");
  }

  // Fetch authenticated user's profile
  const user = await db.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      address: true,
      role: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-3 pb-10 sm:px-5 lg:px-8">

      {/* Profile Header */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-primary/15 bg-base-100 shadow-sm">

        {/* Background decorations */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-br from-primary/10 via-base-100 to-secondary/10"
        />

        <div
          aria-hidden="true"
          className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-secondary/10 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-6 p-5 sm:p-8 lg:flex-row lg:items-end">

          <div className="max-w-2xl">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <Settings2 size={15} />
              Account Settings
            </div>

            {/* Heading */}
            <h1 className="mt-5 text-2xl font-black tracking-tight text-base-content sm:text-3xl lg:text-4xl">
              Your Profile
              <span className="ml-2 inline-block bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                Overview
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-base-content/60 sm:text-base">
              Manage your personal information and keep your TicketFlow
              account details up to date for a better travel experience.
            </p>

            {/* Small feature labels */}
            <div className="mt-5 flex flex-wrap gap-3">

              <span className="inline-flex items-center gap-2 rounded-full bg-base-200/80 px-3 py-2 text-xs font-semibold text-base-content/70">
                <UserRound size={14} className="text-primary" />
                Personal Information
              </span>

              <span className="inline-flex items-center gap-2 rounded-full bg-base-200/80 px-3 py-2 text-xs font-semibold text-base-content/70">
                <ShieldCheck size={14} className="text-success" />
                Secure Account
              </span>

            </div>
          </div>

          {/* Back button */}
          <div className="shrink-0">
            <Link
              href="/dashboard"
              className="btn btn-accent btn-sm w-full gap-2 sm:w-auto"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>
          </div>

        </div>
      </section>

      {/* Account Information Notice */}
      <section className="relative overflow-hidden rounded-2xl border border-primary/15 bg-primary/5 p-4 sm:p-5">

        <div className="flex items-start gap-3">

          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck size={20} />
          </div>

          <div className="min-w-0 flex-1">

            <h2 className="text-sm font-bold text-base-content">
              Your account information is protected
            </h2>

            <p className="mt-1 text-xs leading-6 text-base-content/60 sm:text-sm">
              Your profile changes are saved securely to your TicketFlow
              account. Your sign-in email address remains read-only.
            </p>

          </div>

          <Sparkles
            size={20}
            className="hidden shrink-0 text-primary/50 sm:block"
          />

        </div>
      </section>

      {/* Profile Display and Edit Modal */}
      <section className="min-w-0">
        <ProfileForm user={user} />
      </section>

    </main>
  );
}
