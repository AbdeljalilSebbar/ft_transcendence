"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Connection } from "../types";
import { Mail, Check, X } from "lucide-react";

interface InvitationsSectionProps {
  receivedInvitations: Connection[];
  sentInvitations: Connection[];
  onAccept: (connectionId: string) => void;
  onReject: (connectionId: string) => void;
  onCancel: (connectionId: string) => void;
}

export default function InvitationsSection({
  receivedInvitations,
  sentInvitations,
  onAccept,
  onReject,
  onCancel,
}: InvitationsSectionProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"received" | "sent">("received");

  const total = receivedInvitations.length + sentInvitations.length;
  const list = tab === "received" ? receivedInvitations : sentInvitations;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-xs p-4 sm:p-6 w-full flex flex-col">
      <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#7367f0]/10 text-[#7367f0] flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <h2 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight">
            Invitations ({total})
          </h2>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-gray-50 border border-gray-100 rounded-xl">
          {(["received", "sent"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`capitalize px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                tab === t
                  ? "bg-white text-[#7367f0] shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              {t} ({t === "received" ? receivedInvitations.length : sentInvitations.length})
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="py-8 text-center flex flex-col items-center justify-center">
          <p className="text-xs sm:text-sm text-gray-400">
            No {tab} invitations right now.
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
          {list.map((conn) => {
            const person: any = tab === "received" ? conn.sender : conn.receiver;
            if (!person) return null;

            const avatarSrc = person.avatarUrl || person.avatar_url || "/images/profile-default.jpg";
            const fullName = `${person.first_name || ""} ${person.last_name || ""}`.trim() || "Peer";

            return (
              <div
                key={conn.id}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1 hover:bg-gray-50/50 rounded-xl px-2 transition-colors"
              >
                <div
                  onClick={() => router.push(`/profile/${person.userName || person.id}`)}
                  className="flex flex-1 min-w-0 items-center gap-3 cursor-pointer group"
                >
                  <div className="relative shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-gray-100 shadow-2xs group-hover:scale-105 transition-transform">
                    <Image
                      src={avatarSrc}
                      unoptimized={avatarSrc.startsWith("/api/private-images/")}
                      alt={fullName}
                      fill
                      className="object-cover"
                      sizes="(min-width: 640px) 44px, 40px"
                      loading="eager"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs sm:text-sm font-semibold text-gray-900 group-hover:text-[#7367f0] transition-colors truncate">
                      {fullName}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-gray-500 truncate mt-0.5">
                      {person.institution_or_job || person.bio || "Student at Nataalmo"}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {tab === "received" ? (
                    <>
                      <button
                        onClick={() => onReject(conn.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                      <button
                        onClick={() => onAccept(conn.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#7367f0] hover:bg-[#5e50ee] text-white text-xs font-semibold shadow-2xs shadow-[#7367f0]/20 active:scale-95 transition-all cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => onCancel(conn.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
