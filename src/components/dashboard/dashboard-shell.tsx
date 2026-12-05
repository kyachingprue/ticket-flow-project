"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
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
import { NotificationMenu, type NotificationBooking } from "@/components/notification-menu";
import Image from "next/image";

type DashboardUser = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  address: string | null;
  role: string;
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

export function DashboardShell({
  user,
  recentBookings,
  children
}: {
  user: DashboardUser;
  recentBookings: NotificationBooking[];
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

  useEffect(() => {
    if (!mobileNavOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileNavOpen]);

  function closeMobileNavigation() {
    setMobileNavOpen(false);
  }

  function toggleSidebar() {
    setSidebarCollapsed((collapsed) => !collapsed);
    if (soundsEnabled) playSound("sweep", 0.4);
  }

  return (
    <div className="min-h-dvh bg-base-200">
      <button
        type="button"
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ease-out lg:hidden ${mobileNavOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-label="Close dashboard navigation"
        aria-hidden={!mobileNavOpen}
        tabIndex={mobileNavOpen ? 0 : -1}
        onClick={closeMobileNavigation}
      />

      <aside
        id="dashboard-mobile-navigation"
        aria-label="Dashboard navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(85vw,18rem)] flex-col border-r border-base-300 bg-base-100 transition-[width,translate] duration-300 ease-out lg:translate-x-0 ${sidebarCollapsed ? "lg:w-20" : "lg:w-72"} ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}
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
            <button
              type="button"
              className="btn btn-ghost btn-circle lg:hidden"
              aria-label="Open dashboard navigation"
              aria-controls="dashboard-mobile-navigation"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(true)}
            >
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
