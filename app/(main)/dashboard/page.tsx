


"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, Video, Brain } from "lucide-react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import CreatePostCard from "./components/CreatePostCard";
import PostCard from "./components/PostCard";
import UpcomingSessionsWidget from "./components/UpcomingSessionsWidget";
import { Post, DashboardSession, DashboardQuiz, SuggestedPeer } from "./components/types";

export default function Dashboard() {
    const { user: currentUser } = useCurrentUser();
    const [posts, setPosts] = useState<Post[]>([]);
    const [isLoadingPosts, setIsLoadingPosts] = useState(true);
    const [sessions, setSessions] = useState<DashboardSession[]>([]);
    const [quizzes] = useState<DashboardQuiz[]>([]);
    const [peers, setPeers] = useState<SuggestedPeer[]>([]);


    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    useEffect(() => {
        async function fetchBackendData() {
            setIsLoadingPosts(true);
            try {
                const res = await fetch(`/api/posts`);
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data.posts)) {
                        setPosts(data.posts);
                        setNextCursor(data.nextCursor ?? null);
                    }
                }
            } catch (error) {
                console.error("Error fetching posts:", error);
            } finally {
                setIsLoadingPosts(false);
            }

            try {
                const res = await fetch("/api/sessions");
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data) && data.length > 0) {
                        const formatted = data.slice(0, 3).map((item: any) => ({
                            id: item.id || `session-${Math.random()}`,
                            title: item.title || "Peer Session",
                            topic: item.topic || "Study Group",
                            hostName: item.host?.name || item.host?.firstName || "Peer",
                            date: item.date || "Upcoming",
                            time: item.time || "14:00",
                            mode: item.mode || "online",
                        }));
                        setSessions(formatted);
                    }
                }
            } catch(error) {
                console.error("Error fetching posts:", error);
            }
        }

        fetchBackendData();
    }, []);

    const handleLoadMore = async () => {
        if (!nextCursor || isLoadingMore) return;
        setIsLoadingMore(true);
        try {
            const res = await fetch(`/api/posts?cursor=${nextCursor}`);
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data.posts)) {
                    setPosts((prev) => {
                        const existingIds = new Set(prev.map((p) => p.id));
                        const uniqueNew = data.posts.filter((p: Post) => !existingIds.has(p.id));
                        return [...prev, ...uniqueNew];
                    });
                }
                setNextCursor(data.nextCursor ?? null);
            }
        } finally {
            setIsLoadingMore(false);
        }
    };
    
    const handlePostCreated = (newPost: Post) => {
        setPosts((prev) => [newPost, ...prev]);
    };

    const handleLikeToggle = async (postId: string) => {
        setPosts((prev) =>
            prev.map((post) => {
                if (post.id === postId) {
                    const nextLiked = !post.isLiked;
                    return {
                        ...post,
                        isLiked: nextLiked,
                        likesCount: nextLiked ? post.likesCount + 1 : Math.max(0, post.likesCount - 1),
                    };
                }
                return post;
            })
        );

        await fetch(`/api/posts/${postId}/like`, { method: "POST" });
    };

    const handleAddComment = async (postId: string, commentText: string) => {
        const res = await fetch(`/api/posts/${postId}/comments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: commentText }),
        });

        if (res.ok) {
            const savedComment = await res.json();
            setPosts((prev) =>
                prev.map((post) =>
                    post.id === postId
                        ? { ...post, comments: [savedComment, ...post.comments] }
                        : post
                )
            );
        }
    };

    const handleUpdatePost = async (postId: string, newContent: string, newImage?: File | null) => {
        const formData = new FormData();
        formData.append("content", newContent);

        if (newImage instanceof File) {
            formData.append("image", newImage);
        } else if (newImage === null) {
            formData.append("removeImage", "true");
        }

        const res = await fetch(`/api/posts/${postId}`, {
            method: "PATCH",
            body: formData,
        });

        if (res.ok) {
            const updated = await res.json();
            setPosts((prev) =>
                prev.map((post) =>
                    post.id === postId ? { ...post, content: updated.content, image: updated.image } : post
                )
            );
        }
    };

    const handleDeletePost = async (postId: string) => {
        const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
        if (res.ok) {
            setPosts((prev) => prev.filter((post) => post.id !== postId));
        }
    };

    const handleUpdateComment = async (postId: string, commentId: string, newContent: string) => {
        const res = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: newContent }),
        });

        if (res.ok) {
            const updated = await res.json();
            setPosts((prev) =>
                prev.map((post) =>
                    post.id === postId
                        ? {
                              ...post,
                              comments: post.comments.map((c) =>
                                  c.id === commentId ? { ...c, content: updated.content } : c
                              ),
                          }
                        : post
                )
            );
        }
    };

    const handleDeleteComment = async (postId: string, commentId: string) => {
        const res = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
            method: "DELETE",
        });

        if (res.ok) {
            setPosts((prev) =>
                prev.map((post) =>
                    post.id === postId
                        ? { ...post, comments: post.comments.filter((c) => c.id !== commentId) }
                        : post
                )
            );
        }
    };

    const userFirstName = currentUser?.firstName || currentUser?.name?.split(" ")[0] || "Friend";

    return (
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#7367f0]/10 via-[#7367f0]/5 to-transparent border border-[#7367f0]/15 p-6 sm:p-8 mb-8 backdrop-blur-xl">
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#7367f0]/20 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#7367f0]/15 text-[#7367f0] mb-2.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Community Hub</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                            Welcome back, {userFirstName}! 👋
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-600 mt-1 max-w-xl">
                            Connect with peers, join upcoming study sessions, or share what you are learning today.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href="/sessions"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7367f0] hover:bg-[#5e50ee] text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#7367f0]/25 transition-all cursor-pointer active:scale-95"
                        >
                            <Video className="w-4 h-4" />
                            <span>Create Session</span>
                        </Link>
                        <Link
                            href="/quizzes"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 text-gray-700 border border-gray-200/90 text-xs sm:text-sm font-semibold shadow-2xs transition-all cursor-pointer active:scale-95"
                        >
                            <Brain className="w-4 h-4 text-amber-500" />
                            <span>Browse Quizzes</span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                <main className="lg:col-span-7 space-y-6">
                    <CreatePostCard
                        currentUser={currentUser}
                        onPostCreated={handlePostCreated}
                    />

                    <div className="flex items-center gap-2 border-b border-gray-200/70 pb-3">
                    </div>

                    <div className="space-y-5">
                        {isLoadingPosts ? (
                            <p className="text-center text-sm text-gray-400 py-8">Loading posts...</p>
                        ) : posts.length === 0 ? (
                            <p className="text-center text-sm text-gray-400 py-8">
                                No posts yet. Be the first to share something!
                            </p>
                        ) : (
                            posts.map((post) => (
                                <PostCard
                                    key={post.id}
                                    post={post}
                                    currentUser={currentUser}
                                    onLikeToggle={handleLikeToggle}
                                    onAddComment={handleAddComment}
                                    onUpdatePost={handleUpdatePost}
                                    onDeletePost={handleDeletePost}
                                    onUpdateComment={handleUpdateComment}
                                    onDeleteComment={handleDeleteComment}
                                />
                            ))
                        )}
                    </div>
                    {nextCursor && (
                        <div className="flex justify-center pt-2">
                            <button
                                type="button"
                                onClick={handleLoadMore}
                                disabled={isLoadingMore}
                                className="px-5 py-2.5 rounded-xl bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-xs sm:text-sm font-semibold shadow-2xs disabled:opacity-50 cursor-pointer transition-all"
                            >
                                {isLoadingMore ? "Loading..." : "Show more posts"}
                            </button>
                        </div>
                    )}
                </main>

                <aside className="lg:col-span-5 space-y-6">
                    <UpcomingSessionsWidget sessions={sessions} />
                </aside>
            </div>
        </div>
    );
}