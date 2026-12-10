'use client'

import Alert from "@/components/ui/alert";
import Skeleton from "@/components/ui/Skeleton";
import Link from "next/link";
import useSWR from "swr";
import { Plus, BookOpen, ArrowRight } from "lucide-react";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function Home() {
    const { error, isLoading, data } = useSWR('/api/quizzes', fetcher);

    if (isLoading)
        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-4">
                <Skeleton />
            </div>
        );
    else if (error || !Array.isArray(data)) {
        const errText = (typeof data === "string" ? data : data?.error) || error?.message || "Failed to load quizzes";
        return (
            <div className="p-4 sm:p-6 max-w-[1400px] mx-auto">
                <Alert children={errText} variant="danger" />
            </div>
        );
    }

    const randQuiz = data?.flatMap((qz: any) =>
        (qz.quizzes || []).map((quiz: any) => ({
            ...quiz,
            creator: qz.firstName || "Creator"
        }))
    );

    if (data.length === 0 || randQuiz.length === 0) {
        return (
            <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-5 p-8 bg-background mx-auto max-w-[1400px]">
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8 max-w-lg w-full text-center space-y-4">
                    <img
                        src="/no-friend-quiz.jpeg"
                        className="h-auto max-h-[35vh] w-full object-contain mx-auto rounded-xl opacity-90 transition-transform duration-300 hover:scale-[1.01]"
                        alt="No quizzes yet"
                    />
                    <div className="space-y-1.5">
                        <h2 className="text-lg font-bold text-title">No Quizzes Shared Yet</h2>
                        <p className="text-xs sm:text-sm text-secondary">
                            Be the first in your network to create and share a practice quiz!
                        </p>
                    </div>
                    <Link
                        href="/quizzes"
                        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-sm shadow-primary/20 transition-all"
                    >
                        <span>Create First Quiz →</span>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 w-full min-w-0 bg-background mx-auto max-w-[1400px]">

            <div className="mb-6 mt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Community Learning</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-title">
                        Practice Quizzes
                    </h1>
                    <p className="text-xs sm:text-sm text-secondary mt-1">
                        Explore quizzes shared by peers and test your knowledge
                    </p>
                </div>

                <Link
                    href="/quizzes"
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-sm shadow-primary/20 transition-all"
                >
                    <Plus className="w-4 h-4" />
                    <span>Create Quiz</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-stretch">
                {randQuiz.map((quiz: any) => (
                    <div
                        key={quiz.id}
                        className="bg-white border border-gray-100 rounded-2xl p-5 shadow-2xs hover:shadow-md hover:border-primary/30 transition-all duration-200 flex flex-col justify-between group min-w-0 min-h-[230px]"
                    >
                        <div className="space-y-3">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-indigo-400 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                                    {quiz.creator?.[0]?.toUpperCase() ?? "?"}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-title text-sm truncate">
                                        {quiz.creator}
                                    </p>
                                    <span className="text-[11px] text-secondary">Contributor</span>
                                </div>
                            </div>

                            <div>
                                <h2 className="text-base font-bold text-title group-hover:text-primary transition-colors break-words leading-snug line-clamp-2">
                                    {quiz.QuizTitle}
                                </h2>

                                {quiz.ai_feedback && (
                                    <div className="mt-2 text-xs text-secondary line-clamp-3 bg-gray-50/80 p-2.5 rounded-xl border border-gray-100/90 leading-relaxed">
                                        <span className="text-primary font-bold mr-1">✦</span>
                                        {quiz.ai_feedback}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="pt-4 mt-auto">
                            <Link
                                href={`/quizzes/home/${quiz.id}`}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-2xs group-hover:shadow-primary/20 transition-all"
                            >
                                <span>Take Quiz</span>
                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}


