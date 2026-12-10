"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Connection, User } from "../types";
import { Users, UserMinus, ArrowDownAZ, ArrowUpZA } from "lucide-react";

interface ConnectionsSectionProps {
  connections: Connection[];
  currentUserId: string | null;
  onRemove?: (connectionId: string) => void;
}

export default function ConnectionsSection({connections,currentUserId,onRemove,}: ConnectionsSectionProps) {
  const router = useRouter();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const getFriend = (conn: Connection): User | undefined => {
    if (currentUserId) {
      if (conn.senderId === currentUserId) {
        return conn.receiver;
      }
      if (conn.receiverId === currentUserId) {
        return conn.sender;
      }
    }
    return conn.receiver || conn.sender;
  };
  
  const getFriendName = (conn: Connection): string => {
    const friend = getFriend(conn);
    const firstName = friend?.first_name || (friend as any)?.firstName || "";
    const lastName = friend?.last_name || (friend as any)?.lastName || "";
    const full = `${firstName} ${lastName}`.trim();
    if (full)
      return full;
    return (friend as any)?.name || (friend as any)?.userName || "Peer";
  };

  const sortedConnections = useMemo(() => {
    return [...connections].sort((a, b) => {
      const nameA = getFriendName(a).toLowerCase();
      const nameB = getFriendName(b).toLowerCase();

      return sortDirection === "asc"
        ? nameA.localeCompare(nameB)
        : nameB.localeCompare(nameA);
    });
  }, [connections, sortDirection, currentUserId]);

  const toggleSort = () => {
    setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-xs p-4 sm:p-6 w-full flex flex-col">
      <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-gray-100 shrink-0 gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#7367f0]/10 text-[#7367f0] flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <h2 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight">
            Connections ({connections.length})
          </h2>
        </div>

        {connections.length > 0 && (
          <button
            type="button"
            onClick={toggleSort}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#7367f0]/10 text-[#7367f0] hover:bg-[#7367f0] hover:text-white border border-[#7367f0]/20 active:scale-95 transition-all cursor-pointer shadow-2xs group"
            title={`Current sort: ${sortDirection === "asc" ? "A to Z" : "Z to A"}. Click to toggle.`}
          >
            {sortDirection === "asc" ? (
              <>
                <ArrowDownAZ className="w-4 h-4" />
                <span>A &rarr; Z</span>
              </>
            ) : (
              <>
                <ArrowUpZA className="w-4 h-4" />
                <span>Z &rarr; A</span>
              </>
            )}
          </button>
        )}
      </div>

      {sortedConnections.length === 0 ? (
        <div className="py-8 text-center flex flex-col items-center justify-center">
          <p className="text-xs sm:text-sm text-gray-400">
            You don't have any active connections yet.
          </p>
        </div>
      ) : (
        <div
          className="divide-y divide-gray-100 max-h-105 overflow-y-auto overscroll-contain pr-1 sm:pr-2
          [&::-webkit-scrollbar]:w-1.5 
          [&::-webkit-scrollbar-track]:bg-transparent 
          [&::-webkit-scrollbar-thumb]:bg-gray-200 
          [&::-webkit-scrollbar-thumb]:rounded-full 
          hover:[&::-webkit-scrollbar-thumb]:bg-gray-300"
        >
          {sortedConnections.map((conn) => {
            const friend: any = getFriend(conn);
            if (!friend)
              return null;

            const avatarSrc = friend.avatarUrl || friend.avatar_url || "/images/profile-default.jpg";
            const fullName = getFriendName(conn);

            return (
              <div
                key={conn.id}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1 hover:bg-gray-50/50 rounded-xl px-2 transition-colors"
              >
                <div
                  onClick={() => router.push(`/profile/${friend.userName || friend.id}`)}
                  className="flex items-center gap-3 min-w-0 cursor-pointer group"
                >
                  <div className="relative w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full overflow-hidden border border-gray-100 shadow-2xs group-hover:scale-105 transition-transform">
                    <Image
                      src={avatarSrc}
                      unoptimized={avatarSrc.startsWith("/api/private-images/")}
                      alt={fullName}
                      fill
                      className="object-cover"
                      sizes="44px"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-semibold text-gray-900 group-hover:text-[#7367f0] transition-colors truncate">
                      {fullName}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-gray-500 truncate mt-0.5">
                      {friend.institution_or_job || friend.bio || "Student"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemove?.(conn.id)}
                  className="inline-flex items-center gap-1.5 shrink-0 px-3 py-1.5 text-xs font-semibold rounded-xl border border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50/50 active:scale-95 transition-all cursor-pointer"
                >
                  <UserMinus className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
