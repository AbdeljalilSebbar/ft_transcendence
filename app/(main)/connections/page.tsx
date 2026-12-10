"use client";

import { useState } from "react";
import NetworkSidebar from "./_components/NetworkSidebar";
import InvitationsSection from "./_components/InvitationsSection";
import ConnectionsSection from "./_components/ConnectionsSection";
import PeopleYouMayKnow from "./_components/PeopleYouMayKnow";
import SearchBar from "@/components/ui/SearchBar";
import Toast, { ToastProps } from "@/components/ui/Toast";
import { useConnections } from "@/context/ConnectionsContext";
import { User } from "./types";
import { Loader2 } from "lucide-react";

export default function ConnectionsPage() {
  const {
    connections,
    suggestions,
    allUsers,
    loading,
    currentUserId: CURRENT_USER_ID,
    handleAccept,
    handleRejectOrDelete,
    handleConnect,
  } = useConnections();

  const [activeTab, setActiveTab] = useState<"invitations" | "connections">("invitations");
  const [text, setText] = useState<string>("");
  const [toast, setToast] = useState<{ message: string; status: ToastProps["status"] } | null>(null);

  const onAcceptWithToast = async (connectionId: string) => {
    try {
      await handleAccept(connectionId);
      setToast({ message: "Connection invitation accepted!", status: "success" });
    } catch {
      setToast({ message: "Failed to accept connection.", status: "failure" });
    }
  };

  const onRejectWithToast = async (connectionId: string) => {
    try {
      await handleRejectOrDelete(connectionId);
      setToast({ message: "Invitation declined.", status: "info" });
    } catch {
      setToast({ message: "Failed to decline invitation.", status: "failure" });
    }
  };

  const onCancelWithToast = async (connectionId: string) => {
    try {
      await handleRejectOrDelete(connectionId);
      setToast({ message: "Invitation cancelled.", status: "info" });
    } catch {
      setToast({ message: "Failed to cancel invitation.", status: "failure" });
    }
  };

  const onRemoveWithToast = async (connectionId: string) => {
    try {
      await handleRejectOrDelete(connectionId);
      setToast({ message: "Connection removed.", status: "info" });
    } catch {
      setToast({ message: "Failed to remove connection.", status: "failure" });
    }
  };

  const onConnectWithToast = async (targetUser: User) => {
    try {
      await handleConnect(targetUser);
      setToast({ 
        message: `Connection request sent to ${targetUser.first_name || "user"}!`, 
        status: "success" 
      });
    } catch {
      setToast({ message: "Failed to send request.", status: "failure" });
    }
  };

  const query = text.toLowerCase().trim();

  const matchesSearch = (user?: { first_name?: string; last_name?: string }) => {
    if (!query) return true;
    if (!user) return false;

    const firstName = user.first_name?.toLowerCase() || "";
    const lastName = user.last_name?.toLowerCase() || "";
    const fullName = `${firstName} ${lastName}`;

    return (
      firstName.includes(query) ||
      lastName.includes(query) ||
      fullName.includes(query)
    );
  };


  const acceptedConnections = connections.filter((c) => {
    if (c.status !== "ACCEPTED")
      return false;
    const friend = c.senderId === CURRENT_USER_ID ? c.receiver : c.sender;
    return matchesSearch(friend);
  });


  const receivedInvitations = connections.filter((c) => {
    if (c.status !== "PENDING" || c.receiverId !== CURRENT_USER_ID)
      return false;
    return matchesSearch(c.sender);
  });


  const sentInvitations = connections.filter((c) => {
    if (c.status !== "PENDING" || c.senderId !== CURRENT_USER_ID) 
      return false;
    return matchesSearch(c.receiver);
  });


  const excludedUserIds = new Set<string>(CURRENT_USER_ID ? [CURRENT_USER_ID] : []);
  
  connections.forEach((c) => {
    if (c.status === "ACCEPTED" || c.status === "PENDING") {
      excludedUserIds.add(c.senderId);
      excludedUserIds.add(c.receiverId);
    }
  });



  const nonConnectedUsers = allUsers.filter((u) => !excludedUserIds.has(u.id));

  const displayedSuggestions = query ? nonConnectedUsers.filter((u) => matchesSearch(u)) : suggestions.filter((u) => !excludedUserIds.has(u.id));

  const totalInvitationsCount = connections.filter(
    (c) => c.status === "PENDING"
  ).length;

  const totalConnectionsCount = connections.filter(
    (c) => c.status === "ACCEPTED"
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafc] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 text-[#7367f0] animate-spin" />
        <p className="text-xs sm:text-sm text-gray-500 font-medium">Loading your network...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafc] py-6 sm:py-8 px-4 sm:px-6">
      {toast && (
        <Toast
          message={toast.message}
          status={toast.status}
          onClose={() => setToast(null)}
          position="top-right"
        />
      )}

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="col-span-full">
          <SearchBar
            value={text}
            onChange={setText}
            placeholder="search..."
          />
        </div>

        <div className="lg:col-span-1">
          <NetworkSidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            invitationsCount={totalInvitationsCount}
            connectionsCount={totalConnectionsCount}
          />
        </div>

        <div className="lg:col-span-3 space-y-6">
          {activeTab === "invitations" ? (
            <InvitationsSection
              receivedInvitations={receivedInvitations}
              sentInvitations={sentInvitations}
              onAccept={onAcceptWithToast}
              onReject={onRejectWithToast}
              onCancel={onCancelWithToast}
            />
          ) : (
            <ConnectionsSection
              connections={acceptedConnections}
              currentUserId={CURRENT_USER_ID || ""}
              onRemove={onRemoveWithToast}
            />
          )}

          <PeopleYouMayKnow
            suggestions={displayedSuggestions}
            onConnect={onConnectWithToast}
          />
        </div>
      </div>
    </div>
  );
}
