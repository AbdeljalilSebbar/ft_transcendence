"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/dataFetcher";
import ProfileSkeleton from "@/components/ui/ProfileSkeleton"
import ProfileClient from "@/components/ui/profileData";
import ErrorPage from "@/components/ui/errorPage";

export default function ProfileRedirectPage() {
  const { data, error, isLoading } = useSWR(
    `/api/profile`,
    fetcher
  );

  if (isLoading) {
    return <ProfileSkeleton

    />;
  }

  if (error || !data) {
    return <ErrorPage />;
  }

  return (
    <ProfileClient
      clientData={data.clientData}
      clientSessionsCreated={data.clientSessions}
      clientSessionsVisited={data.visitedSessions}
      clientFrineds={data.clientFriends}
      clientSkills={data.clientSkills}
      clientLogsActivites={data.clientLogsData}
      isOwner={data.ownerLogged}
      friendshipStatus={data.friendshipStatus || "MY_PROFILE"}
    />
  );
}

