"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export interface ToastProps {
    title?: string;
    message?: string;
    status?: "success" | "failure" | "error" | "danger" | "info";
    duration?: number;
    onClose?: () => void;
    position?: "top-right" | "top-center" | "top-left" | "bottom-right";
}

export default function Toast({ title, message, status = "success", duration = 5000, onClose, position = "top-right", }: ToastProps) {
    const [visible, setVisible] = useState(true);
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        setVisible(true);
        setIsExiting(false);

        const timer = setTimeout(() => {
            handleDismiss();
        }, duration);

        return () => clearTimeout(timer);
    }, [title, message, status, duration]);

    const handleDismiss = () => {
        setIsExiting(true);
        setTimeout(() => {
            setVisible(false);
            onClose?.();
        }, 200);
    };

    if (!visible) {
        return null;
    }

    const isSuccess = status === "success";
    const isInfo = status === "info";
    const isFailure = status === "failure" || status === "error" || status === "danger";

    const positionClasses = {
        "top-right": "top-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:top-6",
        "top-center": "top-4 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:top-6",
        "top-left": "top-4 inset-x-4 sm:inset-x-auto sm:left-6 sm:top-6",
        "bottom-right": "bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:bottom-6",
    };

    return (
        <aside
            role="alert"
            aria-live="assertive"
            className={`fixed ${positionClasses[position]} z-[99999] w-auto max-w-sm sm:min-w-[340px] pointer-events-auto transition-all duration-200 ease-out ${
                isExiting
                    ? "opacity-0 -translate-y-2 scale-95"
                    : "opacity-100 translate-y-0 scale-100 animate-in fade-in slide-in-from-top-3 duration-300"
            }`}
        >
            <div className="flex items-start gap-3.5 rounded-2xl border border-gray-200/90 bg-white/95 backdrop-blur-xl p-4 shadow-[0_12px_40px_-8px_rgba(47,43,61,0.15),0_2px_8px_rgba(0,0,0,0.04)]">
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-2xs ${
                        isSuccess
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100/80"
                            : isInfo
                            ? "bg-sky-50 text-sky-600 border-sky-100/80"
                            : "bg-rose-50 text-rose-600 border-rose-100/80"
                    }`}
                >
                    {isSuccess && <CheckCircle2 className="w-5 h-5 stroke-[2]" />}
                    {isInfo && <Info className="w-5 h-5 stroke-[2]" />}
                    {isFailure && <AlertCircle className="w-5 h-5 stroke-[2]" />}
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                    <h3 className="text-sm font-semibold text-gray-900 tracking-tight leading-tight">
                        {title || (isSuccess ? "Success" : isInfo ? "Information" : "Notice")}
                    </h3>
                    {message && (
                        <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-gray-600 break-words whitespace-normal">
                            {message}
                        </p>
                    )}
                </div>
                <button
                    onClick={handleDismiss}
                    type="button"
                    aria-label="Dismiss notification"
                    className="shrink-0 -mr-1 -mt-1 rounded-lg p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100/80 transition-colors cursor-pointer focus:outline-none"
                >
                    <X className="w-4 h-4 stroke-[2]" />
                </button>
            </div>
        </aside>
    );
}
