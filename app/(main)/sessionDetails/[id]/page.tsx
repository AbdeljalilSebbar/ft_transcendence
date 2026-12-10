'use client';

import useSWR from 'swr';
import { useParams } from 'next/navigation';

import SessionDetails from "@/components/ui/SessionDetails";
import ErrorPage from "@/components/ui/errorPage";
import { fetcher } from '@/lib/dataFetcher';


export default function SessionDetailsPage() {
    const { id } = useParams<{ id: string }>();

    const { data, error, isLoading } = useSWR(
        id ? `/api/sessionDetails/${id}` : null,
        fetcher
    );

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-50 to-blue-50/50">
                <p className="text-lg font-medium text-slate-600 animate-pulse">
                    Loading session details...
                </p>
            </div>
        );
    }

    if (error || !data?.SessionDetailsId) {
        return <ErrorPage />;
    }

    const SessionDetailsId = data.SessionDetailsId;

    const averageRating = SessionDetailsId.sessionReviwes.length > 0
        ? SessionDetailsId.sessionReviwes.reduce(
            (sum: number, review: any) => sum + review.rating,
            0
        ) / SessionDetailsId.sessionReviwes.length
        : 0;

    const formatDate = (dateStr: string) => {
        try {
            const [year, month, day] = dateStr.split("-").map(Number);
            const date = new Date(year, month - 1, day);

            return new Intl.DateTimeFormat("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            }).format(date);
        } catch {
            return dateStr;
        }
    };

    const formatTime = (timeStr: string) => {
        try {
            const [hour, minute] = timeStr.split(":");
            return `${hour}:${minute}`;
        } catch {
            return timeStr;
        }
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-50 to-blue-50/50 py-10 px-4 sm:px-6 lg:px-8">
            <SessionDetails
                title={SessionDetailsId.title}
                rating={averageRating}
                status={SessionDetailsId.status}
                host={
                    SessionDetailsId.host?.name ||
                    ([SessionDetailsId.host?.firstName, SessionDetailsId.host?.lastName]
                        .filter(Boolean)
                        .join(" ")) ||
                    SessionDetailsId.host?.userName ||
                    (SessionDetailsId.host?.email
                        ? SessionDetailsId.host.email.split("@")[0]
                        : "Organizer")
                }
                userHost={SessionDetailsId.host?.userName}
                about={SessionDetailsId.topic}
                sessionDescription={SessionDetailsId.description ?? "No description"}
                isOnline={SessionDetailsId.type}
                dateStart={formatDate(SessionDetailsId.scheduledStart.split("T")[0])}
                timeStart={formatTime(SessionDetailsId.scheduledStart.split("T")[1].slice(0, 5))}
                timeEnd={formatTime(SessionDetailsId.scheduledEnd.split("T")[1].slice(0, 5))}
                visibility={SessionDetailsId.privacy}
                participants={SessionDetailsId.sessionParticipants}
                meetLink={SessionDetailsId.locationRoom ?? "No Link To This Session"}
                reviews={SessionDetailsId.sessionReviwes?.map((review: any, number: number) => ({
                    id: number,
                    userName: review.user.userName,
                    name: [review.user.firstName, review.user.lastName]
                        .filter(Boolean)
                        .join(" ") || review.user.name,
                    rating: review.rating,
                    comment: review.comment ?? "No FeedBack",
                    userAvatar: review.user.avatarUrl,
                }))}
                documentUrlPdf={SessionDetailsId.documentFile}
            />
        </div>
    );
}