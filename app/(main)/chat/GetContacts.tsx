'use client'

import useSWR from "swr";
import Alert from "@/components/ui/alert";
import Skeleton from "@/components/ui/Skeleton";
import Link from "next/link";
import { useSession } from "@/hooks/useSession";
import { MessageSquarePlus } from "lucide-react";

export const fetcher = (url: string) => (fetch(url).then(res => res.json()));

export default function GetContacts({ chats }: any) {
    const { error, isLoading, data } = useSWR('/api/connections', fetcher);
    const UserId = useSession();

    if (error || (data && !Array.isArray(data))) {
        const errText = error?.message || (typeof data === "string" ? data : data?.error) || "Error loading contacts";
        return <Alert children={errText} variant="danger" />;
    }
    if (isLoading || !data)
        return <Skeleton />;

    const safeChats = Array.isArray(chats) ? chats : [];
    const contacts = data.filter((cn: any) => {
        if (cn.status !== "ACCEPTED")
            return false;
        const conn = UserId === cn.senderId ? cn.receiver : cn.sender;
        if (!conn) return false;
        return !safeChats.some((ele: any) => ele.id === conn.id);
    });

    if (contacts.length === 0) {
        return (
            <li className="px-3 py-4 text-center text-secondary text-xs bg-gray-50/50 rounded-xl mx-1 border border-dashed border-gray-200">
                No new connections to message
            </li>
        );
    }

    return (
        <>
            {contacts.map((contact: any, index: number) => {
                const conn = UserId === contact.senderId ? contact.receiver : contact.sender;
                const avatar = conn.avatarUrl ?? '/default_profile.png';
                const fullName = [conn.first_name, conn.last_name].filter(Boolean).join(" ") || "User";

                return (
                    <Link href={`/chat/${conn.id}`} key={conn.id ?? index} className="block group">
                        <li className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer hover:bg-gray-50/90 active:bg-gray-100 transition-all">
                            <img
                                src={avatar}
                                alt={fullName}
                                className="w-9 h-9 rounded-full object-cover shrink-0 ring-1 ring-gray-200"
                            />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-title truncate group-hover:text-primary transition-colors">
                                    {fullName}
                                </p>
                                <p className="text-xs text-secondary truncate">
                                    Start chatting
                                </p>
                            </div>
                            <MessageSquarePlus className="w-4 h-4 text-secondary/60 group-hover:text-primary transition-colors shrink-0" />
                        </li>
                    </Link>
                );
            })}
        </>
    );
}


