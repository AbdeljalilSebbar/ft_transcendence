"use client";

import { UserPlus, Users } from "lucide-react";

interface NetworkSidebarProps {
  activeTab: "invitations" | "connections";
  setActiveTab: (tab: "invitations" | "connections") => void;
  invitationsCount: number;
  connectionsCount: number;
}

export default function NetworkSidebar({ activeTab, setActiveTab, invitationsCount,connectionsCount }: NetworkSidebarProps)
{
  const itemClass = (tab: "invitations" | "connections") =>
    `flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 cursor-pointer ${activeTab === tab
      ? "bg-[#7367f0]/10 text-[#7367f0] font-semibold"
      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
    }`;

  const badgeClass = (tab: "invitations" | "connections") =>
    activeTab === tab
      ? "bg-[#7367f0] text-white text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0"
      : "bg-gray-100 text-gray-700 text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0";

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-xs p-3.5 w-full">
      <h2 className="text-sm font-semibold text-gray-900 border-b border-gray-100 pb-2.5 mb-2.5 tracking-tight">
        Manage my network
      </h2>
      <nav className="flex flex-col space-y-1">
        <button
          onClick={() => setActiveTab("invitations")}
          className={itemClass("invitations")}
        >
          <span className="flex items-center gap-2.5">
            <UserPlus className="w-4 h-4 shrink-0" strokeWidth={activeTab === "invitations" ? 2.2 : 1.8} />
            <span>Invitations</span>
          </span>
          <span className={badgeClass("invitations")}>{invitationsCount}</span>
        </button>

        <button
          onClick={() => setActiveTab("connections")}
          className={itemClass("connections")}
        >
          <span className="flex items-center gap-2.5">
            <Users className="w-4 h-4 shrink-0" strokeWidth={activeTab === "connections" ? 2.2 : 1.8} />
            <span>Connections</span>
          </span>
          <span className={badgeClass("connections")}>{connectionsCount}</span>
        </button>
      </nav>
    </div>
  );
}
