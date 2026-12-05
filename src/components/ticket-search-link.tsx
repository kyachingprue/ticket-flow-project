"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import type { ReactNode } from "react";
import { getTicketsHref } from "@/lib/ticket-navigation";

export function TicketSearchLink({
  children,
  className
}: {
  children: ReactNode;
  className: string;
}) {
  const { data: session, status } = useSession();
  const href = getTicketsHref(status === "authenticated" && Boolean(session?.user));

  return <Link href={href} className={className}>{children}</Link>;
}
