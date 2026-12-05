"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import type { Session } from "next-auth";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BusFront,
  LayoutDashboard,
  Menu,
  Ticket,
  UserRound,
  X
} from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { InteractionSoundToggle } from "./interaction-sounds";
import { NotificationMenu } from "./notification-menu";
import { getTicketsHref } from "@/lib/ticket-navigation";
import Image from "next/image";

const primaryLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" }
];

function initials(user: NonNullable<Session["user"]>) {
  const name = user.name?.trim() || user.email?.split("@")[0] || "";
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U";
}

function ProfileAvatar({ user }: { user: NonNullable<Session["user"]> }) {
  return (
    <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary/10 font-bold text-primary">
      {user.image
        ? <Image src={user.image} alt={user.name ?? "Profile"} width={40} height={40} className="h-full w-full object-cover" />
        : <span>{initials(user)}</span>}
    </span>
  );
}

function AccountMenu({ user }: { user: NonNullable<Session["user"]> }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        className="btn btn-ghost btn-circle avatar"
        aria-label="Open account menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <ProfileAvatar user={user} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-70 mt-2 w-60 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-xl">
          <div className="border-b border-base-300 px-3 py-3">
            <p className="truncate font-bold">{user.name ?? "Your account"}</p>
            {user.email && <p className="truncate text-xs text-base-content/55">{user.email}</p>}
          </div>
          <Link href="/dashboard" onClick={() => setOpen(false)} className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-base-200">
            <LayoutDashboard size={17} /> Dashboard
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              void signOut({ redirectTo: "/" });
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-error hover:bg-error/10"
          >
            <UserRound size={17} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function NavigationLinks({
  onNavigate,
  mobile = false,
  authenticated
}: {
  onNavigate?: () => void;
  mobile?: boolean;
  authenticated: boolean;
}) {
  const pathname = usePathname();
  const links = [
    ...primaryLinks,
    authenticated ? { href: "/dashboard", label: "Dashboard" } : { href: "/contact", label: "Contact" }
  ];

  return (
    <nav aria-label="Main navigation" className={mobile ? "grid gap-1" : "hidden items-center justify-center gap-1 md:flex md:gap-2 lg:gap-6"}>
      {links.map(({ href, label }) => {
        const active = pathname === href || (href === "/dashboard" && pathname?.startsWith("/dashboard/"));
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={mobile
              ? `flex items-center rounded-md px-4 py-3 text-base font-semibold transition-colors ${active ? "bg-primary/10 text-primary" : "hover:bg-base-200 hover:text-primary"}`
              : `whitespace-nowrap rounded-md px-1 py-2 text-sm font-semibold transition-colors md:px-1.5 lg:px-2.5 ${active ? "bg-primary/10 text-primary" : "hover:bg-base-200 hover:text-primary"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = session?.user;
  const notificationUser = user as (NonNullable<Session["user"]> & { id?: string; role?: string }) | undefined;
  const notificationHref = notificationUser?.role === "ADMIN"
    ? "/dashboard/admin/bookings"
    : notificationUser?.role === "SELLER" || notificationUser?.role === "OPERATOR"
      ? "/dashboard/reports"
      : "/dashboard/bookings";
  const ticketsHref = getTicketsHref(status === "authenticated" && Boolean(user));

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  if (pathname === "/login" || pathname?.startsWith("/dashboard")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/90 backdrop-blur-xl">
      <div className="mx-auto grid min-h-16 max-w-7xl grid-cols-[1fr_auto] items-center gap-1 px-2 sm:gap-2 sm:px-4 md:grid-cols-[1fr_auto_1fr] md:gap-2 lg:px-5">
        <Link href="/" className="flex w-fit items-center gap-2 text-lg font-black tracking-tight md:text-xl">
          <span className="rounded-xl bg-primary p-2 text-primary-content"><BusFront size={21} /></span>
          Ticket<span className="text-primary">Flow</span>
        </Link>

        <NavigationLinks authenticated={status === "authenticated" && Boolean(user)} />

        <div className="hidden items-center justify-self-end gap-0 md:flex lg:gap-2">
          <ThemeToggle />
          <InteractionSoundToggle />
          {status === "authenticated" && user ? (
            <>
              {notificationUser?.id && <NotificationMenu userId={notificationUser.id} viewHref={notificationHref} />}
              <AccountMenu user={user} />
            </>
          ) : status === "loading" ? (
            <span className="loading loading-spinner loading-sm mx-3 text-primary" aria-label="Loading account" />
          ) : (
            <Link href="/login" className="nav-signin-button whitespace-nowrap px-4 py-2 text-sm">Sign in</Link>
          )}
          <Link
            href={ticketsHref}
            onClick={closeMenu}
            className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-linear-to-r from-blue-600 to-cyan-900 bg-bg-size-[300%_300%] animate-[gradient_6s_ease_infinite] p-3 text-sm font-bold text-white shadow-lg shadow-purple-500/25 transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-500/40 active:scale-95"
          >
            <Ticket
              size={18}
              strokeWidth={2.3}
              className="transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
            />

            <span>Find tickets</span>

            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          </Link>
        </div>

        <div className="flex items-center justify-self-end gap-0 md:hidden">
          <ThemeToggle />
          <InteractionSoundToggle />
          {status === "authenticated" && user && (
            <Link href="/dashboard/profile" className="btn btn-ghost btn-circle p-0" aria-label="Open profile">
              <ProfileAvatar user={user} />
            </Link>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-circle"
            aria-label="Open navigation menu"
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      <button
        type="button"
        aria-label="Close navigation menu"
        aria-hidden={!menuOpen}
        tabIndex={menuOpen ? 0 : -1}
        onClick={closeMenu}
        className={`fixed inset-0 z-60 bg-black/50 transition-opacity duration-300 md:hidden ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <div className="pointer-events-none fixed inset-0 z-61 h-dvh w-full overflow-x-clip md:hidden">
        <aside
          id="mobile-navigation"
          role="dialog"
          aria-label="Mobile navigation"
          aria-modal="true"
          aria-hidden={!menuOpen}
          inert={!menuOpen}
          className={`pointer-events-auto absolute right-0 top-0 flex h-full w-[min(88vw,24rem)] flex-col border-l border-base-300 bg-base-100 shadow-2xl transition-transform duration-300 ease-out ${menuOpen ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex min-h-16 items-center justify-between border-b border-base-300 px-5">
            <Link href="/" onClick={closeMenu} className="flex items-center gap-2 text-lg font-black">
              <span className="rounded-xl bg-primary p-2 text-primary-content"><BusFront size={19} /></span>
              Ticket<span className="text-primary">Flow</span>
            </Link>
            <button type="button" className="btn btn-ghost btn-circle" aria-label="Close menu" onClick={closeMenu}>
              <X size={21} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <NavigationLinks authenticated={status === "authenticated" && Boolean(user)} mobile onNavigate={closeMenu} />
            <div className="my-5 border-t border-base-300" />
            {user ? (
              <div className="flex items-center gap-3 rounded-2xl bg-base-200 p-3">
                <ProfileAvatar user={user} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{user.name ?? "Your account"}</span>
                  <span className="block truncate text-xs text-base-content/55">{user.email}</span>
                </span>
                {menuOpen && notificationUser?.id && (
                  <NotificationMenu
                    userId={notificationUser.id}
                    viewHref={notificationHref}
                    onNavigate={closeMenu}
                  />
                )}
              </div>
            ) : (
              <Link href="/login" onClick={closeMenu} className="nav-signin-button w-full px-4 py-3.5 text-sm">
                Sign in or create an account
              </Link>
            )}
            {user && (
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  void signOut({ redirectTo: "/" });
                }}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-error transition-colors hover:bg-error/10"
              >
                <UserRound size={17} /> Sign out
              </button>
            )}
            {status === "loading" && <div className="loading loading-spinner loading-sm m-3 text-primary" aria-label="Loading account" />}
          </div>

          <div className="border-t border-base-300 p-2">
            <Link
              href={ticketsHref}
              onClick={closeMenu}
              className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 bg-bg-size-[200%_auto] p-3 text-sm font-bold text-white shadow-lg shadow-purple-500/25 transition-all duration-500 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:from-pink-600 hover:via-purple-600 hover:to-blue-600 hover:shadow-xl hover:shadow-purple-500/40 active:translate-y-0 active:scale-[0.98]"
            >
              <Ticket
                size={18}
                strokeWidth={2.3}
                className="transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
              />

              <span>Find tickets</span>

              <span className="absolute inset-0 -translate-x-full bg-linear/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </Link>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-base-200 px-4 py-2">
              <span className="text-sm font-medium">Appearance</span>
              <ThemeToggle />
            </div>
          </div>
        </aside>
      </div>
    </header>
  );
}
