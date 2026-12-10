"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

export interface NotificationItem {
  id: string;
  connectionId?: string | null;
  type: string;
  title: string;
  message: string;
  avatar?: string | null;
  subtitle?: string | null;
  isRead: boolean;
  createdAt: string | Date;
  actionable?: boolean;
  link?: string;
}

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onUnreadCountChange?: (count: number) => void;
}

export default function NotificationDropdown({
  isOpen,
  onClose,
  onUnreadCountChange,
}: NotificationDropdownProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeFilter, setActiveFilter] = useState<"all" | "sessions" | "requests">("all");
  const [mounted, setMounted] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(max-width: 639px)");
      setIsMobile(mediaQuery.matches);

      const handleChange = (e: MediaQueryListEvent) => {
        setIsMobile(e.matches);
      };

      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        const items: NotificationItem[] = data.notifications || [];
        setNotifications(items);
        const unread = data.unreadCount ?? items.filter((n) => !n.isRead).length;
        onUnreadCountChange?.(unread);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  }, [onUnreadCountChange]);

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 8000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  useEffect(() => {
    if (isOpen && isMobile) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen, isMobile]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        !isMobile &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isMobile, onClose]);

  const handleMarkAllAsRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      onUnreadCountChange?.(0);
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  const handleNotificationClick = async (notif: NotificationItem) => {
    if (!notif.isRead) {
      try {
        await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: notif.id }),
        });
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
        );
        const currentUnread = notifications.filter((n) => !n.isRead).length;
        onUnreadCountChange?.(Math.max(0, currentUnread - 1));
      } catch (err) {
        console.error("Failed to mark notification as read:", err);
      }
    }

    onClose();

    if (notif.link) {
      router.push(notif.link);
    } else {
      router.push("/connections");
    }
  };

  const formatTimeAgo = (dateValue: string | Date) => {
    const date = new Date(dateValue);
    const now = new Date();
    const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSec < 60) return "Just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  };

  if (!isOpen) return null;

  const filteredNotifications =
    activeFilter === "requests"
      ? notifications.filter((n) => n.type === "CONNECTION_REQUEST")
      : activeFilter === "sessions"
        ? notifications.filter((n) => n.type.startsWith("SESSION_"))
        : notifications;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const renderContent = (isModal: boolean) => (
    <>
      <div className="p-3.5 sm:px-5 sm:py-4 border-b border-gray-100 flex items-center justify-between bg-white/70 shrink-0">
        <div className="flex items-center gap-2 sm:gap-2.5">
          <h3 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight">
            Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold bg-linear-to-r from-indigo-500 to-purple-600 text-white rounded-full shadow-xs">
              {unreadCount} new
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="text-[11px] sm:text-[12px] font-medium text-[#7367f0] hover:text-indigo-700 hover:underline transition-colors cursor-pointer px-1 py-0.5"
            >
              Mark all read
            </button>
          )}

          <button
            onClick={onClose}
            className={`p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 active:scale-95 transition-all cursor-pointer ${isModal ? "block" : "sm:hidden"
              }`}
            aria-label="Close"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>
      <div className="px-3.5 sm:px-4 py-2 border-b border-gray-100/70 bg-gray-50/50 flex gap-2 shrink-0 overflow-x-auto">
        <button
          onClick={() => setActiveFilter("all")}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeFilter === "all"
              ? "bg-[#7367f0] text-white shadow-xs"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200/60"
            }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setActiveFilter("sessions")}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeFilter === "sessions"
              ? "bg-[#7367f0] text-white shadow-xs"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200/60"
            }`}
        >
          Sessions ({notifications.filter((n) => n.type.startsWith("SESSION_")).length})
        </button>
        <button
          onClick={() => setActiveFilter("requests")}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeFilter === "requests"
              ? "bg-[#7367f0] text-white shadow-xs"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200/60"
            }`}
        >
          Requests (
          {notifications.filter((n) => n.type === "CONNECTION_REQUEST").length})
        </button>
      </div>
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100/80 overscroll-contain">
        {loading ? (
          <div className="p-8 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-6 h-6 border-2 border-[#7367f0] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-gray-500 font-medium">
              Loading notifications...
            </p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="py-10 sm:py-12 px-6 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-indigo-50 text-[#7367f0] flex items-center justify-center mb-3 shadow-inner">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </div>
            <h4 className="text-sm font-bold text-gray-800">All caught up!</h4>
            <p className="text-xs text-gray-500 mt-1 max-w-[220px]">
              {activeFilter === "requests"
                ? "No pending connection requests."
                : activeFilter === "sessions"
                  ? "No session notifications right now."
                  : "You don't have any notifications right now."}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleNotificationClick(notif)}
              className={`p-3 sm:px-4 sm:py-3.5 flex items-start gap-3 transition-colors cursor-pointer select-none ${!notif.isRead
                  ? "bg-indigo-50/35 hover:bg-indigo-50/60"
                  : "hover:bg-gray-50/80"
                }`}
            >
              <div className="relative shrink-0 w-9 h-9 sm:w-10 sm:h-10 mt-0.5">
                {notif.avatar ? (
                  <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-gray-200">
                    <Image
                      src={notif.avatar}
                      unoptimized={notif.avatar?.startsWith("/api/private-images/")}
                      alt={notif.title}
                      fill
                      className="object-cover"
                      sizes="40px"
                    />
                  </div>
                ) : (
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm shadow-xs ${notif.type === "SESSION_CANCELLED"
                        ? "bg-red-100 text-red-600 border border-red-200"
                        : notif.type === "SESSION_REMINDER"
                          ? "bg-amber-100 text-amber-700 border border-amber-200"
                          : notif.type === "SESSION_UPDATED"
                            ? "bg-blue-100 text-blue-600 border border-blue-200"
                            : notif.type === "SESSION_JOINED"
                              ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                              : notif.type === "SESSION_CREATED"
                                ? "bg-indigo-100 text-[#7367f0] border border-indigo-200"
                                : notif.type === "CONNECTION_ACCEPTED"
                                  ? "bg-linear-to-tr from-indigo-500 to-purple-600 text-white"
                                  : "bg-gray-100 text-gray-600"
                      }`}
                  >
                    {notif.type === "SESSION_CANCELLED" ? (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="15" y1="9" x2="9" y2="15" />
                        <line x1="9" y1="9" x2="15" y2="15" />
                      </svg>
                    ) : notif.type === "SESSION_REMINDER" ? (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                    ) : notif.type === "SESSION_JOINED" ? (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="8.5" cy="7" r="4" />
                        <line x1="20" y1="8" x2="20" y2="14" />
                        <line x1="23" y1="11" x2="17" y2="11" />
                      </svg>
                    ) : notif.type === "SESSION_CREATED" || notif.type === "SESSION_UPDATED" ? (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                    ) : notif.type === "CONNECTION_ACCEPTED" ? (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
                      </svg>
                    )}
                  </div>
                )}

                {notif.type === "CONNECTION_REQUEST" && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-[9px] font-bold border-2 border-white">
                    +
                  </div>
                )}
                {notif.type === "CONNECTION_ACCEPTED" && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold border-2 border-white">
                    ✓
                  </div>
                )}
                {notif.type === "SESSION_CREATED" && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#7367f0] text-white rounded-full flex items-center justify-center text-[8px] font-bold border-2 border-white">
                    +
                  </div>
                )}
                {notif.type === "SESSION_JOINED" && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold border-2 border-white">
                    +
                  </div>
                )}
                {notif.type === "SESSION_UPDATED" && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold border-2 border-white">
                    ↻
                  </div>
                )}
                {notif.type === "SESSION_CANCELLED" && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold border-2 border-white">
                    ✕
                  </div>
                )}
                {notif.type === "SESSION_REMINDER" && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-amber-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold border-2 border-white animate-pulse">
                    ⏰
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs sm:text-[13px] font-semibold text-gray-900 truncate">
                    {notif.title}
                  </p>
                  <span className="text-[10px] text-gray-400 shrink-0 font-medium">
                    {formatTimeAgo(notif.createdAt)}
                  </span>
                </div>

                <p className="text-xs text-gray-600 mt-0.5 line-clamp-2 leading-relaxed">
                  {notif.message}
                </p>

                {notif.subtitle && (
                  <p className="text-[11px] text-gray-400 truncate mt-0.5">
                    {notif.subtitle}
                  </p>
                )}
              </div>

              {!notif.isRead && (
                <div className="shrink-0 w-2 h-2 rounded-full bg-[#7367f0] mt-1.5" />
              )}
            </div>
          ))
        )}
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50/70 text-center shrink-0">
      </div>
    </>
  );

  if (isMobile) {
    if (!mounted) return null;

    return createPortal(
      <>
        <div
          className="fixed inset-0 bg-black/45 backdrop-blur-xs z-[9998] transition-opacity animate-in fade-in duration-200"
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          className="fixed inset-x-3.5 top-18 max-h-[calc(100dvh-5.5rem)] bg-white/95 backdrop-blur-2xl border border-gray-200/90 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.25)] z-[9999] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          role="dialog"
          aria-modal="true"
          aria-label="Notifications"
        >
          {renderContent(true)}
        </div>
      </>,
      document.body
    );
  }

  return (
    <div
      ref={dropdownRef}
      className="hidden sm:flex absolute right-0 top-full mt-2.5 w-[380px] lg:w-[400px] max-h-[560px] bg-white/95 backdrop-blur-xl border border-gray-200/80 rounded-3xl shadow-[0_16px_50px_rgba(0,0,0,0.14)] z-50 overflow-hidden flex-col animate-in fade-in slide-in-from-top-2 duration-200 origin-top-right"
      role="region"
      aria-label="Notifications Dropdown"
    >
      {renderContent(false)}
    </div>
  );
}
