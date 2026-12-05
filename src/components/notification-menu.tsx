"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Bell } from "lucide-react";

export type NotificationBooking = {
  id: string;
  bookingCode: string;
  status: string;
  createdAt: Date | string;
  ticket: { route: { origin: string; destination: string } };
};

function notificationId(booking: NotificationBooking) {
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

export function NotificationMenu({
  bookings,
  userId,
  viewHref,
  onNavigate
}: {
  bookings?: NotificationBooking[];
  userId: string;
  viewHref: string;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [popoverStyle, setPopoverStyle] = useState<CSSProperties | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const storageKey = `routepro:dashboard:seen-notifications:${userId}`;
  const notificationsId = `notifications-${useId()}`;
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
      const result = await response.json() as NotificationBooking[] | { error?: string };
      if (!response.ok) {
        throw new Error(!Array.isArray(result) && result.error ? result.error : "Could not load notifications.");
      }
      if (!Array.isArray(result)) throw new Error("The notification response was invalid.");
      return result;
    },
    ...(bookings ? { initialData: bookings } : {}),
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true
  });
  const notifications = notificationsQuery.data ?? bookings ?? [];
  const unreadCount = seenIds
    ? notifications.filter((booking) => !seenIds.has(notificationId(booking))).length
    : 0;

  const positionPopover = useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;
    const bounds = button.getBoundingClientRect();
    const width = Math.min(352, window.innerWidth - 16);
    const left = Math.min(Math.max(8, bounds.right - width), window.innerWidth - width - 8);
    const top = Math.min(bounds.bottom + 8, window.innerHeight - 80);
    setPopoverStyle({
      position: "fixed",
      top,
      left,
      width,
      maxHeight: window.innerHeight - top - 8
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", positionPopover);
    window.addEventListener("scroll", positionPopover, true);
    return () => {
      window.removeEventListener("resize", positionPopover);
      window.removeEventListener("scroll", positionPopover, true);
    };
  }, [open, positionPopover]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !buttonRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setOpen(false);
        setPopoverStyle(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setPopoverStyle(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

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
    if (opening) positionPopover();
    else setPopoverStyle(null);
    setOpen(opening);
    if (opening) markNotificationsRead();
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        className="btn btn-ghost btn-circle relative"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        aria-controls={notificationsId}
        onClick={toggleNotifications}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold leading-none text-error-content">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
      {open && popoverStyle && createPortal(
        <div
          ref={popoverRef}
          id={notificationsId}
          role="dialog"
          aria-label="Notifications"
          style={popoverStyle}
          className="z-[100] overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-base-300 p-4">
            <div className="min-w-0">
              <h2 className="font-bold">Notifications</h2>
              <p className="mt-1 text-xs text-base-content/55">
                {unreadCount > 0 ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}` : "You’re all caught up"}
              </p>
            </div>
            <button type="button" className="btn btn-ghost btn-xs shrink-0" onClick={() => {
              setOpen(false);
              setPopoverStyle(null);
            }}>Close</button>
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
                      <p className="mt-1 break-words text-xs text-base-content/65">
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
          <Link
            href={viewHref}
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
            className="btn btn-ghost btn-sm m-3 w-[calc(100%-1.5rem)]"
          >
            {viewHref === "/dashboard/reports"
              ? "View sales reports"
              : viewHref === "/dashboard/admin/bookings"
                ? "View platform bookings"
                : "View bookings"}
          </Link>
        </div>,
        document.body
      )}
    </div>
  );
}
