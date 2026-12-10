"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
    LayoutDashboard,
    User,
    Video,
    MessageSquare,
    BrainCircuit,
    Users,
    Settings,
    LogOut,
    X,
    LucideIcon,
    Key,
} from "lucide-react";
interface SidebarItem {
    label: string;
    href: string;
    icon: LucideIcon;
}

const SID_ITEMS: SidebarItem[] = [
    { label: "Home", href: "/dashboard", icon: LayoutDashboard },
    { label: "Profile", href: "/profile", icon: User },
    { label: "Sessions", href: "/sessions", icon: Video },
    { label: "Chats", href: "/chat", icon: MessageSquare },
    { label: "Quiz", href: "/quizzes", icon: BrainCircuit },
    { label: "Friends", href: "/connections", icon: Users },
    { label: "Api Key", href: "/ApiKey", icon: Key },
    { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar({ mobileOpen, setMobileOpen }: { mobileOpen?: boolean, setMobileOpen?: (val: boolean) => void }) {
    const pathname = usePathname();
    const { user, logout } = useCurrentUser();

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

    const handleItemClick = () => {
        if (setMobileOpen) {
            setMobileOpen(false);
        }
    };

    return (

        <aside className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 flex flex-col transition-transform duration-300 ease-in-out`}>
            <div className="flex items-center justify-between p-4 border-b border-gray-50">
                <Link href="/dashboard" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center p-1 shrink-0 shadow-sm overflow-hidden group-hover:shadow-md transition-shadow">
                        <Image
                            loading="eager"
                            src="/icons/icon-192x192.png"
                            alt="Nataalmo Logo"
                            width={36}
                            height={36}
                            className="object-contain"
                            priority
                        />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[16px] font-extrabold text-[#1E0B6B] tracking-tight group-hover:text-indigo-600 transition-colors">
                            Nataalmo
                        </span>
                        <span className="text-[10px] font-semibold text-[#7367f0] uppercase tracking-wider">
                            Peer Learning
                        </span>
                    </div>
                </Link>
                {setMobileOpen && (
                    <button
                        className="md:hidden text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Close sidebar"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            <nav className="flex-1 p-3 overflow-y-auto flex flex-col gap-1">
                {SID_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                        pathname === item.href ||
                        (item.href !== "/" && pathname?.startsWith(item.href)) ||
                        (item.href === "/sessions" && pathname?.startsWith("/sessionDetails"));

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={handleItemClick}
                            className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                ? 'bg-[#7367f0] text-white shadow-sm shadow-[#7367f0]/30 font-semibold'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                        >
                            <Icon
                                className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-[#7367f0]'
                                    }`}
                                strokeWidth={isActive ? 2.2 : 1.9}
                            />
                            <span className="truncate">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-3 border-t border-gray-100 flex items-center justify-between gap-2 bg-gray-50/50">
                <Link
                    href="/profile"
                    onClick={handleItemClick}
                    className="flex items-center gap-2.5 flex-1 min-w-0 p-1.5 rounded-xl hover:bg-gray-100/80 transition-colors group cursor-pointer"
                    title="View Profile"
                >
                    {avatarSrc ? (
                        <img
                            src={avatarSrc}
                            alt={displayName}
                            className="w-9 h-9 rounded-full object-cover shrink-0 border border-gray-200 group-hover:border-[#7367f0] transition-colors"
                            onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                            }}
                        />
                    ) : (
                        <div className="w-9 h-9 rounded-full bg-linear-to-tr from-[#7367f0] to-purple-500 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                            {initials}
                        </div>
                    )}
                    <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-semibold text-gray-900 truncate group-hover:text-[#7367f0] transition-colors">
                            {displayName}
                        </div>
                        <div className="text-[11px] text-gray-500 truncate">
                            {displayRole}
                        </div>
                    </div>
                </Link>

                <button
                    onClick={logout}
                    title="Logout"
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-150 active:scale-95 cursor-pointer shrink-0"
                    aria-label="Logout"
                >
                    <LogOut className="w-4.5 h-4.5" strokeWidth={2} />
                </button>
            </div>
        </aside>
    );
}
