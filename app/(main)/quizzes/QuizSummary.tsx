import { Sparkles } from "lucide-react";

interface QuizSummry {
    summarize?: string;
}

export default function QuizSummary({ summarize }: QuizSummry) {
    if (!summarize)
        return null;
    return (
        <div className="mt-5 rounded-2xl bg-white border border-gray-100 shadow-sm w-full min-w-0 overflow-hidden transition-all">
            <div className="px-4 py-3 bg-gradient-to-r from-primary/5 to-indigo-50/50 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-bold text-title">AI Overview</h3>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    AI Insights
                </span>
            </div>
            <div className="p-4 sm:p-5">
                <p className="text-xs sm:text-sm text-title leading-relaxed break-words whitespace-pre-wrap">
                    {summarize}
                </p>
            </div>
        </div>
    );
}

