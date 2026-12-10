"use client";

import { useState, useEffect } from "react";
import Avatar from "./avatar";

interface FilePreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    src?: string | null;
    alt?: string;
    title?: string;
    subtitle?: string;
    fallbackInitials?: {
        firstName?: string | null;
        lastName?: string | null;
    };
}

export default function FilePreviewModal({ isOpen, onClose, src, alt = "Profile Preview", title = "Profile Image", subtitle = "Preview", fallbackInitials, }: FilePreviewModalProps) {
    const [mounted, setMounted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);
    useEffect(() => {
        if (isOpen) {
            setIsLoading(true);
            setHasError(false);
        }
    }, [isOpen, src]);
    if (!isOpen || !mounted) return null;
    const showAvatarFallback = (!src || hasError) && fallbackInitials;

    return (
        <>
            <div
                className="fixed inset-0 z-[99999] flex flex-col bg-black/90 backdrop-blur-md select-none animate-in fade-in duration-200"
                role="dialog"
                aria-modal="true"
                aria-label={title}
            >
                <div className="relative z-20 flex items-center justify-between px-4 sm:px-6 py-3.5 bg-black/40 border-b border-white/10 text-white backdrop-blur-sm">
                    <div className="flex items-center gap-3 min-w-0 pr-4">
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-white/10 shrink-0 border border-white/20 flex items-center justify-center">
                            {src && !hasError ? (
                                <img src={src} alt={alt} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-sm font-bold text-white">
                                    {(fallbackInitials?.firstName?.[0] || "U").toUpperCase()}
                                </span>
                            )}
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-sm sm:text-base font-semibold text-white truncate max-w-[200px] sm:max-w-md">
                                {title}
                            </h3>
                            <p className="text-xs text-white/60 truncate">
                                {subtitle}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        title="Close"
                        className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/30"
                        aria-label="Close preview"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden">
                    {showAvatarFallback ? (
                        <div className="flex flex-col items-center justify-center p-8 bg-white/5 border border-white/10 rounded-3xl max-w-sm text-center backdrop-blur-sm animate-in zoom-in-95 duration-200">
                            <div className="mb-4">
                                <Avatar
                                    firstName={fallbackInitials?.firstName || "U"}
                                    lastName={fallbackInitials?.lastName || undefined}
                                    width="w-36"
                                    height="h-36"
                                    textSize="text-5xl"
                                    online={false}
                                />
                            </div>
                            <h4 className="text-xl font-bold text-white mb-1">{title}</h4>
                            <p className="text-sm text-white/60 mb-5">
                                No custom photo uploaded.
                            </p>
                            <button
                                onClick={onClose}
                                className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm transition-all cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    ) : (
                        <>
                            {isLoading && !hasError && (
                                <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                                    <div className="flex flex-col items-center gap-3 p-4 rounded-2xl bg-black/50 backdrop-blur-sm border border-white/10">
                                        <div className="w-9 h-9 border-3 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                                        <span className="text-xs text-white/80 font-medium">Loading image...</span>
                                    </div>
                                </div>
                            )}

                            {hasError && !fallbackInitials && (
                                <div className="flex flex-col items-center justify-center p-8 bg-white/5 border border-white/10 rounded-2xl text-center max-w-sm">
                                    <svg className="w-12 h-12 text-red-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                        />
                                    </svg>
                                    <p className="text-white font-semibold mb-1">Failed to load preview</p>
                                    <p className="text-xs text-white/60 mb-4">The image could not be loaded from source.</p>
                                    <button
                                        onClick={onClose}
                                        className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
                                    >
                                        Close
                                    </button>
                                </div>
                            )}

                            {src && (
                                <div className="relative flex items-center justify-center max-w-[90vw] max-h-[82vh]">
                                    <img
                                        src={src}
                                        alt={alt}
                                        draggable={false}
                                        onLoad={() => setIsLoading(false)}
                                        onError={() => {
                                            setIsLoading(false);
                                            setHasError(true);
                                        }}
                                        className={`max-w-[90vw] max-h-[82vh] object-contain rounded-2xl shadow-2xl transition-opacity duration-200 select-none ${isLoading ? "opacity-0" : "opacity-100"}`}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
