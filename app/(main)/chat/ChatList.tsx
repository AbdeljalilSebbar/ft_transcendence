'use client'

import Alert from "@/components/ui/alert";
import GetContacts, { fetcher } from "./GetContacts";
import useSWR from "swr";
import Skeleton from "@/components/ui/Skeleton";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, Users } from "lucide-react";

export default function ChatList() {
    const { data, isLoading, error } = useSWR('/api/chat', fetcher);
    const pathid = usePathname();
    
    if (error || (data && !Array.isArray(data))) {
        const errText = error?.message || (typeof data === "string" ? data : data?.error) || "Error loading conversations";
        return (
            <div className="p-4">
                <Alert children={errText} variant="danger" />
            </div>
        );
    }
    if (isLoading)
        return (
            <div className="p-4 space-y-3">
                <Skeleton />
            </div>
        );

    const safeChats = Array.isArray(data) ? data : [];

    return (
        <div className="flex flex-col h-full min-h-0 bg-white">
            <div className="shrink-0 px-4 py-3.5 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-primary" />
                    <h1 className="text-base font-bold text-title">Messages</h1>
                </div>
                {safeChats.length > 0 && (
                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-primary/10 text-primary">
                        {safeChats.length}
                    </span>
                )}
            </div>

            <div className="flex-1 overflow-y-auto py-2">
                <div className="px-4 py-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
                        Conversations
                    </span>
                </div>
                <ul className="space-y-1 px-2.5">
                    {safeChats.length > 0 ? (
                        safeChats.map((chat: any, index: number) => {
                            const isActive = pathid.split("/")[2] === chat.id;
                            const dt: any = new Date();
                            const seendt: any = new Date(chat.lastSeenAt);
                            const isOnline = (dt - seendt) / 1000 < 900;
                            const displayName = [chat.firstName, chat.lastName].filter(Boolean).join(" ") || chat.firstName || "User";

                            return (
                                <Link href={`/chat/${chat.id}`} key={chat.id ?? index} className="block">
                                    <li className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
                                        isActive
                                            ? 'bg-primary text-white shadow-sm shadow-primary/25'
                                            : 'hover:bg-gray-50/90 text-title'
                                    }`}>
                                        <div className="relative shrink-0">
                                            <img
                                                src={`${chat.avatarUrl ?? '/default_profile.png'}`}
                                                alt={displayName}
                                                className={`w-10 h-10 rounded-full object-cover ${
                                                    isActive ? 'ring-2 ring-white/50' : 'ring-1 ring-gray-200'
                                                }`}
                                            />
                                            <span 
                                                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ${
                                                    isActive ? 'ring-primary' : 'ring-white'
                                                } ${isOnline ? 'bg-success' : 'bg-gray-300'}`}
                                                title={isOnline ? "Online" : "Offline"}
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm font-semibold truncate ${isActive ? 'text-white' : 'text-title'}`}>
                                                {displayName}
                                            </p>
                                            <p className={`text-xs truncate ${isActive ? 'text-white/80' : 'text-secondary'}`}>
                                                {isOnline ? 'Online' : 'Offline'}
                                            </p>
                                        </div>
                                    </li>
                                </Link>
                            );
                        })
                    ) : (
                        <li className="px-3 py-4 text-center text-secondary text-xs bg-gray-50/50 rounded-xl mx-1 border border-dashed border-gray-200">
                            No conversations yet
                        </li>
                    )}
                </ul>

                <div className="px-4 pt-5 pb-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>Connections</span>
                    </span>
                </div>

                <ul className="space-y-1 px-2.5 pb-4">
                    <GetContacts chats={safeChats} />
                </ul>
            </div>
        </div>
    );
}


