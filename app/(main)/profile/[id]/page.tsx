"use client";

import ProfileClient from "@/components/ui/profileData";
import ErrorPage from "@/components/ui/errorPage";
import useSWR from "swr";
import { fetcher } from "@/lib/dataFetcher";
import ProfileSkeleton from "@/components/ui/ProfileSkeleton"
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

interface Props {
    params: Promise<{
        id: string;
    }>;
}

export default function ProfilePage() {
    const router = useRouter();
   
    const { id } = useParams<{ id: string }>();
    const { data, error, isLoading } = useSWR(
        `/api/profile/${id}`,
        fetcher
    );
    useEffect(() => {
        if (data?.redirect) {
            router.replace(data.redirect);
        }
    }, [data, router]);
    if (isLoading || data?.redirect) {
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
            friendshipStatus={data.friendshipStatus}
        />
    );
}