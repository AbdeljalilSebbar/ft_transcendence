"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import NotificationDropdown from "./NotificationDropdown";

const icon = (path: string, size = 20) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
    </svg>
);

export default function Navbar({ toggleSidebar }: { toggleSidebar?: () => void }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const menuRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const { user, logout } = useCurrentUser();

    useEffect(() => {
        async function fetchInitialUnread() {
            try {
                const res = await fetch("/api/notifications");
                if (res.ok) {
                    const data = await res.json();
                    setUnreadCount(data.unreadCount || 0);
                }
            } catch {}
        }
        fetchInitialUnread();
    }, []);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        }
        if (menuOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [menuOpen]);

    const displayName =
        user?.name ||
        (user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : user?.userName || "User");

    const initials = (user?.firstName && user?.lastName)
        ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
        : user?.name
        ? user.name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((n) => n[0])
            .join("")
            .toUpperCase()
        : user?.userName
        ? user.userName.slice(0, 2).toUpperCase()
        : "U";

    const displayRole = user?.institutionOrJob || user?.status || "Student";
    const avatarSrc = user?.avatarUrl;

    const toggleNotif = () => {
        setNotifOpen((prev) => {
            if (!prev) setMenuOpen(false);
            return !prev;
        });
    };

    const toggleMenu = () => {
        setMenuOpen((prev) => {
            if (!prev) setNotifOpen(false);
            return !prev;
        });
    };

    return (
        <header className="h-18 px-4 md:px-8 bg-white/70 backdrop-blur-xl border-b border-gray-200/50 flex items-center justify-between sticky top-0 z-40 transition-all duration-300">
            <div className="flex items-center gap-5">
                {toggleSidebar && (
                    <button 
                        onClick={toggleSidebar} 
                        className="md:hidden p-2.5 text-gray-600 rounded-xl hover:bg-gray-100/80 active:scale-95 transition-all"
                        aria-label="Toggle menu"
                    >
                        {icon("M4 6h16M4 12h16M4 18h16")}
                    </button>
                )}
                
                
            </div>

            <div className="flex items-center gap-2.5 sm:gap-4">
                <div className="relative">
                    <button
                        onClick={toggleNotif}
                        className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-gray-200/60 bg-white/50 text-gray-600 flex items-center justify-center hover:bg-gray-50 hover:shadow-sm active:scale-95 transition-all duration-200 cursor-pointer ${
                            notifOpen ? "bg-indigo-50/80 text-[#7367f0] border-indigo-200 shadow-xs" : ""
                        }`}
                        title="Notifications"
                        aria-label="Notifications"
                    >
                        {icon("M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0", 21)}
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-xs animate-pulse">
                                {unreadCount > 9 ? "9+" : unreadCount}
                            </span>
                        )}
                    </button>

                    <NotificationDropdown
                        isOpen={notifOpen}
                        onClose={() => setNotifOpen(false)}
                        onUnreadCountChange={setUnreadCount}
                    />
                </div>

                <div className="relative" ref={menuRef}>
                    <button 
                        className="flex items-center gap-3 border border-gray-200/60 bg-white/50 rounded-full p-1.5 pr-4 hover:bg-gray-50 hover:shadow-sm active:scale-95 transition-all duration-200 cursor-pointer"
                        onClick={toggleMenu}
                    >
                        {avatarSrc ? (
                            <img
                                src={avatarSrc}
                                alt={displayName}
                                className="w-9 h-9 rounded-full object-cover border border-indigo-100 shadow-xs"
                                onError={(e) => {
                                    (e.target as HTMLElement).style.display = "none";
                                }}
                            />
                        ) : (
                            <div className="w-9 h-9 rounded-full bg-linear-to-tr from-[#7367f0] to-purple-500 text-white flex items-center justify-center font-bold text-sm shadow-inner">
                                {initials}
                            </div>
                        )}
                        <div className="hidden md:block text-left max-w-32">
                            <div className="text-[14px] font-bold text-gray-800 leading-none mb-0.5 truncate">{displayName}</div>
                            <div className="text-[11px] font-medium text-gray-500 leading-none truncate">{displayRole}</div>
                        </div>
                        <span className={`text-gray-400 transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`}>
                            {icon("M6 9l6 6 6-6", 16)}
                        </span>
                    </button>

                    {menuOpen && (
                        <div className="absolute right-0 top-[110%] w-56 bg-white/95 backdrop-blur-xl border border-gray-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] p-2.5 flex flex-col gap-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200 origin-top-right">
                            <div className="px-3 py-2 border-b border-gray-50 mb-1">
                                <div className="text-[14px] font-bold text-gray-800 truncate">{displayName}</div>
                                <div className="text-[11px] font-medium text-gray-500 truncate">{user?.email || displayRole}</div>
                            </div>
                            <Link 
                                href="/profile"
                                onClick={() => setMenuOpen(false)}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium text-gray-700 hover:bg-gray-50 hover:text-indigo-600 text-left w-full transition-colors cursor-pointer"
                            >
                                {icon("M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", 18)}
                                Profile
                            </Link>
                            <Link 
                                href="/settings"
                                onClick={() => setMenuOpen(false)}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium text-gray-700 hover:bg-gray-50 hover:text-indigo-600 text-left w-full transition-colors cursor-pointer"
                            >
                                {icon("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z", 18)}
                                Settings
                            </Link>
                            <div className="h-px bg-gray-100 my-1 mx-2" />
                            <button 
                                onClick={() => {
                                    setMenuOpen(false);
                                    logout();
                                }}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium text-red-600 hover:bg-red-50 text-left w-full transition-colors group cursor-pointer"
                            >
                                <span className="group-hover:scale-110 transition-transform">
                                    {icon("M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9", 18)}
                                </span>
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
