import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Clock } from "lucide-react";
import { LegalFooter } from "@/components/ui/footer";

export interface LegalSection {
    id: string;
    title: string;
    content: ReactNode;
}

interface LegalPageLayoutProps {
    activePage: "privacy" | "terms";
    badgeLabel: string;
    badgeIcon: ReactNode;
    title: string;
    lastUpdatedIso: string;
    lastUpdatedLabel: string;
    intro: string[];
    sections: LegalSection[];
}

export function LegalPageLayout({
    activePage,
    badgeLabel,
    badgeIcon,
    title,
    lastUpdatedIso,
    lastUpdatedLabel,
    intro,
    sections,
}: LegalPageLayoutProps) {
    return (
        <div className="min-h-screen flex flex-col bg-[#F8F7FA] text-gray-800">
            <header className="sticky top-0 z-30 border-b border-gray-200/60 bg-white/80 backdrop-blur-xl">
                <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
                    <Link href="/dashboard" className="flex items-center gap-2.5 group">
                        <div className="w-9 h-9 rounded-xl bg-white border border-gray-100 flex items-center justify-center p-1 shrink-0 shadow-2xs group-hover:shadow-sm transition-shadow">
                            <Image
                                src="/icons/icon-192x192.png"
                                alt="Nataalmo Logo"
                                width={32}
                                height={32}
                                className="object-contain"
                                priority
                            />
                        </div>
                        <div className="flex flex-col leading-tight">
                            <span className="text-sm font-extrabold text-[#1E0B6B] tracking-tight group-hover:text-[#7367f0] transition-colors">
                                Nataalmo
                            </span>
                            <span className="text-[10px] font-semibold text-[#7367f0] uppercase tracking-wider">
                                Peer Learning
                            </span>
                        </div>
                    </Link>

                    <nav aria-label="Legal navigation" className="flex items-center gap-2">
                        <div className="hidden sm:inline-flex items-center p-1 rounded-xl bg-gray-100/80">
                            <Link
                                href="/privacy"
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activePage === "privacy"
                                    ? "bg-white text-[#7367f0] shadow-2xs"
                                    : "text-gray-600 hover:text-gray-900"
                                    }`}
                            >
                                Privacy Policy
                            </Link>
                            <Link
                                href="/terms"
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activePage === "terms"
                                    ? "bg-white text-[#7367f0] shadow-2xs"
                                    : "text-gray-600 hover:text-gray-900"
                                    }`}
                            >
                                Terms of Service
                            </Link>
                        </div>

                        <Link
                            href={activePage === "privacy" ? "/terms" : "/privacy"}
                            className="sm:hidden inline-flex items-center px-3 py-1.5 rounded-xl bg-purple-50 text-[#7367f0] border border-purple-100/80 text-xs font-semibold"
                        >
                            {activePage === "privacy" ? "Terms" : "Privacy"}
                        </Link>

                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200/80 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 shadow-2xs transition-all"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 text-gray-500" />
                            <span>Back to Home</span>
                        </Link>
                    </nav>
                </div>
            </header>

            <main
                id="main-content"
                className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-8 space-y-6"
            >
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#7367f0]/10 via-[#7367f0]/5 to-transparent border border-[#7367f0]/15 p-6 sm:p-8 backdrop-blur-xl">
                    <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#7367f0]/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#7367f0]/15 text-[#7367f0]">
                                {badgeIcon}
                                <span>{badgeLabel}</span>
                            </span>

                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/80 text-gray-600 border border-gray-200/70">
                                <Clock className="w-3.5 h-3.5 text-[#7367f0]" />
                                <span>
                                    Last Updated:{" "}
                                    <time dateTime={lastUpdatedIso} className="font-semibold text-gray-800">
                                        {lastUpdatedLabel}
                                    </time>
                                </span>
                            </span>
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                            {title}
                        </h1>

                        <div className="space-y-2 text-xs sm:text-sm text-gray-600 leading-relaxed max-w-2xl">
                            {intro.map((paragraph, idx) => (
                                <p key={idx}>{paragraph}</p>
                            ))}
                        </div>
                    </div>
                </div>

                <nav
                    aria-label="Table of contents"
                    className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-100/90 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] space-y-3"
                >
                    <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                        Contents
                    </h2>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {sections.map((section) => (
                            <li key={section.id}>
                                <a
                                    href={`#${section.id}`}
                                    className="block rounded-xl border border-gray-100 bg-gray-50/70 px-3 py-2 text-xs sm:text-[13px] font-medium text-gray-700 hover:border-[#7367f0]/30 hover:bg-[#7367f0]/5 hover:text-[#7367f0] transition-all truncate"
                                >
                                    {section.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <article className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100/90 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] divide-y divide-gray-100">
                    {sections.map((section, idx) => (
                        <section
                            key={section.id}
                            id={section.id}
                            aria-labelledby={`${section.id}-heading`}
                            className="scroll-mt-24 py-6 first:pt-0 last:pb-0 space-y-3"
                        >
                            <div className="flex items-center gap-3">
                                <span className="w-7 h-7 rounded-xl bg-purple-50 text-[#7367f0] border border-purple-100/80 flex items-center justify-center text-xs font-bold shrink-0">
                                    {idx + 1}
                                </span>
                                <h2
                                    id={`${section.id}-heading`}
                                    className="text-base sm:text-lg font-bold text-gray-900 tracking-tight"
                                >
                                    {section.title.replace(/^\d+\.\s*/, "")}
                                </h2>
                            </div>

                            <div className="sm:pl-10 space-y-3 text-xs sm:text-sm text-gray-600 leading-relaxed">
                                {section.content}
                            </div>
                        </section>
                    ))}
                </article>
            </main>

            <LegalFooter />
        </div>
    );
}