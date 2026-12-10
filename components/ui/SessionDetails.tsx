'use client'

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePagination } from "@/hooks/usePagination";

interface Reviews {
    id: number;
    name: string;
    rating: number;
    comment: string;
    userName: string;
    userAvatar: string;
}

interface SessionProps {
    title: string;
    rating: number;
    status: string;
    host: string;
    userHost: string;
    about: string;
    sessionDescription: string;
    isOnline: string;
    dateStart: string;
    timeStart: string;
    timeEnd: string;
    visibility: string;
    participants: number;
    meetLink: string;
    reviews: Reviews[];
    documentUrlPdf?: string;
}

const Icons = {
    Globe: () => (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M12 21a9 9 0 100-18 9 9 0 000 18Zm0 0c2.2-2.4 3.5-5.5 3.5-9S14.2 5.4 12 3m0 18c-2.2-2.4-3.5-5.5-3.5-9S9.8 5.4 12 3m-8.5 9h17"
            />
        </svg>
    ),

    Calendar: () => (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M8 3v3m8-3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1Z"
            />
        </svg>
    ),

    Clock: () => (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M12 7v5l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0Z"
            />
        </svg>
    ),

    Lock: () => (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M7 10V7a5 5 0 0110 0v3m-9 0h8a2 2 0 012 2v7a2 2 0 01-2 2H8a2 2 0 01-2-2v-7a2 2 0 012-2Z"
            />
        </svg>
    ),

    Users: () => (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2m7-10a4 4 0 100-8 4 4 0 000 8Zm9 10v-2a4 4 0 00-3-3.87m-1-11.13a4 4 0 010 7.75"
            />
        </svg>
    ),

    Tag: () => (
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M20.59 13.41 13.41 20.6a2 2 0 01-2.82 0L3.4 13.41A2 2 0 013 12V5a2 2 0 012-2h7a2 2 0 011.41.59l7.18 7.18a2 2 0 010 2.82Z"
            />
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M7.5 7.5h.01"
            />
        </svg>
    ),

    Star: ({ filled = false }: { filled?: boolean }) => (
        <svg
            className={`h-4 w-4 ${filled
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-gray-300"
                }`}
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.5"
        >
            <path d="M12 3.5l2.63 5.33 5.88.85-4.25 4.14 1 5.86L12 16.9l-5.26 2.78 1-5.86-4.25-4.14 5.88-.85L12 3.5Z" />
        </svg>
    ),

    ArrowRight: () => (
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 12h14m-6-6 6 6-6 6"
            />
        </svg>
    ),

    Sparkles: () => (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="m12 3-1.2 4.1a3 3 0 01-2.1 2.1L4.5 10.4l4.2 1.2a3 3 0 012.1 2.1L12 18l1.2-4.3a3 3 0 012.1-2.1l4.2-1.2-4.2-1.2a3 3 0 01-2.1-2.1L12 3Zm6.5 12.5-.5 1.8a1.5 1.5 0 01-1 1l-1.8.5 1.8.5a1.5 1.5 0 011 1l.5 1.8.5-1.8a1.5 1.5 0 011-1l1.8-.5-1.8-.5a1.5 1.5 0 01-1-1l-.5-1.8Z"
            />
        </svg>
    ),

    Video: () => (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M15 10.5 19.5 8v8L15 13.5M5 6h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2Z"
            />
        </svg>
    ),
};

export default function SessionDetails({ title, rating, status, host, userHost, about, sessionDescription, isOnline, dateStart, timeStart, timeEnd, visibility, participants, meetLink, reviews, documentUrlPdf }: SessionProps) {
    const router = useRouter();
    const [avatarError, setAvatarError] = useState(false);
    const renderStars = (value: number) => {
        const stars = [];
        const roundedRating = Math.round(value);
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Icons.Star
                    key={i}
                    filled={i <= roundedRating}
                />
            );
        }
        return stars;
    };
    const formatDate = (dateStr: string) => {
        try {
            const date = new Date(dateStr);

            if (Number.isNaN(date.getTime())) {
                return dateStr;
            }

            return new Intl.DateTimeFormat("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
            }).format(date);
        } catch {
            return dateStr;
        }
    };

    const {
        currentItems: currentReview,
        currentPage: reviewPage,
        setCurrentPage: setReviewPage,
        totalPages: reviewPageTotal,
    } = usePagination(reviews ?? [], 3)

    return (
        <div className="min-h-screen bg-[#f7f8fc] px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">

                <div className="mb-6">
                    <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                        <span>Sessions</span>
                        <span>/</span>
                        <span className="font-medium text-gray-800">
                            Session details
                        </span>
                    </div>

                    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-3xl">
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${status === "UPCOMING"
                                        ? "bg-blue-50 text-blue-700 ring-blue-200"
                                        : status === "COMPLETED"
                                            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                            : "bg-gray-50 text-gray-600 ring-gray-200"
                                        }`}
                                >
                                    <span className={`h-1.5 w-1.5 rounded-full ${status === "UPCOMING"
                                        ? "bg-blue-500"
                                        : status === "COMPLETED"
                                            ? "bg-emerald-500"
                                            : "bg-gray-400"
                                        }`} />
                                    <span className="capitalize">{status}</span>
                                </span>
                                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                                    {isOnline}
                                </span>
                            </div>

                            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl wrap-break-word whitespace-normal">
                                {title}
                            </h1>

                            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                                            <path d="M0 0h24v24H0z" fill="none" />
                                            <path fill="currentColor" d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1q-.15.15-.15.36M20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83l3.75 3.75z" />
                                        </svg>
                                    </div>

                                    <span>
                                        Hosted by{" "}
                                        <span className="font-semibold text-gray-800 hover:text-text hover:cursor-pointer" onClick={() => {
                                            router.push(`/profile/${userHost}`)
                                        }}>
                                            {host}
                                        </span>
                                    </span>
                                </div>

                                <span className="hidden h-4 w-px bg-gray-300 sm:block" />

                                <div className="flex items-center gap-1.5">
                                    <div className="flex">
                                        {renderStars(rating)}
                                    </div>

                                    <span className="font-semibold text-gray-800">
                                        {rating.toFixed(1)}
                                    </span>

                                    <span>
                                        ({reviews?.length || 0} reviews)
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">

                    <div className="space-y-6">

                        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)] sm:p-7">
                            <div className="mb-4">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Session Topic
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Everything you need to know before joining.
                                </p>
                            </div>

                            <p className="text-sm leading-7 text-gray-600">
                                {about}
                            </p>
                        </section>

                        <section className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)]">
                            <div className="border-b border-violet-100 bg-violet-50/60 px-6 py-5 sm:px-7">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)]">
                                        <Icons.Sparkles />
                                    </div>

                                    <div>
                                        <h2 className="font-semibold text-gray-900">
                                            About This Session
                                        </h2>

                                        <p className="text-xs text-gray-500">
                                            Learn more about the session and what it covers
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 py-5 sm:px-7">
                                <p className="text-sm leading-7 text-gray-600">
                                    {sessionDescription}
                                </p>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)] sm:p-7">
                            <div className="mb-5">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Schedule & details
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Session timing and access information.
                                </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">

                                <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                                        <Icons.Calendar />
                                    </div>

                                    <p className="text-xs font-medium text-gray-400">
                                        Start date
                                    </p>

                                    <p className="mt-1 text-sm font-semibold text-gray-900">
                                        {formatDate(dateStart)}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                                        <Icons.Clock />
                                    </div>

                                    <p className="text-xs font-medium text-gray-400">
                                        Start time
                                    </p>

                                    <p className="mt-1 text-sm font-semibold text-gray-900">
                                        {timeStart}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                                        <Icons.Clock />
                                    </div>

                                    <p className="text-xs font-medium text-gray-400">
                                        End time
                                    </p>

                                    <p className="mt-1 text-sm font-semibold text-gray-900">
                                        {timeEnd}
                                    </p>
                                </div>

                            </div>

                            <div className="mt-3 grid gap-3 sm:grid-cols-2">

                                <div className="flex items-center gap-3 rounded-xl border border-gray-100 p-4">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                                        <Icons.Globe />
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Format
                                        </p>
                                        <p className="text-sm font-semibold text-gray-900">
                                            {isOnline}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 rounded-xl border border-gray-100 p-4">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                                        <Icons.Lock />
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Visibility
                                        </p>
                                        <p className="text-sm font-semibold capitalize text-gray-900">
                                            {visibility}
                                        </p>
                                    </div>
                                </div>

                            </div>
                            <div className="mt-3">
                                {documentUrlPdf && (
                                    <a
                                        href={documentUrlPdf}
                                        download
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/40 bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
                                    >
                                        <svg
                                            className="h-5 w-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={1.8}
                                                d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v3h16v-3"
                                            />
                                        </svg>

                                        Download Session PDF
                                    </a>
                                )}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)] sm:p-7">
                            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        Reviews
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Feedback from people who attended.
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="flex">
                                        {renderStars(rating)}
                                    </div>

                                    <span className="font-bold text-gray-900">
                                        {rating.toFixed(1)}
                                    </span>

                                    <span className="text-sm text-gray-400">
                                        / 5
                                    </span>
                                </div>
                            </div>




                            {reviews && reviews.length > 0 ?
                                (
                                    <div className="space-y-3">
                                        {currentReview.map((review) => (
                                            <div key={review.id} className="rounded-xl border border-gray-100 p-4 transition hover:border-gray-200 hover:bg-gray-50/50">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="flex items-center gap-3">
                                                        {review.userAvatar && !avatarError ?
                                                            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full overflow-hidden  bg-violet-100 text-sm font-bold text-violet-700">
                                                                <Image
                                                                    src={review.userAvatar}
                                                                    unoptimized={review.userAvatar?.startsWith("/api/private-images/")}
                                                                    fill
                                                                    sizes="128px"
                                                                    loading="eager"
                                                                    className="object-cover transition-all duration-200 group-hover:brightness-95"
                                                                    alt="user profile"
                                                                    onError={() => {
                                                                        setAvatarError(true)
                                                                    }}
                                                                />
                                                            </div> :
                                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                                                                {review.name.charAt(0).toUpperCase()}
                                                            </div>
                                                        }
                                                        <div className="cursor-pointer">
                                                            <p className="text-sm font-semibold text-gray-900 hover:text-primary" onClick={() => (router.push(`/profile/${review.userName}`))}>
                                                                {review.name}
                                                            </p>

                                                            <div className="mt-0.5 flex">
                                                                {renderStars(
                                                                    review.rating
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <p className="mt-3 text-sm leading-6 text-gray-600 wrap-break-word whitespace-normal">
                                                    {review.comment}
                                                </p>
                                            </div>
                                        ))}
                                        <div className="mt-8 flex items-center justify-center gap-4">
                                            <button
                                                disabled={reviewPage === 1}
                                                onClick={() => setReviewPage((page) => page - 1)}
                                                className="rounded-lg border border-[#4F46E5] bg-white px-5 py-2 text-sm font-semibold text-[#4F46E5] transition-all duration-200 hover:bg-[#4F46E5] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-60 disabled:active:scale-100"
                                            >
                                                Previous
                                            </button>

                                            <span className="text-sm font-medium text-gray-600">
                                                Page <span className="font-bold text-[#4F46E5]">{reviewPage}</span> of {reviewPageTotal}
                                            </span>

                                            <button
                                                disabled={reviewPage === reviewPageTotal}
                                                onClick={() => setReviewPage((page) => page + 1)}
                                                className="rounded-lg border border-[#4F46E5] bg-white px-5 py-2 text-sm font-semibold text-[#4F46E5] transition-all duration-200 hover:bg-[#4F46E5] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-60 disabled:active:scale-100"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-gray-200 py-10 text-center">
                                        <p className="text-sm font-medium text-gray-600">
                                            No reviews yet
                                        </p>

                                        <p className="mt-1 text-xs text-gray-400">
                                            Be the first person to leave feedback.
                                        </p>
                                    </div>
                                )}
                        </section>
                    </div>

                    <aside className="lg:sticky lg:top-6 lg:h-fit">

                        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                            <div className="bg-linear-to-br from-violet-600 to-indigo-600 p-6 text-white">
                                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                                    <Icons.Video />
                                </div>

                                <h2 className="text-lg font-bold">
                                    Ready to join?
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-violet-100">
                                    Join the online session when it starts.
                                </p>

                                <a
                                    href={meetLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
                                >
                                    Join meeting
                                    <Icons.ArrowRight />
                                </a>
                                {documentUrlPdf && (
                                    <a
                                        href={documentUrlPdf}
                                        download
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/15 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/25"
                                    >
                                        <svg
                                            className="h-5 w-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={1.8}
                                                d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v3h16v-3"
                                            />
                                        </svg>

                                        Download Session PDF
                                    </a>
                                )}
                            </div>

                            <div className="p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                            <Icons.Users />
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-400">
                                                Participants
                                            </p>

                                            <p className="text-lg font-bold text-gray-900">
                                                {participants.toString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 border-t border-gray-100 pt-5">
                                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                                        Session information
                                    </p>

                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between gap-3">
                                            <span className="text-gray-500">
                                                Format
                                            </span>

                                            <span className="font-medium text-gray-900">
                                                {isOnline}
                                            </span>
                                        </div>

                                        <div className="flex justify-between gap-3">
                                            <span className="text-gray-500">
                                                Visibility
                                            </span>

                                            <span className="font-medium capitalize text-gray-900">
                                                {visibility}
                                            </span>
                                        </div>

                                        <div className="flex justify-between gap-3">
                                            <span className="text-gray-500">
                                                Reviews
                                            </span>

                                            <span className="font-medium text-gray-900">
                                                {reviews?.length || 0}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}