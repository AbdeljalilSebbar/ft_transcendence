"use client";

import Link from "next/link";
import { Video, Calendar, Clock, ArrowRight, Sparkles } from "lucide-react";
import { DashboardSession } from "./types";

interface UpcomingSessionsWidgetProps {
    sessions: DashboardSession[];
}

export default function UpcomingSessionsWidget({ sessions }: UpcomingSessionsWidgetProps) {
    return (
        <div className="bg-white rounded-3xl p-5 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] border border-gray-100/90">

            <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-gray-100/90">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#7367f0] flex items-center justify-center border border-purple-100/80">
                        <Video className="w-4 h-4 stroke-[2]" />
                    </div>
                    <div>
                        <h2 className="text-sm font-semibold text-gray-900 tracking-tight leading-tight">
                            Live & Upcoming Sessions
                        </h2>
                        <p className="text-[11px] text-gray-500">Public peer study groups</p>
                    </div>
                </div>

                <Link
                    href="/sessions"
                    className="text-xs font-semibold text-[#7367f0] hover:text-[#5e50ee] transition-colors flex items-center gap-0.5 hover:underline"
                >
                    <span>View all</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </Link>
            </div>

            <div className="space-y-3">
                {sessions && sessions.length > 0 ? (
                    sessions.map((session) => (
                        <div
                            key={session.id}
                            className="p-3.5 rounded-2xl bg-gray-50/70 border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all duration-150 flex flex-col gap-2.5 group"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-purple-100/70 text-[#7367f0] mb-1">
                                        {session.topic || "Study Group"}
                                    </span>
                                    <h3 className="text-xs sm:text-sm font-semibold text-gray-900 truncate group-hover:text-[#7367f0] transition-colors">
                                        {session.title}
                                    </h3>
                                    <p className="text-[11px] text-gray-500 truncate mt-0.5">
                                        Hosted by <span className="font-medium text-gray-700">{session.hostName}</span>
                                    </p>
                                </div>

                                <Link
                                    href={`/sessions`}
                                    className="shrink-0 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-[#7367f0] hover:bg-[#7367f0] hover:text-white hover:border-[#7367f0] transition-all shadow-2xs cursor-pointer active:scale-95"
                                >
                                    Join
                                </Link>
                            </div>

                            <div className="flex items-center gap-3 text-[11px] text-gray-500 pt-1 border-t border-gray-100/80">
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                    <span>{session.date}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                                    <span>{session.time}</span>
                                </div>
                                {session.mode === "online" && (
                                    <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        Online
                                    </span>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-xs text-gray-400 text-center py-4">No upcoming public sessions right now.</p>
                )}
            </div>
        </div>
    );
}
