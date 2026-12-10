"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface SessionProps {
    sessionTitle: string;
    sessionSubject: string;
    createdName: string;
    createdTime: string;
    sessionTime: string;
    endTime: string;
    status: string;
    ratingFeedback?: number;
    className?: string;
    sessionId: string;
}

const Icons = {
    Star: ({ className = "", style = {} }: { className?: string; style?: React.CSSProperties }) => (
        <svg
            className={className}
            style={style}
            fill="currentColor"
            viewBox="0 0 20 20"
        >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
    ),
    User: ({ className = "" }: { className?: string }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
    ),
    Clock: ({ className = "" }: { className?: string }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    Book: ({ className = "" }: { className?: string }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
    ),
    ArrowRight: ({ className = "" }: { className?: string }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
    ),
    CheckValid: ({ className = "" }: { className?: string }) => (
        <svg className={className} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
    ),
    checkInvalid: ({ className = "", style = {} }: { className?: string; style?: React.CSSProperties }) => (
        <svg
            className={className}
            style={style}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M6 18L18 6M6 6l12 12" />
        </svg>
    ),
};

export default function SessionCenter({
    sessionTitle,
    sessionSubject,
    createdName,
    createdTime,
    sessionTime,
    endTime,
    status,
    ratingFeedback,
    className = "",
    sessionId
}: SessionProps) {
    const [isHovered, setIsHovered] = useState(false);
    const router = useRouter();
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);

        if (isNaN(date.getTime())) {
            return dateStr;
        }

        return new Intl.DateTimeFormat("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
        }).format(date);
    };
    const fixViewShow = (views: number): string => {
        return views.toLocaleString();
    };

    return (
        <div
            className={`group truncate overflow-auto relative session-card w-full rounded-2xl shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)] bg-linear-to-br from-white via-white to-gray-50/80 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:shadow-pulper-500/10 cursor-pointer border border-gray-100/50 hover:border-pulper-100/50 ${className}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                }
            }}
        >
            <div className="relative flex items-start gap-4">
                <div className="relative">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl ring-2 ring-white/50 transition-all duration-300">
                        <span className={`flex h-full w-full items-center justify-center transition-transfor duration-500 group-hover:scale-110 bg-gradient-to-br from-blue-500 to-blue-600`}>
                            <Icons.Book className="h-8 w-8 text-white/90" />
                        </span>
                    </div>
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="max-w-[90%]">
                            <h3 className="truncate text-lg font-semibold text-gray-800 transition-colors group-hover:text-[#7367f0] max-w-64">
                                {sessionTitle}
                            </h3>
                        </div>

                        <div>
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
                        </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">

                        <div className="flex items-center gap-1.5">
                            {ratingFeedback && ratingFeedback > 0 ? (
                                <>
                                    <div className="flex items-center gap-0.5">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Icons.Star
                                                key={star}
                                                className={`h-3.5 w-3.5 ${star <= ratingFeedback
                                                    ? "text-amber-400"
                                                    : "text-gray-200"
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-xs font-semibold text-gray-700">
                                        {ratingFeedback.toFixed(1)}
                                    </span>
                                </>
                            ) : (
                                <span className="text-xs font-medium text-gray-400">
                                    No rating yet
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Icons.User className="h-3.5 w-3.5 text-gray-400" />
                            <span>
                                by <strong className="font-medium text-gray-700 hover:text-[#7367f0] transition-colors">{createdName}</strong>
                            </span>
                        </div>

                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-gray-100 bg-gray-50/80 px-2.5 py-1.5 text-xs font-medium text-gray-800 transition-colors hover:border-indigo-100 hover:bg-indigo-50/50">
                            <svg
                                className="h-3.5 w-3.5 text-indigo-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v14H4V6a1 1 0 011-1z"
                                />
                            </svg>

                            <span>{formatDate(createdTime)}</span>
                        </div>

                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-600 wrap-break-word whitespace-normal" title={sessionSubject}>
                        {sessionSubject}
                    </p>
                </div>
            </div>
            <div className="mt-4 border-t border-gray-200/80"/>
            <div className="relative pt-4 flex items-end justify-end gap-3">
                <button
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-all hover:text-[#7367f0] cursor-pointer group/btn"
                    onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/sessionDetails/${sessionId}`);
                    }}
                >
                    <span>View Details</span>
                    <Icons.ArrowRight className={`h-4 w-4 transition-all duration-300 ${isHovered ? 'translate-x-1' : ''}`} />
                </button>
            </div>
            <div
                className={`absolute inset-0 rounded-2xl bg-linear-to-br from-blue-500/0 to-blue-500/0 transition-all duration-500 pointer-events-none ${isHovered ? 'from-blue-400/5 to-purple-400/5' : ''
                    }`}
                aria-hidden="true"
            />
        </div>
    );
}