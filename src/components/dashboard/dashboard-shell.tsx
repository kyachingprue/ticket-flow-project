"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  Bell,
  BusFront,
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  FileBarChart,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  Search,
  ShieldCheck,
  Store,
  TicketPlus,
  UsersRound,
  UserRound,
  X
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { InteractionSoundToggle, useInteractionSoundPreference } from "@/components/interaction-sounds";
import { useSound } from "@/components/hooks/use-sound";
import Image from "next/image";

type DashboardUser = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  address: string | null;
  role: string;
};

type RecentBooking = {
  id: string;
  bookingCode: string;
  status: string;
  createdAt: Date | string;
  ticket: { route: { origin: string; destination: string } };
};

const passengerNavigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/tickets", label: "Find tickets", icon: Search },
  { href: "/dashboard/bookings", label: "My bookings", icon: CalendarCheck },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/profile", label: "My profile", icon: UserRound }
];

const sellerNavigation = [
  { href: "/dashboard", label: "Seller overview", icon: Store },
  { href: "/dashboard/tickets", label: "Browse tickets", icon: Search },
  { href: "/dashboard/seller/tickets", label: "Ticket inventory", icon: TicketPlus },
  { href: "/dashboard/reports", label: "Sales & reports", icon: FileBarChart },
  { href: "/dashboard/profile", label: "Profile settings", icon: UserRound }
];

const operatorNavigation = [
  { href: "/dashboard", label: "Operations overview", icon: LayoutDashboard },
  { href: "/dashboard/operator/tickets", label: "Find tickets", icon: Search },
  { href: "/dashboard/operator/trips", label: "Routes & schedules", icon: Route },
  { href: "/dashboard/operator/bookings", label: "Trip bookings", icon: CalendarCheck },
  { href: "/dashboard/operator/people", label: "Passenger & seller directory", icon: UsersRound },
  { href: "/dashboard/reports", label: "Sales & reports", icon: FileBarChart },
  { href: "/dashboard/profile", label: "Account settings", icon: UserRound }
];

const adminNavigation = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/analytics", label: "Analytics", icon: FileBarChart },
  { href: "/dashboard/admin/users", label: "People", icon: UsersRound },
  { href: "/dashboard/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/dashboard/admin/operators", label: "Operators", icon: BusFront },
  { href: "/dashboard/admin/tickets", label: "All tickets", icon: TicketPlus },
  { href: "/dashboard/admin/map", label: "Bangladesh route map", icon: MapPinned },
  { href: "/dashboard/admin/profile", label: "Admin profile", icon: UserRound }
];

function initials(user: DashboardUser) {
  const name = user.name?.trim() || user.email?.split("@")[0] || "";
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U";
}

function Avatar({ user, size = "h-10 w-10" }: { user: DashboardUser; size?: string }) {
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 font-bold text-primary ring-1 ring-base-300`}>
      {user.image
        ? <Image src={user.image} alt="" width={40} height={40} className="h-full w-full object-cover" />
        : initials(user)}
    </span>
  );
}

function notificationId(booking: RecentBooking) {
  return `${booking.id}:${booking.status}`;
}

function notificationTitle(status: string) {
  switch (status) {
    case "CONFIRMED":
      return "Ticket confirmed";
    case "PENDING":
      return "Booking received";
    case "CANCELLED":
      return "Booking cancelled";
    case "REFUNDED":
      return "Booking refunded";
    default:
      return "Booking updated";
  }
}

function formatNotificationDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-BD", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function parseSeenNotificationIds(value: string | null) {
  if (!value) return new Set<string>();
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.every((id) => typeof id === "string")) {
      return new Set(parsed);
    }
    console.error("Saved notification read state has an invalid format.");
  } catch (error) {
    console.error("Could not parse saved notification read state.", error);
  }
  return new Set<string>();
}

function readSeenNotificationValue(storageKey: string) {
  try {
    return window.localStorage.getItem(storageKey);
  } catch (error) {
    console.error("Could not read saved notification state.", error);
    return null;
  }
}

function NotificationMenu({
  bookings,
  userId,
  viewHref
}: {
  bookings: RecentBooking[];
  userId: string;
  viewHref: string;
}) {
  const [open, setOpen] = useState(false);
  const storageKey = `routepro:dashboard:seen-notifications:${userId}`;
  const savedSeenIds = useSyncExternalStore(
    (onStoreChange) => {
      const onStorage = (event: StorageEvent) => {
        if (event.key === storageKey || event.key === null) onStoreChange();
      };
      window.addEventListener("storage", onStorage);
      window.addEventListener("routepro:notification-read-state", onStoreChange);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener("routepro:notification-read-state", onStoreChange);
      };
    },
    () => readSeenNotificationValue(storageKey),
    () => null
  );
  const seenIds = savedSeenIds === null ? null : parseSeenNotificationIds(savedSeenIds);
  const notificationsQuery = useQuery({
    queryKey: ["dashboard-notifications", userId],
    queryFn: async () => {
      const response = await fetch("/api/dashboard/notifications", { cache: "no-store" });
      const result = await response.json() as RecentBooking[] | { error?: string };
      if (!response.ok) {
        throw new Error(!Array.isArray(result) && result.error ? result.error : "Could not load notifications.");
      }
      if (!Array.isArray(result)) throw new Error("The notification response was invalid.");
      return result;
    },
    initialData: bookings,
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true
  });
  const notifications = notificationsQuery.data ?? bookings;
  const unreadCount = seenIds
    ? notifications.filter((booking) => !seenIds.has(notificationId(booking))).length
    : 0;

  function markNotificationsRead() {
    const currentIds = notifications.map(notificationId);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(currentIds));
      window.dispatchEvent(new Event("routepro:notification-read-state"));
    } catch (error) {
      console.error("Could not save notification read state.", error);
    }
  }

  function toggleNotifications() {
    const opening = !open;
    setOpen(opening);
    if (opening) markNotificationsRead();
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="btn btn-ghost btn-circle relative"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        aria-controls="dashboard-notifications"
        onClick={toggleNotifications}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold leading-none text-error-content">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div
          id="dashboard-notifications"
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-base-300 p-4">
            <div>
              <h2 className="font-bold">Notifications</h2>
              <p className="mt-1 text-xs text-base-content/55">
                {unreadCount > 0 ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}` : "You’re all caught up"}
              </p>
            </div>
            <button type="button" className="btn btn-ghost btn-xs" onClick={() => setOpen(false)}>Close</button>
          </div>
          {notificationsQuery.isError && (
            <p role="alert" className="border-b border-warning/30 bg-warning/10 px-4 py-2 text-xs leading-5 text-base-content/70">
              Could not refresh notifications. Showing the latest available activity.
            </p>
          )}
          {notifications.length === 0 ? (
            <p className="p-5 text-sm leading-6 text-base-content/60">Your booking updates will appear here.</p>
          ) : (
            <ul className="max-h-[min(65vh,24rem)] overflow-y-auto divide-y divide-base-300">
              {notifications.map((booking) => {
                const unread = seenIds !== null && !seenIds.has(notificationId(booking));
                return (
                  <li key={notificationId(booking)} className={`flex gap-3 p-4 ${unread ? "bg-primary/5" : ""}`}>
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${unread ? "bg-primary" : "bg-base-300"}`} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                        <p className="text-sm font-semibold">{notificationTitle(booking.status)}</p>
                        <time className="text-[11px] text-base-content/45" dateTime={new Date(booking.createdAt).toISOString()}>
                          {formatNotificationDate(booking.createdAt)}
                        </time>
                      </div>
                      <p className="mt-1 text-xs text-base-content/65">
                        {booking.ticket.route.origin} to {booking.ticket.route.destination}
                      </p>
                      <p className="mt-1 truncate text-[11px] text-base-content/45">
                        {booking.bookingCode} · {booking.status.toLowerCase()}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <Link href={viewHref} onClick={() => setOpen(false)} className="btn btn-ghost btn-sm m-3 w-[calc(100%-1.5rem)]">
            {viewHref === "/dashboard/reports"
              ? "View sales reports"
              : viewHref === "/dashboard/admin/bookings"
                ? "View platform bookings"
                : "View bookings"}
          </Link>
        </div>
      )}
    </div>
  );
}

export function DashboardShell({
  user,
  recentBookings,
  children
}: {
  user: DashboardUser;
  recentBookings: RecentBooking[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const soundsEnabled = useInteractionSoundPreference();
  const { playSound } = useSound();
  const displayName = user.name?.trim() || user.email?.split("@")[0] || "Traveler";
  const isSeller = user.role === "SELLER";
  const isOperator = user.role === "OPERATOR";
  const isAdmin = user.role === "ADMIN";
  const workspaceLabel = isAdmin ? "Admin console" : isSeller ? "Seller workspace" : isOperator ? "Operator workspace" : "Passenger workspace";
  const navigation = isAdmin ? adminNavigation : isSeller ? sellerNavigation : isOperator ? operatorNavigation : passengerNavigation;
  const profileHref = isAdmin ? "/dashboard/admin/profile" : "/dashboard/profile";

  function closeMobileNavigation() {
    setMobileNavOpen(false);
  }

  function toggleSidebar() {
    setSidebarCollapsed((collapsed) => !collapsed);
    if (soundsEnabled) playSound("sweep", 0.4);
  }

  return (
    <div className="min-h-dvh bg-base-200">
      {mobileNavOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          aria-label="Close dashboard navigation"
          onClick={closeMobileNavigation}
        />
      )}

      <aside
        aria-label="Dashboard navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(85vw,18rem)] flex-col border-r border-base-300 bg-base-100 transition-[width,transform] duration-200 lg:translate-x-0 ${sidebarCollapsed ? "lg:w-20" : "lg:w-72"} ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className={`flex h-16 shrink-0 items-center border-b border-base-300 ${sidebarCollapsed ? "justify-center px-2" : "justify-between px-5"}`}>
          <Link href="/" aria-label="TicketFlow home" className="flex items-center gap-2 text-xl font-black tracking-tight" onClick={closeMobileNavigation}>
            <span className={`rounded-xl p-2 text-primary-content ${isSeller ? "bg-secondary" : isAdmin ? "bg-neutral" : "bg-primary"}`}>
              {isSeller ? <Store size={20} /> : isAdmin ? <ShieldCheck size={20} /> : <BusFront size={20} />}
            </span>
            <span className={sidebarCollapsed ? "lg:hidden" : ""}>Ticket<span className="text-primary">Flow</span></span>
          </Link>
          <button
            type="button"
            className={`btn btn-ghost btn-circle hidden lg:inline-flex ${sidebarCollapsed ? "absolute left-1/2 top-[4.5rem] -translate-x-1/2" : ""}`}
            aria-label={sidebarCollapsed ? "Expand dashboard navigation" : "Collapse dashboard navigation"}
            aria-expanded={!sidebarCollapsed}
            title={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
            data-no-click-sound
            onClick={toggleSidebar}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
          </button>
          <button type="button" className="btn btn-ghost btn-circle lg:hidden" aria-label="Close navigation" onClick={closeMobileNavigation}>
            <X size={20} />
          </button>
        </div>

        <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${sidebarCollapsed ? "p-2 pt-12" : "p-4"}`}>
          <p className={`px-3 pb-3 pt-2 text-[11px] font-bold uppercase tracking-[.18em] text-base-content/45 ${sidebarCollapsed ? "lg:hidden" : ""}`}>
            {workspaceLabel}
          </p>
          <nav aria-label="Dashboard pages" className={`space-y-1 ${sidebarCollapsed ? "lg:mt-2" : ""}`}>
            {navigation.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMobileNavigation}
                  title={sidebarCollapsed ? label : undefined}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""} ${active ? "bg-primary/10 text-primary" : "text-base-content/70 hover:bg-base-200 hover:text-base-content"}`}
                >
                  <Icon size={18} />
                  <span className={sidebarCollapsed ? "lg:hidden" : ""}>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={`shrink-0 border-t border-base-300 ${sidebarCollapsed ? "p-2" : "p-4"}`}>
          <Link
            href={profileHref}
            onClick={closeMobileNavigation}
            title={sidebarCollapsed ? `${displayName} profile` : undefined}
            className={`flex min-w-0 items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-base-200 ${sidebarCollapsed ? "lg:justify-center" : ""}`}
          >
            <Avatar user={user} size="h-11 w-11" />
            <span className={`min-w-0 flex-1 ${sidebarCollapsed ? "lg:hidden" : ""}`}>
              <span className="block truncate text-sm font-bold">{displayName}</span>
              <span className="block truncate text-xs text-base-content/50">{user.role.toLowerCase()}</span>
            </span>
            {!sidebarCollapsed && <UserRound size={16} className="text-base-content/45" />}
          </Link>
          <button
            type="button"
            onClick={() => void signOut({ redirectTo: "/" })}
            title={sidebarCollapsed ? "Sign out" : undefined}
            aria-label="Sign out"
            className={`mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-error transition-colors hover:bg-error/10 ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""}`}
          >
            <LogOut size={17} />{!sidebarCollapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      <div className={`flex min-h-dvh min-w-0 flex-col transition-[margin] duration-200 ${sidebarCollapsed ? "lg:ml-20" : "lg:ml-72"}`}>
        <header className="sticky top-0 z-30 flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-base-300 bg-base-100/95 px-2 shadow-sm backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" className="btn btn-ghost btn-circle lg:hidden" aria-label="Open dashboard navigation" onClick={() => setMobileNavOpen(true)}>
              <Menu size={21} />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm text-base-content/55">{isAdmin ? "Platform administration" : isSeller ? "Seller workspace" : isOperator ? "Operator workspace" : "Welcome back,"}</p>
              <p className="truncate font-bold">{displayName}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0 sm:gap-2">
            <NotificationMenu
              bookings={recentBookings}
              userId={user.id}
              viewHref={isAdmin ? "/dashboard/admin/bookings" : isSeller || isOperator ? "/dashboard/reports" : "/dashboard/bookings"}
            />
            <ThemeToggle />
            <InteractionSoundToggle />
            <Link href={profileHref} className="flex items-center gap-2 rounded-full border border-base-300 bg-base-100 p-1 pr-2 transition-colors hover:bg-base-200 sm:pr-3">
              <Avatar user={user} size="h-9 w-9" />
              <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">{displayName}</span>
            </Link>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
