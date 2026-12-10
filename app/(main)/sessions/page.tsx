"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Toast from "@/components/ui/Toast";
import { validateSessionInput, parseMeetingLink, parseCapacity } from "@/validations/session.schema";

function VideoIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14v-4zM5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
    );
}

function LocationIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
        </svg>
    );
}

function CalendarIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
        </svg>
    );
}

function ClockIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2" />
        </svg>
    );
}

function InboxIcon() {
    return (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-4a2 2 0 00-2 2 2 2 0 01-4 0 2 2 0 00-2-2H4" />
        </svg>
    );
}

function DocumentIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
    );
}

function LockIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
    );
}

function TrashIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
    );
}

function EditIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
    );
}

function UsersIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
    );
}

function UserMinusIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6" />
        </svg>
    );
}

function StarIcon({ filled = false, className = "w-4 h-4" }: { filled?: boolean; className?: string }) {
    return (
        <svg className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
    );
}

function ChevronLeftIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
    );
}

function ChevronRightIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
    );
}

function formatDuration(startTime?: string | null, endTime?: string | null): string | null {
    if (!startTime || !endTime) return null;
    const [startH, startM] = startTime.split(":").map(Number);
    const [endH, endM] = endTime.split(":").map(Number);
    if (isNaN(startH) || isNaN(startM) || isNaN(endH) || isNaN(endM)) return null;

    let startTotal = startH * 60 + startM;
    let endTotal = endH * 60 + endM;

    if (endTotal < startTotal) {
        endTotal += 24 * 60;
    }

    const diff = endTotal - startTotal;
    if (diff <= 0) return null;

    const hours = Math.floor(diff / 60);
    const minutes = diff % 60;

    if (hours > 0 && minutes > 0) {
        return `${hours}h ${minutes}m`;
    }
    if (hours > 0) {
        return hours === 1 ? "1 hour" : `${hours} hours`;
    }
    return `${minutes} min`;
}

function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function SessionPage() {
    const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string }>({
        id: "",
        name: "",
        email: "",
    });

    const [allSessions, setAllSessions] = useState<any[]>([]);
    const [mySessions, setMySessions] = useState<any[]>([]);
    const [isFetching, setIsFetching] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [joiningId, setJoiningId] = useState<number | null>(null);
    const [leavingId, setLeavingId] = useState<number | null>(null);

    const [editingId, setEditingId] = useState<number | null>(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [filterMode, setFilterMode] = useState<"all" | "online" | "presentiel">("all");
    const [filterStatus, setFilterStatus] = useState<"all" | "UPCOMING" | "COMPLETED">("all");

    const [toast, setToast] = useState<{ status: "success" | "failure"; title: string; message: string; id: number } | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [sessionToDelete, setSessionToDelete] = useState<number | null>(null);

    const [participantsModalOpen, setParticipantsModalOpen] = useState(false);
    const [activeSessionForParticipants, setActiveSessionForParticipants] = useState<any | null>(null);
    const [kickingId, setKickingId] = useState<number | null>(null);

    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [activeSessionForReview, setActiveSessionForReview] = useState<any | null>(null);
    const [ratingValue, setRatingValue] = useState<number>(5);
    const [ratingHover, setRatingHover] = useState<number>(0);
    const [reviewComment, setReviewComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);
    const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);

    const [title, setTitle] = useState("");
    const [topic, setTopic] = useState("");
    const [description, setDescription] = useState("");
    const [mode, setMode] = useState<"online" | "presentiel">("online");
    const [location, setLocation] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [capacity, setCapacity] = useState("");
    const [isPrivate, setIsPrivate] = useState(false);
    const [invitees, setInvitees] = useState("");
    const [attachedFile, setAttachedFile] = useState<File | null>(null);

    const [allUsers, setAllUsers] = useState<{ id: string; name: string | null; email: string }[]>([]);
    const [inviteeInput, setInviteeInput] = useState("");
    const [showSuggestions, setShowSuggestions] = useState(false);

    const inviteeList = invitees
        ? invitees.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

    const isEmailInDb = (email: string) => {
        return allUsers.some((u) => u.email && u.email.toLowerCase() === email.trim().toLowerCase());
    };

    const getInviteeStatus = (email: string): "valid" | "not_in_db" | "invalid_format" | "self_invite" => {
        if (currentUser.email && email.toLowerCase() === currentUser.email.toLowerCase()) return "self_invite";
        if (!isValidEmail(email)) return "invalid_format";
        if (!isEmailInDb(email)) return "not_in_db";
        return "valid";
    };

    const addInvitee = (emailToAdd: string) => {
        const clean = emailToAdd.trim();
        if (!clean) return;

        if (currentUser.email && clean.toLowerCase() === currentUser.email.toLowerCase()) {
            showToast("failure", "Cannot Invite Yourself", "You are the session host and cannot invite yourself.");
            setInviteeInput("");
            return;
        }

        const maxCap = capacity ? parseInt(capacity) : null;
        if (maxCap && inviteeList.length >= maxCap) {
            showToast(
                "failure",
                "Capacity Limit Reached",
                `Cannot invite more than ${maxCap} members. Session capacity is set to ${maxCap}.`
            );
            setInviteeInput("");
            return;
        }

        const currentList = invitees
            ? invitees.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
        if (!currentList.includes(clean)) {
            const updated = [...currentList, clean].join(", ");
            setInvitees(updated);
            if (!isEmailInDb(clean)) {
                showToast("failure", "Unregistered Member", `"${clean}" is not a registered user.`);
            }
        }
        setInviteeInput("");
        setShowSuggestions(false);
    };

    const removeInvitee = (emailToRemove: string) => {
        const currentList = invitees
            ? invitees.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
        const updated = currentList.filter((e) => e !== emailToRemove).join(", ");
        setInvitees(updated);
    };

    const filteredSuggestions = allUsers.filter((u) => {
        if (!inviteeInput.trim() || !u.email) return false;
        const q = inviteeInput.toLowerCase();
        const isSelf = (currentUser.id && u.id === currentUser.id) || (currentUser.email && u.email && u.email.toLowerCase() === currentUser.email.toLowerCase());
        const matchesName = u.name?.toLowerCase().includes(q);
        const matchesEmail = u.email ? u.email.toLowerCase().includes(q) : false;
        const notAlreadyAdded = !inviteeList.includes(u.email);
        return !isSelf && (matchesName || matchesEmail) && notAlreadyAdded;
    });

    const fileInputRef = useRef<HTMLInputElement>(null);
    const mySessionsRef = useRef<HTMLDivElement>(null);
    const allSessionsRef = useRef<HTMLDivElement>(null);

    const scrollCarousel = (ref: React.RefObject<HTMLDivElement | null>, direction: "left" | "right") => {
        if (!ref.current) return;
        const container = ref.current;
        const cardWidth = container.clientWidth * 0.85;
        container.scrollBy({
            left: direction === "left" ? -cardWidth : cardWidth,
            behavior: "smooth",
        });
    };

    const handleMouseDown = (
        e: React.MouseEvent<HTMLDivElement>,
        ref: React.RefObject<HTMLDivElement | null>
    ) => {
        const el = ref.current;
        if (!el) return;

        let startX = e.pageX - el.offsetLeft;
        let scrollLeft = el.scrollLeft;

        const onMouseMove = (ev: MouseEvent) => {
            const x = ev.pageX - el.offsetLeft;
            const walk = (x - startX) * 1.2;
            if (Math.abs(walk) > 4) {
                el.style.cursor = "grabbing";
                el.style.userSelect = "none";
                el.scrollLeft = scrollLeft - walk;
            }
        };

        const onMouseUp = () => {
            if (el) {
                el.style.cursor = "";
                el.style.userSelect = "";
            }
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mouseup", onMouseUp);
        };

        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("mouseup", onMouseUp);
    };

    const showToast = (status: "success" | "failure", title: string, message: string) => {
        setToast({ status, title, message, id: Date.now() });
    };

    const loadData = async () => {
        setIsFetching(true);
        try {
            let activeUser = currentUser;
            try {
                const authRes = await fetch("/api/auth/me");
                if (authRes.ok) {
                    const authData = await authRes.json();
                    if (authData.user) {
                        activeUser = authData.user;
                        setCurrentUser(authData.user);
                    }
                }
            } catch {}

            try {
                const usersRes = await fetch("/api/users");
                if (usersRes.ok) {
                    const usersData = await usersRes.json();
                    if (Array.isArray(usersData) && usersData.length > 0) {
                        setAllUsers(usersData);
                    }
                }
            } catch {}

            const res = await fetch("/api/sessions");
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data)) {
                    setAllSessions(data);
                    const userSessions = data.filter(
                        (s: any) => s.hostId === activeUser.id || s.participants?.some((p: any) => p.userId === activeUser.id)
                    );
                    setMySessions(userSessions);
                } else {
                    setAllSessions([]);
                    setMySessions([]);
                }
            } else {
                setAllSessions([]);
                setMySessions([]);
            }
        } catch {
            setAllSessions([]);
            setMySessions([]);
        } finally {
            setIsFetching(false);
        }
    };

    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        loadData();
    }, []);

    useEffect(() => {
        if (participantsModalOpen || reviewModalOpen || confirmOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [participantsModalOpen, reviewModalOpen, confirmOpen]);

    const handleGenerateLink = () => {
        const randomId = Math.random().toString(36).substring(2, 9);
        const generated = `https://meet.jit.si/transcendence-${randomId}`;
        setLocation(generated);
        showToast("success", "Meeting Link Generated", "A secure Jitsi video room is ready!");
    };

    const handleReset = () => {
        setTitle("");
        setTopic("");
        setDescription("");
        setMode("online");
        setLocation("");
        setDate("");
        setTime("");
        setEndTime("");
        setCapacity("");
        setIsPrivate(false);
        setInvitees("");
        setInviteeInput("");
        setShowSuggestions(false);
        setAttachedFile(null);
        setEditingId(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleStartEdit = (session: any) => {
        setEditingId(session.id);
        setTitle(session.title || "");
        setTopic(session.topic || "");
        setDescription(session.description || "");
        setMode(session.mode || "online");
        setLocation(session.location || "");
        setDate(session.date || "");
        setTime(session.time || "");
        setEndTime(session.endTime || "");
        setCapacity(session.capacity ? String(session.capacity) : "");
        setIsPrivate(Boolean(session.isPrivate));
        setInvitees(session.invitees || "");

        document.getElementById("sessionForm")?.scrollIntoView({ behavior: "smooth" });
        showToast("success", "Edit Mode", `Editing "${session.title}"`);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleanTitle = title.trim();
        const cleanTopic = topic.trim();
        const cleanDescription = description.trim();
        const cleanLocation = parseMeetingLink(location, mode);
        const cleanCapacityNum = parseCapacity(capacity);
        const cleanCapacityStr = cleanCapacityNum ? String(cleanCapacityNum) : "";

        const validation = validateSessionInput({
            title: cleanTitle,
            topic: cleanTopic,
            description: cleanDescription,
            mode,
            location: cleanLocation,
            date,
            time,
            endTime: endTime || null,
            capacity: cleanCapacityNum,
            isPrivate,
            invitees,
        }, { requireFutureStart: !editingId });

        if (!validation.isValid) {
            showToast("failure", "Validation Error", validation.error || "Please check session inputs.");
            return;
        }

        if (isPrivate && invitees) {
            if (inviteeList.some((e) => e.toLowerCase() === currentUser.email.toLowerCase())) {
                showToast(
                    "failure",
                    "Cannot Invite Yourself",
                    "The session host cannot be in the invitees list."
                );
                return;
            }

            const maxCap = cleanCapacityNum;
            if (maxCap && inviteeList.length > maxCap) {
                showToast(
                    "failure",
                    "Capacity Exceeded",
                    `You have invited ${inviteeList.length} members, but session capacity is limited to ${maxCap}.`
                );
                return;
            }

            const invalidEmails = inviteeList.filter((e) => getInviteeStatus(e) !== "valid");
            if (invalidEmails.length > 0) {
                const notInDb = invalidEmails.filter((e) => getInviteeStatus(e) === "not_in_db");
                if (notInDb.length > 0) {
                    showToast(
                        "failure",
                        "Unregistered Member",
                        `Cannot proceed: "${notInDb.join(", ")}" is not a registered user. Only platform members can be invited.`
                    );
                } else {
                    showToast(
                        "failure",
                        "Invalid Email Format",
                        `Please fix invalid email addresses: ${invalidEmails.join(", ")}`
                    );
                }
                return;
            }
        }

        setSubmitting(true);

        if (editingId) {
            try {
                const res = await fetch("/api/sessions", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        id: editingId,
                        title: cleanTitle,
                        topic: cleanTopic,
                        description: cleanDescription,
                        mode,
                        location: cleanLocation,
                        date,
                        time,
                        endTime: endTime || null,
                        capacity: cleanCapacityNum,
                        isPrivate,
                        invitees,
                    }),
                });

                if (res.ok) {
                    const updated = await res.json();
                    setAllSessions((prev) => prev.map((s) => (s.id === editingId ? { ...s, ...updated } : s)));
                    setMySessions((prev) => prev.map((s) => (s.id === editingId ? { ...s, ...updated } : s)));
                    handleReset();
                    showToast("success", "Session Updated", "The session details have been updated!");
                } else {
                    const err = await res.json();
                    showToast("failure", "Update Failed", err.error || "Failed to update session");
                }
            } catch {
                showToast("failure", "Error", "Failed to connect to backend server");
            } finally {
                setSubmitting(false);
            }
            return;
        }

        const formData = new FormData();
        formData.append("title", cleanTitle);
        formData.append("topic", cleanTopic);
        formData.append("description", cleanDescription);
        formData.append("mode", mode);
        formData.append("location", cleanLocation);
        formData.append("date", date);
        formData.append("time", time);
        if (endTime) formData.append("endTime", endTime);
        if (cleanCapacityStr) formData.append("capacity", cleanCapacityStr);
        formData.append("isPrivate", String(isPrivate));
        if (isPrivate && invitees) formData.append("invitees", invitees);
        if (attachedFile) formData.append("file", attachedFile);
        formData.append("hostId", String(currentUser.id));

        try {
            const res = await fetch("/api/sessions", {
                method: "POST",
                body: formData,
            });

            if (res.ok) {
                const created = await res.json();
                setAllSessions((prev) => [created, ...prev]);
                setMySessions((prev) => [created, ...prev]);
                handleReset();
                showToast("success", "Session Created", "Your session has been published successfully!");
            } else {
                const err = await res.json();
                showToast("failure", "Creation Failed", err.error || "Failed to create session");
            }
        } catch {
            showToast("failure", "Connection Error", "Could not connect to backend server");
        } finally {
            setSubmitting(false);
        }
    };

    const handleJoinSession = async (session: any) => {
        setJoiningId(session.id);
        try {
            const res = await fetch("/api/sessions/join", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId: session.id, userId: currentUser.id }),
            });

            if (res.ok) {
                const newParticipant = {
                    sessionId: session.id,
                    userId: currentUser.id,
                    joinedAt: new Date().toISOString(),
                    user: { id: currentUser.id, name: `${currentUser.name} (You)`, email: currentUser.email },
                };
                showToast(
                    "success",
                    session.isPrivate ? "Invitation Accepted" : "Joined Session",
                    session.isPrivate
                        ? `You confirmed your attendance for "${session.title}"!`
                        : `You are now registered for "${session.title}"!`
                );
                setMySessions((prev) => {
                    if (prev.some((s) => s.id === session.id)) return prev;
                    return [{ ...session, participants: [...(session.participants || []), newParticipant] }, ...prev];
                });
                setAllSessions((prev) =>
                    prev.map((s) =>
                        s.id === session.id
                            ? { ...s, participants: [...(s.participants || []), newParticipant] }
                            : s
                    )
                );
                setActiveSessionForParticipants((prev: any) => {
                    if (!prev || prev.id !== session.id) return prev;
                    return {
                        ...prev,
                        participants: [...(prev.participants || []), newParticipant],
                    };
                });
            } else {
                const err = await res.json();
                showToast("failure", "Registration Failed", err.error || "Could not join session");
            }
        } catch {
            showToast("failure", "Connection Error", "Could not connect to server");
        } finally {
            setJoiningId(null);
        }
    };

    const handleLeaveSession = async (sessionId: number, sessionTitle?: string) => {
        setLeavingId(sessionId);
        try {
            const res = await fetch(`/api/sessions/join?sessionId=${sessionId}&userId=${currentUser.id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                showToast("success", "Unregistered", `You left "${sessionTitle || "the session"}".`);
                setMySessions((prev) => prev.filter((s) => s.id !== sessionId));
                setAllSessions((prev) =>
                    prev.map((s) =>
                        s.id === sessionId
                            ? { ...s, participants: (s.participants || []).filter((p: any) => p.userId !== currentUser.id && p.user?.id !== currentUser.id) }
                            : s
                    )
                );
                setActiveSessionForParticipants((prev: any) => {
                    if (!prev || prev.id !== sessionId) return prev;
                    return {
                        ...prev,
                        participants: (prev.participants || []).filter((p: any) => p.userId !== currentUser.id && p.user?.id !== currentUser.id),
                    };
                });
            } else {
                const err = await res.json();
                showToast("failure", "Action Failed", err.error || "Could not leave session");
            }
        } catch {
            showToast("failure", "Error", "Failed to connect to server");
        } finally {
            setLeavingId(null);
        }
    };

    const handleKickParticipant = async (sessionId: number, userId: number, userName: string) => {
        setKickingId(userId);
        try {
            const res = await fetch(`/api/sessions/join?sessionId=${sessionId}&userId=${userId}`, {
                method: "DELETE",
            });

            if (res.ok) {
                showToast("success", "Participant Removed", `${userName} has been removed from the session.`);
                setActiveSessionForParticipants((prev: any) => {
                    if (!prev || prev.id !== sessionId) return prev;
                    return {
                        ...prev,
                        participants: (prev.participants || []).filter((p: any) => p.userId !== userId && p.user?.id !== userId),
                    };
                });
                setAllSessions((prev) =>
                    prev.map((s) =>
                        s.id === sessionId
                            ? {
                                  ...s,
                                  participants: (s.participants || []).filter((p: any) => p.userId !== userId && p.user?.id !== userId),
                              }
                            : s
                    )
                );
                setMySessions((prev) =>
                    prev.map((s) =>
                        s.id === sessionId
                            ? {
                                  ...s,
                                  participants: (s.participants || []).filter((p: any) => p.userId !== userId && p.user?.id !== userId),
                              }
                            : s
                    )
                );
            } else {
                const err = await res.json();
                showToast("failure", "Action Failed", err.error || "Could not remove participant");
            }
        } catch {
            showToast("failure", "Error", "Failed to connect to server");
        } finally {
            setKickingId(null);
        }
    };

    const handleDeleteRequest = (sessionId: number) => {
        setSessionToDelete(sessionId);
        setConfirmOpen(true);
    };

    const handleConfirmDelete = async (confirmed: boolean) => {
        if (!confirmed || !sessionToDelete) {
            setSessionToDelete(null);
            return;
        }

        try {
            const res = await fetch(`/api/sessions?id=${sessionToDelete}`, {
                method: "DELETE",
            });

            if (res.ok) {
                setAllSessions((prev) => prev.filter((s) => s.id !== sessionToDelete));
                setMySessions((prev) => prev.filter((s) => s.id !== sessionToDelete));
                showToast("success", "Deleted", "Session deleted successfully");
                if (editingId === sessionToDelete) {
                    handleReset();
                }
            } else {
                const err = await res.json();
                showToast("failure", "Delete Failed", err.error || "Could not delete session");
            }
        } catch {
            showToast("failure", "Error", "Failed to connect to server");
        } finally {
            setSessionToDelete(null);
        }
    };

    const handleToggleStatus = async (session: any) => {
        if (String(session.hostId) !== String(currentUser?.id)) {
            showToast("failure", "Unauthorized", "Only the host can finish this session.");
            return;
        }
        const newStatus = session.status === "COMPLETED" ? "UPCOMING" : "COMPLETED";
        setUpdatingStatusId(session.id);
        try {
            const res = await fetch("/api/sessions", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: session.id, status: newStatus, hostId: currentUser.id }),
            });

            if (res.ok) {
                showToast(
                    "success",
                    newStatus === "COMPLETED" ? "Session Finished" : "Session Reopened",
                    newStatus === "COMPLETED" 
                        ? `"${session.title}" is finished! Attendees can now leave feedback.` 
                        : `"${session.title}" reopened.`
                );
                setAllSessions((prev) => prev.map((s) => s.id === session.id ? { ...s, status: newStatus } : s));
                setMySessions((prev) => prev.map((s) => s.id === session.id ? { ...s, status: newStatus } : s));
            } else {
                const err = await res.json();
                showToast("failure", "Error", err.error || "Failed to update status");
            }
        } catch {
            showToast("failure", "Error", "Failed to connect to server");
        } finally {
            setUpdatingStatusId(null);
        }
    };

    const handleOpenReview = (session: any) => {
        setActiveSessionForReview(session);
        const existingReview = session.reviews?.find((r: any) => r.userId === currentUser.id);
        if (existingReview) {
            setRatingValue(existingReview.rating || 5);
            setReviewComment(existingReview.comment || "");
        } else {
            setRatingValue(5);
            setReviewComment("");
        }
        setReviewModalOpen(true);
    };

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeSessionForReview) return;
        setSubmittingReview(true);
        try {
            const res = await fetch("/api/sessions/review", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionId: activeSessionForReview.id,
                    userId: currentUser.id,
                    rating: ratingValue,
                    comment: reviewComment,
                }),
            });

            if (res.ok) {
                const savedReview = await res.json();
                showToast("success", "Rating Submitted", "Your review has been saved!");
                
                const updateReviews = (s: any) => {
                    if (s.id !== activeSessionForReview.id) return s;
                    const existing = s.reviews || [];
                    const filtered = existing.filter((r: any) => r.userId !== currentUser.id);
                    return {
                        ...s,
                        reviews: [savedReview, ...filtered],
                    };
                };

                setAllSessions((prev) => prev.map(updateReviews));
                setMySessions((prev) => prev.map(updateReviews));
                setActiveSessionForReview((prev: any) => {
                    if (!prev) return prev;
                    const existing = prev.reviews || [];
                    const filtered = existing.filter((r: any) => r.userId !== currentUser.id);
                    return {
                        ...prev,
                        reviews: [savedReview, ...filtered],
                    };
                });
                setReviewComment("");
            } else {
                const err = await res.json();
                showToast("failure", "Error", err.error || "Failed to submit rating");
            }
        } catch {
            showToast("failure", "Error", "Failed to connect to server");
        } finally {
            setSubmittingReview(false);
        }
    };

    const getSessionRating = (session: any) => {
        const reviews = session.reviews || [];
        const count = reviews.length;
        const avg = count > 0 
            ? (reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / count).toFixed(1)
            : null;
        return { avg, count, reviews };
    };

    const filteredSessions = allSessions.filter((session) => {
        const matchesSearch =
            session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (session.topic && session.topic.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesMode = filterMode === "all" || session.mode === filterMode;
        const matchesStatus = filterStatus === "all" || (session.status || "UPCOMING") === filterStatus;
        return matchesSearch && matchesMode && matchesStatus;
    });

    return (
        <div className="max-w-6xl mx-auto space-y-8 p-4 md:p-6 lg:p-8 text-foreground w-full">
            {toast && (
                <Toast 
                    key={toast.id}
                    status={toast.status}
                    title={toast.title}
                    message={toast.message}
                />
            )}

            <div className="pb-4 border-b border-gray-200">
                <h1 className="text-2xl md:text-3xl font-extrabold text-title tracking-tight">Peer Learning Sessions</h1>
                <p className="text-text text-sm mt-0.5">Collaborative study groups, workshops, and code peer-reviews.</p>
            </div>

            <ConfirmDialog 
                isOpen={confirmOpen}
                setIsOpen={setConfirmOpen}
                setResult={handleConfirmDelete}
                title="Delete this session?"
                message="Are you sure you want to delete this session? This action cannot be undone."
                confirmText="Yes, Delete"
                cancelText="Cancel"
                buttonColor="danger"
            />

            {participantsModalOpen && activeSessionForParticipants && isMounted && createPortal(
                <div 
                    className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 w-screen h-screen"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setParticipantsModalOpen(false);
                            setActiveSessionForParticipants(null);
                        }
                    }}
                >
                    <div 
                        className="bg-surface rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between pb-3 border-b border-gray-100 mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-title flex items-center gap-2">
                                    <UsersIcon />
                                    Participants List
                                </h3>
                                <p className="text-xs text-text mt-0.5 truncate max-w-sm">
                                    {activeSessionForParticipants.title}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setParticipantsModalOpen(false);
                                    setActiveSessionForParticipants(null);
                                }}
                                className="p-1 rounded-lg text-text hover:text-title hover:bg-gray-100 transition-colors cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mb-4 p-3 bg-gray-50 rounded-xl flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-title">Host:</span>
                                <span className="text-text">
                                    {activeSessionForParticipants.host?.name ||
                                     (activeSessionForParticipants.host?.firstName
                                         ? `${activeSessionForParticipants.host.firstName} ${activeSessionForParticipants.host.lastName || ""}`.trim()
                                         : null) ||
                                     activeSessionForParticipants.host?.userName ||
                                     (activeSessionForParticipants.host?.email ? activeSessionForParticipants.host.email.split("@")[0] : null) ||
                                     "Organizer"}
                                </span>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold uppercase">
                                Organizer
                            </span>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                            {(!activeSessionForParticipants.participants || activeSessionForParticipants.participants.length === 0) ? (
                                <div className="py-8 text-center text-text text-sm">
                                    No participants registered yet.
                                </div>
                            ) : (
                                activeSessionForParticipants.participants.map((p: any) => {
                                    const participantId = p.userId || p.user?.id;
                                    const rawEmail = p.user?.email || "";
                                    const emailLocal = rawEmail && rawEmail.includes("@") ? rawEmail.split("@")[0] : "";
                                    const formattedEmailName = emailLocal ? emailLocal.charAt(0).toUpperCase() + emailLocal.slice(1) : "";

                                    const participantName =
                                        p.user?.name?.trim() ||
                                        (p.user?.firstName ? `${p.user.firstName} ${p.user.lastName || ""}`.trim() : null) ||
                                        p.user?.userName?.trim() ||
                                        formattedEmailName ||
                                        (participantId ? `User #${String(participantId).slice(0, 8)}` : "Participant");

                                    const participantEmail = rawEmail;
                                    const avatarSrc = p.user?.avatarUrl;
                                    const isHost = activeSessionForParticipants.hostId === currentUser.id;
                                    const isSelf = participantId === currentUser.id;
                                    const initialChar = participantName.charAt(0).toUpperCase() || "U";

                                    return (
                                        <div
                                            key={p.id || participantId}
                                            className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-background hover:border-gray-200 transition-all"
                                        >
                                            <div className="flex items-center gap-3">
                                                {avatarSrc && !avatarSrc.includes("default") ? (
                                                    <img
                                                        src={avatarSrc}
                                                        alt={participantName}
                                                        className="w-9 h-9 rounded-full object-cover border border-gray-200"
                                                        onError={(e) => {
                                                            (e.target as HTMLElement).style.display = "none";
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm uppercase">
                                                        {initialChar}
                                                    </div>
                                                )}
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-sm font-semibold text-title leading-tight">
                                                            {participantName}
                                                        </p>
                                                        {isSelf && (
                                                            <span className="px-1.5 py-0.5 rounded bg-gray-100 text-[10px] font-bold text-gray-600">
                                                                You
                                                            </span>
                                                        )}
                                                    </div>
                                                    {participantEmail && (
                                                        <p className="text-xs text-text">{participantEmail}</p>
                                                    )}
                                                </div>
                                            </div>

                                            {isHost && !isSelf && (
                                                <button
                                                    type="button"
                                                    disabled={kickingId === participantId}
                                                    onClick={() => handleKickParticipant(activeSessionForParticipants.id, participantId, participantName)}
                                                    className="px-2.5 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10 rounded-lg transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                                    title="Kick / Remove participant from this session"
                                                >
                                                    <UserMinusIcon />
                                                    {kickingId === participantId ? "Removing..." : "Remove"}
                                                </button>
                                            )}
                                        </div>
                                    );
                                })
                            )}

                            {activeSessionForParticipants.isPrivate && activeSessionForParticipants.invitees && (() => {
                                const confirmedEmails = (activeSessionForParticipants.participants || [])
                                    .map((p: any) => (p.user?.email || "").toLowerCase())
                                    .filter(Boolean);
                                const pending = activeSessionForParticipants.invitees
                                    .split(",")
                                    .map((e: string) => e.trim())
                                    .filter((e: string) => e && !confirmedEmails.includes(e.toLowerCase()));

                                if (pending.length === 0) return null;

                                return (
                                    <div className="pt-3 mt-3 border-t border-gray-100">
                                        <p className="text-xs font-bold text-text uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                            <span>✉</span> Awaiting Confirmation ({pending.length})
                                        </p>
                                        <div className="space-y-1.5">
                                            {pending.map((email: string) => (
                                                <div
                                                    key={email}
                                                    className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 border border-gray-100 text-xs"
                                                >
                                                    <span className="text-text font-medium truncate">{email}</span>
                                                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold shrink-0">
                                                        Invited (Pending)
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>

                        <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-text">
                            <span>Total: {activeSessionForParticipants.participants?.length || 0} participants</span>
                            <button
                                type="button"
                                onClick={() => {
                                    setParticipantsModalOpen(false);
                                    setActiveSessionForParticipants(null);
                                }}
                                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-title font-semibold rounded-xl transition-colors cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {reviewModalOpen && activeSessionForReview && isMounted && (() => {
                const { avg, count, reviews } = getSessionRating(activeSessionForReview);
                const isCompleted = activeSessionForReview.status === "COMPLETED";
                const isHost = activeSessionForReview.hostId === currentUser.id;
                const isParticipant = activeSessionForReview.participants?.some((p: any) => p.userId === currentUser.id);
                const userReview = activeSessionForReview.reviews?.find((r: any) => r.userId === currentUser.id);

                return createPortal(
                    <div 
                        className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 w-screen h-screen"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                setReviewModalOpen(false);
                                setActiveSessionForReview(null);
                            }
                        }}
                    >
                        <div 
                            className="bg-surface rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-start justify-between pb-3 border-b border-gray-100 mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-title flex items-center gap-2">
                                        <StarIcon filled className="w-5 h-5 text-warning" />
                                        Ratings & Peer Reviews
                                    </h3>
                                    <p className="text-xs text-text mt-0.5 truncate max-w-sm">
                                        {activeSessionForReview.title}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setReviewModalOpen(false);
                                        setActiveSessionForReview(null);
                                    }}
                                    className="p-1 rounded-lg text-text hover:text-title hover:bg-gray-100 transition-colors cursor-pointer"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl mb-4">
                                <div>
                                    <div className="flex items-baseline gap-1.5">
                                        <span className="text-3xl font-extrabold text-title">
                                            {avg ? avg : "—"}
                                        </span>
                                        <span className="text-xs text-text font-medium">/ 5.0</span>
                                    </div>
                                    <div className="flex items-center gap-1 mt-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <StarIcon
                                                key={star}
                                                filled={avg ? Math.round(Number(avg)) >= star : false}
                                                className="w-4 h-4 text-warning"
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs font-semibold text-text uppercase tracking-wider block">Total Ratings</span>
                                    <span className="text-xl font-bold text-title">{count} reviews</span>
                                </div>
                            </div>

                            {!isCompleted ? (
                                <div className="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
                                    <span className="text-base">⏳</span>
                                    <div>
                                        <p className="font-bold">Session is still upcoming</p>
                                        <p className="text-amber-800">Feedback and ratings will unlock once the host marks this meeting as finished.</p>
                                    </div>
                                </div>
                            ) : isHost ? (
                                <div className="mb-4 p-3.5 rounded-xl bg-primary/5 border border-primary/20 text-title text-xs flex items-center gap-2.5">
                                    <span className="text-base">👑</span>
                                    <div>
                                        <p className="font-bold">Session Host View</p>
                                        <p className="text-text">You are the host of this session. You can review the feedback left by your attendees below.</p>
                                    </div>
                                </div>
                            ) : !isParticipant ? (
                                <div className="mb-4 p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-text text-xs flex items-center gap-2.5">
                                    <span className="text-base">ℹ️</span>
                                    <div>
                                        <p className="font-bold text-title">Attendee Feedback Only</p>
                                        <p className="text-text">Only registered participants who attended this session can submit feedback.</p>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmitReview} className="mb-4 p-4 border border-gray-100 rounded-2xl bg-background space-y-3">
                                    <div className="flex items-center justify-between">
                                        <label className="block text-xs font-bold text-title">
                                            {userReview ? "Edit your feedback:" : "Leave your feedback:"}
                                        </label>
                                        {userReview && (
                                            <span className="text-[10px] bg-success/10 text-success font-semibold px-2 py-0.5 rounded-full">
                                                Already Reviewed ✓
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                type="button"
                                                key={star}
                                                onMouseEnter={() => setRatingHover(star)}
                                                onMouseLeave={() => setRatingHover(0)}
                                                onClick={() => setRatingValue(star)}
                                                className="p-1 transition-transform hover:scale-125 cursor-pointer text-warning"
                                            >
                                                <StarIcon
                                                    filled={(ratingHover || ratingValue) >= star}
                                                    className="w-6 h-6"
                                                />
                                            </button>
                                        ))}
                                        <span className="text-xs font-bold text-text ml-2">
                                            {(ratingHover || ratingValue)} / 5 stars
                                        </span>
                                    </div>

                                    <textarea
                                        value={reviewComment}
                                        onChange={(e) => setReviewComment(e.target.value)}
                                        placeholder="Leave feedback about what went well or what could be improved..."
                                        className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-surface text-text focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all min-h-[60px]"
                                    />

                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={submittingReview}
                                            className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                                        >
                                            {submittingReview ? "Submitting..." : userReview ? "Update Feedback" : "Submit Feedback"}
                                        </button>
                                    </div>
                                </form>
                            )}

                            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                                <p className="text-xs font-bold text-title mb-2">Student Reviews ({count})</p>
                                {count === 0 ? (
                                    <div className="py-6 text-center text-text text-xs">
                                        No reviews yet. Be the first to share your thoughts!
                                    </div>
                                ) : (
                                    reviews.map((r: any) => (
                                        <div
                                            key={r.id}
                                            className="p-3 rounded-xl border border-gray-100 bg-background space-y-1.5"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    {r.user?.avatarUrl && !r.user.avatarUrl.includes("default") ? (
                                                        <img
                                                            src={r.user.avatarUrl}
                                                            alt="Reviewer"
                                                            className="w-6 h-6 rounded-full object-cover border border-gray-200"
                                                            onError={(e) => {
                                                                (e.target as HTMLElement).style.display = "none";
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs uppercase">
                                                            {(() => {
                                                                const rName =
                                                                    r.user?.name ||
                                                                    (r.user?.firstName ? `${r.user.firstName} ${r.user.lastName || ""}`.trim() : null) ||
                                                                    r.user?.userName ||
                                                                    (r.user?.email ? r.user.email.split("@")[0] : null) ||
                                                                    "User";
                                                                return rName.charAt(0).toUpperCase();
                                                            })()}
                                                        </div>
                                                    )}
                                                    <span className="text-xs font-semibold text-title">
                                                        {r.user?.name ||
                                                         (r.user?.firstName ? `${r.user.firstName} ${r.user.lastName || ""}`.trim() : null) ||
                                                         r.user?.userName ||
                                                         (r.user?.email ? r.user.email.split("@")[0] : null) ||
                                                         `User #${String(r.userId).slice(0, 8)}`}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-0.5">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <StarIcon
                                                            key={star}
                                                            filled={r.rating >= star}
                                                            className="w-3 h-3 text-warning"
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                            {r.comment && (
                                                <p className="text-xs text-text pl-8">{r.comment}</p>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="pt-4 border-t border-gray-100 flex items-center justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setReviewModalOpen(false);
                                        setActiveSessionForReview(null);
                                    }}
                                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-title font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>,
                    document.body
                );
            })()}

            <section>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-xl md:text-2xl font-bold text-title tracking-tight">My Upcoming Sessions</h2>
                        <p className="text-text text-sm mt-0.5">Sessions you are currently registered for or hosting.</p>
                    </div>

                    {mySessions.length > 2 && (
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-text/60 hidden sm:inline-block mr-1">
                                Drag or use arrows
                            </span>
                            <button
                                type="button"
                                onClick={() => scrollCarousel(mySessionsRef, "left")}
                                className="w-8 h-8 rounded-full bg-surface border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-text hover:text-title transition-all shadow-xs cursor-pointer active:scale-95"
                                title="Scroll left"
                            >
                                <ChevronLeftIcon />
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollCarousel(mySessionsRef, "right")}
                                className="w-8 h-8 rounded-full bg-surface border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-text hover:text-title transition-all shadow-xs cursor-pointer active:scale-95"
                                title="Scroll right"
                            >
                                <ChevronRightIcon />
                            </button>
                        </div>
                    )}
                </div>

                {isFetching ? (
                    <div className="py-12 text-center text-text text-sm flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <span>Loading sessions...</span>
                    </div>
                ) : mySessions.length === 0 ? (
                    <div className="bg-surface rounded-2xl border border-dashed border-gray-300 p-8 text-center flex flex-col items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
                            <InboxIcon />
                        </div>
                        <h3 className="font-bold text-title text-base mb-1">No upcoming sessions yet</h3>
                        <p className="text-text text-sm max-w-sm">
                            You are not registered for any upcoming sessions. Discover sessions below or create your own!
                        </p>
                    </div>
                ) : (
                    <div 
                        ref={mySessionsRef}
                        onMouseDown={(e) => handleMouseDown(e, mySessionsRef)}
                        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-3 pt-1 cursor-grab active:cursor-grabbing scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:none"
                    >
                        {mySessions.map((session) => {
                            const isHost = String(session.hostId) === String(currentUser?.id);

                            return (
                                <div 
                                    key={session.id} 
                                    className={`snap-start shrink-0 w-full sm:w-[calc(50%-10px)] relative overflow-hidden rounded-2xl bg-gradient-to-br ${
                                        session.mode === "online" ? "from-primary to-info" : "from-success to-secondary"
                                    } p-6 text-white shadow-lg transition-transform hover:scale-[1.01]`}
                                >
                                    <div className="relative z-10">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md uppercase tracking-wider">
                                                    {session.mode}
                                                </span>
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                                    session.status === "COMPLETED" ? "bg-black/40 text-white" : "bg-emerald-500/30 text-white"
                                                }`}>
                                                    {session.status === "COMPLETED" ? "✓ Completed" : "Upcoming"}
                                                </span>
                                                {session.isPrivate && (
                                                    <span className="px-2.5 py-1 rounded-full bg-black/25 text-xs font-semibold flex items-center gap-1">
                                                        <LockIcon />
                                                        Private
                                                    </span>
                                                )}
                                                {isHost && (
                                                    <span className="px-2.5 py-1 rounded-full bg-white/30 text-xs font-bold">
                                                        Host
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1.5">
                                                {isHost ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            disabled={updatingStatusId === session.id}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleToggleStatus(session);
                                                            }}
                                                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                                                session.status === "COMPLETED"
                                                                    ? "bg-black/20 hover:bg-black/40 text-white"
                                                                    : "bg-emerald-600/70 hover:bg-emerald-600 text-white"
                                                            }`}
                                                            title={session.status === "COMPLETED" ? "Reopen this session" : "Finish this session"}
                                                        >
                                                            {updatingStatusId === session.id ? "..." : session.status === "COMPLETED" ? "Reopen" : "✓ Finish Session"}
                                                        </button>
                                                        <button 
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleStartEdit(session);
                                                            }}
                                                            className="p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-white/90 transition-colors"
                                                            title="Edit session"
                                                        >
                                                            <EditIcon />
                                                        </button>
                                                        <button 
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDeleteRequest(session.id);
                                                            }}
                                                            className="p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-white/90 transition-colors"
                                                            title="Delete session"
                                                        >
                                                            <TrashIcon />
                                                        </button>
                                                    </>
                                                ) : session.status === "COMPLETED" ? (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleOpenReview(session);
                                                        }}
                                                        className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                                                        title="Give feedback for this finished session"
                                                    >
                                                        <StarIcon filled className="w-3.5 h-3.5 text-amber-950" />
                                                        <span>Give Feedback</span>
                                                    </button>
                                                ) : (
                                                    <button 
                                                        type="button"
                                                        disabled={leavingId === session.id}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleLeaveSession(session.id, session.title);
                                                        }}
                                                        className="px-2.5 py-1 rounded-lg bg-black/20 hover:bg-red-500 text-xs font-semibold text-white/90 transition-colors cursor-pointer"
                                                        title="Leave this session"
                                                    >
                                                        {leavingId === session.id ? "Leaving..." : "Leave"}
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <h3 className="text-xl font-bold mb-1">{session.title}</h3>
                                        <p className="text-white/80 text-sm mb-3">
                                            by {session.host?.name ||
                                                (session.host?.firstName ? `${session.host.firstName} ${session.host.lastName || ""}`.trim() : null) ||
                                                session.host?.userName ||
                                                (session.host?.email ? session.host.email.split("@")[0] : null) ||
                                                "Host"}
                                        </p>

                                        {session.location && (
                                            <div className="flex items-center justify-between gap-2 mb-4 bg-black/20 backdrop-blur-sm px-3.5 py-2.5 rounded-xl text-xs font-medium">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    {session.mode === "online" ? <VideoIcon /> : <LocationIcon />}
                                                    <span className="truncate">
                                                        {session.mode === "online" ? "Meeting:" : "Location:"} {session.location}
                                                    </span>
                                                </div>
                                                {session.mode === "online" && session.location.startsWith("http") && (
                                                    <a
                                                        href={session.location}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="shrink-0 bg-white text-gray-900 hover:bg-white/90 font-bold px-2.5 py-1 rounded-lg transition-transform active:scale-95 shadow-xs flex items-center gap-1 cursor-pointer"
                                                        title="Join online meeting"
                                                    >
                                                        <span>Join Call</span>
                                                        <span className="text-[10px]">↗</span>
                                                    </a>
                                                )}
                                            </div>
                                        )}
                                        
                                        <div className="flex items-center gap-2.5 text-sm font-medium flex-wrap">
                                            <div className="flex items-center gap-1.5 bg-black/10 px-3 py-1.5 rounded-lg text-xs">
                                                <CalendarIcon />
                                                {session.date}
                                            </div>
                                            <div className="flex items-center gap-1.5 bg-black/10 px-3 py-1.5 rounded-lg text-xs">
                                                <ClockIcon />
                                                <span>{session.time}{session.endTime ? ` - ${session.endTime}` : ""}</span>
                                                {formatDuration(session.time, session.endTime) && (
                                                    <span className="ml-1 bg-white/25 text-white text-[10px] font-bold px-1.5 py-0.2 rounded">
                                                        ⏱ {formatDuration(session.time, session.endTime)}
                                                    </span>
                                                )}
                                            </div>
                                            {session.documentUrl && (
                                                <a
                                                    href={session.documentUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="flex items-center gap-1.5 bg-black/20 hover:bg-black/35 px-3 py-1.5 rounded-lg transition-colors cursor-pointer text-xs"
                                                    title="View attached document"
                                                >
                                                    <DocumentIcon />
                                                    <span>Doc</span>
                                                </a>
                                            )}
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveSessionForParticipants(session);
                                                    setParticipantsModalOpen(true);
                                                }}
                                                className="flex items-center gap-1.5 bg-black/20 hover:bg-black/35 px-3 py-1.5 rounded-lg transition-colors cursor-pointer text-xs"
                                                title="View participants"
                                            >
                                                <UsersIcon />
                                                <span>{session.participants?.length || 0} participants</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleOpenReview(session);
                                                }}
                                                className="flex items-center gap-1.5 bg-black/20 hover:bg-black/35 px-3 py-1.5 rounded-lg transition-colors cursor-pointer text-xs"
                                                title="View ratings and reviews"
                                            >
                                                <StarIcon filled className="w-3.5 h-3.5 text-warning" />
                                                <span>{(() => {
                                                    const { avg, count } = getSessionRating(session);
                                                    return avg ? `${avg} (${count})` : session.status === "COMPLETED" ? "Feedback" : "Upcoming";
                                                })()}</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            <section>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                    <div>
                        <h2 className="text-xl md:text-2xl font-bold text-title tracking-tight">Explore This Month</h2>
                        <p className="text-text text-sm mt-1">Discover and join sessions happening this month.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <input 
                            type="text"
                            placeholder="Search by title or topic..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="px-3.5 py-2 text-sm rounded-xl border border-gray-300 bg-background text-text focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all w-full sm:w-56"
                        />
                        <div className="flex items-center rounded-xl border border-gray-200 bg-surface p-1">
                            <button
                                type="button"
                                onClick={() => setFilterMode("all")}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                    filterMode === "all" ? "bg-primary text-white" : "text-text hover:text-title"
                                }`}
                            >
                                All
                            </button>
                            <button
                                type="button"
                                onClick={() => setFilterMode("online")}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                    filterMode === "online" ? "bg-primary text-white" : "text-text hover:text-title"
                                }`}
                            >
                                Online
                            </button>
                            <button
                                type="button"
                                onClick={() => setFilterMode("presentiel")}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                    filterMode === "presentiel" ? "bg-primary text-white" : "text-text hover:text-title"
                                }`}
                            >
                                In-Person
                            </button>
                        </div>
                        <div className="flex items-center rounded-xl border border-gray-200 bg-surface p-1">
                            <button
                                type="button"
                                onClick={() => setFilterStatus("all")}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                    filterStatus === "all" ? "bg-primary text-white" : "text-text hover:text-title"
                                }`}
                            >
                                All Status
                            </button>
                            <button
                                type="button"
                                onClick={() => setFilterStatus("UPCOMING")}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                    filterStatus === "UPCOMING" ? "bg-primary text-white" : "text-text hover:text-title"
                                }`}
                            >
                                Upcoming
                            </button>
                            <button
                                type="button"
                                onClick={() => setFilterStatus("COMPLETED")}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                    filterStatus === "COMPLETED" ? "bg-primary text-white" : "text-text hover:text-title"
                                }`}
                            >
                                Completed
                            </button>
                        </div>

                        {filteredSessions.length > 3 && (
                            <div className="flex items-center gap-1.5 ml-auto sm:ml-2">
                                <button
                                    type="button"
                                    onClick={() => scrollCarousel(allSessionsRef, "left")}
                                    className="w-8 h-8 rounded-full bg-surface border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-text hover:text-title transition-all shadow-xs cursor-pointer active:scale-95"
                                    title="Scroll left"
                                >
                                    <ChevronLeftIcon />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => scrollCarousel(allSessionsRef, "right")}
                                    className="w-8 h-8 rounded-full bg-surface border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-text hover:text-title transition-all shadow-xs cursor-pointer active:scale-95"
                                    title="Scroll right"
                                >
                                    <ChevronRightIcon />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {isFetching ? (
                    <div className="py-12 text-center text-text text-sm flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <span>Loading sessions...</span>
                    </div>
                ) : filteredSessions.length === 0 ? (
                    <div className="bg-surface rounded-2xl border border-dashed border-gray-300 p-8 text-center flex flex-col items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-info/10 text-info flex items-center justify-center mb-3">
                            <VideoIcon />
                        </div>
                        <h3 className="font-bold text-title text-base mb-1">No sessions match your search</h3>
                        <p className="text-text text-sm max-w-sm">
                            {allSessions.length === 0 
                                ? "There are no sessions scheduled at the moment. Use the form below to host the first session!"
                                : "Try clearing your search query or switching the filters."}
                        </p>
                    </div>
                ) : (
                    <div 
                        ref={allSessionsRef}
                        onMouseDown={(e) => handleMouseDown(e, allSessionsRef)}
                        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 pt-1 cursor-grab active:cursor-grabbing scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:none"
                    >
                        {filteredSessions.map((session) => {
                            const isHost = String(session.hostId) === String(currentUser?.id);
                            const isParticipant = session.participants?.some((p: any) => p.userId === currentUser.id) || mySessions.some((s) => s.id === session.id && !isHost);
                            const isFull = Boolean(session.capacity && (session.participants?.length || 0) >= session.capacity && !isParticipant && !isHost);
                            const isInvited = Boolean(
                                session.isPrivate &&
                                session.invitees &&
                                session.invitees
                                    .split(",")
                                    .map((e: string) => e.trim().toLowerCase())
                                    .includes(currentUser.email.toLowerCase())
                            );

                            const cardHostName =
                                session.host?.name ||
                                (session.host?.firstName ? `${session.host.firstName} ${session.host.lastName || ""}`.trim() : null) ||
                                session.host?.userName ||
                                (session.host?.email ? session.host.email.split("@")[0] : null) ||
                                "Community Host";
                            const cardHostInitial = cardHostName.charAt(0).toUpperCase() || "U";

                            return (
                                <div 
                                    key={session.id} 
                                    className="snap-start shrink-0 w-full sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] bg-surface rounded-2xl p-5 shadow-sm border border-gray-100 hover:border-primary/30 hover:shadow-md transition-all flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex justify-between items-start mb-4">
                                            {session.host?.avatarUrl && !session.host.avatarUrl.includes("default") ? (
                                                <img
                                                    src={session.host.avatarUrl}
                                                    alt={cardHostName}
                                                    className="w-10 h-10 rounded-full object-cover border border-gray-200"
                                                    onError={(e) => {
                                                        (e.target as HTMLElement).style.display = "none";
                                                    }}
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600 uppercase">
                                                    {cardHostInitial}
                                                </div>
                                            )}
                                            <div className="flex items-center gap-1.5 flex-wrap justify-end">
                                                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                                    session.status === 'COMPLETED' 
                                                        ? 'bg-gray-100 text-gray-700' 
                                                        : 'bg-emerald-50 text-emerald-700'
                                                }`}>
                                                    {session.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING'}
                                                </span>
                                                {session.isPrivate && (
                                                    <span className="px-2 py-0.5 rounded bg-warning/10 text-warning text-xs font-bold flex items-center gap-1">
                                                        <LockIcon />
                                                        PRIVATE
                                                    </span>
                                                )}
                                                {session.isPrivate && isInvited && !isParticipant && !isHost && (
                                                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1 border border-emerald-200">
                                                        ✉ INVITED
                                                    </span>
                                                )}
                                                <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${session.mode === 'online' ? 'bg-primary/10 text-primary' : 'bg-info/10 text-info'}`}>
                                                    {session.mode.toUpperCase()}
                                                </span>
                                            </div>
                                        </div>

                                        <h3 className="font-bold text-title mb-1 line-clamp-1">{session.title}</h3>
                                        <p className="text-sm text-text mb-4">{cardHostName}</p>
                                        
                                        <div className="space-y-2 mb-4 text-sm text-text">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <CalendarIcon />
                                                <span>{session.date} at {session.time}{session.endTime ? ` - ${session.endTime}` : ""}</span>
                                                {formatDuration(session.time, session.endTime) && (
                                                    <span className="bg-primary/10 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded">
                                                        ⏱ {formatDuration(session.time, session.endTime)}
                                                    </span>
                                                )}
                                            </div>
                                            {session.location && (
                                                <div className="flex items-center gap-2">
                                                    {session.mode === 'online' ? <VideoIcon /> : <LocationIcon />}
                                                    {session.mode === 'online' && session.location.startsWith("http") ? (
                                                        <a
                                                            href={session.location}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="truncate text-primary hover:underline font-semibold flex items-center gap-1"
                                                            title="Open meeting link"
                                                        >
                                                            <span className="truncate">{session.location}</span>
                                                            <span className="shrink-0 text-xs">↗</span>
                                                        </a>
                                                    ) : (
                                                        <span className="truncate font-medium">{session.location}</span>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 flex-wrap mb-4">
                                            {session.topic && (
                                                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded">
                                                    {session.topic}
                                                </span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveSessionForParticipants(session);
                                                    setParticipantsModalOpen(true);
                                                }}
                                                className="px-2 py-1 bg-gray-100 hover:bg-primary/10 hover:text-primary text-gray-600 text-xs font-medium rounded flex items-center gap-1 transition-colors cursor-pointer"
                                                title="View participants"
                                            >
                                                <UsersIcon />
                                                <span>
                                                    {session.participants?.length || 0}
                                                    {session.capacity ? `/${session.capacity}` : ""} Participants
                                                </span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleOpenReview(session);
                                                }}
                                                className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-semibold rounded flex items-center gap-1 transition-colors cursor-pointer"
                                                title="View reviews and ratings"
                                            >
                                                <StarIcon filled className="w-3.5 h-3.5 text-warning" />
                                                <span>{(() => {
                                                    const { avg, count } = getSessionRating(session);
                                                    return avg ? `${avg} (${count})` : session.status === "COMPLETED" ? "Feedback" : "Upcoming";
                                                })()}</span>
                                            </button>
                                            {session.documentUrl && (
                                                <a 
                                                    href={session.documentUrl} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded flex items-center gap-1 hover:underline"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <DocumentIcon />
                                                    PDF
                                                </a>
                                            )}
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                                        {isHost ? (
                                            <div className="w-full flex items-center justify-between gap-2 flex-wrap">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setActiveSessionForParticipants(session);
                                                            setParticipantsModalOpen(true);
                                                        }}
                                                        className="text-xs font-semibold text-primary hover:underline cursor-pointer flex items-center gap-1"
                                                    >
                                                        <UsersIcon />
                                                        Participants ({session.participants?.length || 0})
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={updatingStatusId === session.id}
                                                        onClick={() => handleToggleStatus(session)}
                                                        className={`text-xs font-semibold px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                                                            session.status === "COMPLETED"
                                                                ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                                        }`}
                                                    >
                                                        {updatingStatusId === session.id ? "..." : session.status === "COMPLETED" ? "↺ Reopen" : "✓ Finish Session"}
                                                    </button>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleStartEdit(session)}
                                                    className="text-xs font-bold text-primary hover:underline cursor-pointer"
                                                >
                                                    Edit Details →
                                                </button>
                                            </div>
                                        ) : isParticipant ? (
                                            <div className="w-full flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="py-1.5 px-3 text-xs font-semibold text-success bg-success/10 rounded-xl">
                                                        {session.status === "COMPLETED" ? "Attended ✓" : "Registered ✓"}
                                                    </span>
                                                    {session.status === "COMPLETED" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenReview(session)}
                                                            className="px-2.5 py-1 text-xs font-bold text-amber-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                                                        >
                                                            <StarIcon filled className="w-3 h-3 text-amber-950" />
                                                            <span>Feedback</span>
                                                        </button>
                                                    )}
                                                </div>
                                                {session.status !== "COMPLETED" && (
                                                    <button
                                                        type="button"
                                                        disabled={leavingId === session.id}
                                                        onClick={() => handleLeaveSession(session.id, session.title)}
                                                        className="text-xs font-medium text-danger hover:underline cursor-pointer disabled:opacity-50"
                                                    >
                                                        {leavingId === session.id ? "Leaving..." : "Leave"}
                                                    </button>
                                                )}
                                            </div>
                                        ) : isFull ? (
                                            <span className="w-full py-2 text-center text-xs font-semibold text-gray-500 bg-gray-100 rounded-xl cursor-not-allowed">
                                                Session Full (Max Capacity)
                                            </span>
                                        ) : session.status === "COMPLETED" ? (
                                            <div className="w-full flex items-center justify-between">
                                                <span className="text-xs font-medium text-text">Session Ended</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenReview(session)}
                                                    className="px-3 py-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-xl transition-colors cursor-pointer"
                                                >
                                                    View Reviews ⭐
                                                </button>
                                            </div>
                                        ) : session.isPrivate && !isInvited ? (
                                            <span className="w-full py-2 text-center text-xs font-semibold text-gray-400 bg-gray-100 rounded-xl cursor-not-allowed flex items-center justify-center gap-1.5" title="You must be invited by the host to join this private session">
                                                <LockIcon /> Private (Invite Only)
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                disabled={joiningId === session.id}
                                                onClick={() => handleJoinSession(session)}
                                                className={`w-full py-2 px-4 rounded-xl text-xs font-bold text-white transition-all cursor-pointer disabled:opacity-50 ${
                                                    session.isPrivate && isInvited
                                                        ? "bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-sm"
                                                        : "bg-primary hover:bg-primary-hover active:scale-95"
                                                }`}
                                            >
                                                {joiningId === session.id
                                                    ? "Confirming..."
                                                    : session.isPrivate && isInvited
                                                    ? "✉ Confirm & Accept Invitation"
                                                    : "Join Session"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            <div className="h-px w-full bg-gray-200"></div>

            <section id="sessionForm">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl md:text-2xl font-bold text-title tracking-tight">
                            {editingId ? "Edit Session" : "Create a New Session"}
                        </h2>
                        <p className="text-text text-sm mt-1">
                            {editingId ? "Modify your session details and save your changes." : "Host your own training or study session."}
                        </p>
                    </div>

                    {editingId && (
                        <button
                            type="button"
                            onClick={handleReset}
                            className="text-xs font-semibold text-text hover:text-danger bg-gray-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                            ✕ Cancel Editing
                        </button>
                    )}
                </div>

                <div className="bg-surface rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <h3 className="text-base font-bold text-title mb-3">1. General Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-sm font-medium text-title mb-1">Session Title *</label>
                                    <input 
                                        type="text"
                                        required
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-background text-text focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        placeholder="E.g., Next.js & Prisma Workshop"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-title mb-1">Topic / Category *</label>
                                    <input 
                                        type="text"
                                        required
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-background text-text focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        placeholder="E.g., Web Development"
                                        value={topic}
                                        onChange={(e) => setTopic(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-title mb-1">Description</label>
                                <textarea 
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-background text-text focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all min-h-[90px]"
                                    placeholder="Brief explanation about what will be covered..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <h3 className="text-base font-bold text-title mb-3">2. Format & Location</h3>
                            
                            <div className="flex flex-col sm:flex-row gap-3 mb-4">
                                <button 
                                    type="button"
                                    onClick={() => { setMode("online"); setLocation(""); }}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border-2 transition-all cursor-pointer ${
                                        mode === "online" 
                                            ? "border-primary bg-primary/10 text-primary font-bold" 
                                            : "border-gray-200 text-text hover:bg-gray-50"
                                    }`}
                                >
                                    <VideoIcon />
                                    Online
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => { setMode("presentiel"); setLocation(""); }}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border-2 transition-all cursor-pointer ${
                                        mode === "presentiel" 
                                            ? "border-info bg-info/10 text-info font-bold" 
                                            : "border-gray-200 text-text hover:bg-gray-50"
                                    }`}
                                >
                                    <LocationIcon />
                                    In-Person (Présentiel)
                                </button>
                            </div>

                            {mode === "online" ? (
                                <div className="space-y-2">
                                    <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                                        <label className="block text-sm font-medium text-title">
                                            Meeting Link <span className="text-gray-400 font-normal text-xs">(Google Meet, Zoom, Jitsi...)</span>
                                        </label>
                                        {location && (
                                            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                                                ✓ Link ready
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                                        <div className="relative flex-1 min-w-0">
                                            <input 
                                                type="text"
                                                required
                                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-background text-text focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                                                placeholder="https://meet.google.com/... or click Generate"
                                                value={location}
                                                onChange={(e) => setLocation(e.target.value)}
                                                onBlur={(e) => {
                                                    const trimmed = e.target.value.trim();
                                                    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
                                                        setLocation(`https://${trimmed}`);
                                                    }
                                                }}
                                            />
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={handleGenerateLink}
                                            className="w-full sm:w-auto px-4 py-2.5 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover active:scale-95 transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 shadow-xs text-sm shrink-0"
                                            title="Generate an instant video meeting room"
                                        >
                                            <VideoIcon />
                                            <span>Generate Meeting</span>
                                        </button>
                                    </div>

                                    {location && /^https?:\/\//i.test(location) && (
                                        <div className="pt-1 text-right">
                                            <a
                                                href={location}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary hover:underline font-semibold inline-flex items-center gap-1 text-xs"
                                            >
                                                Test Link ↗
                                            </a>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-sm font-medium text-title mb-1.5">
                                        Classroom / Location <span className="text-gray-400 font-normal text-xs">(Campus building or room number)</span>
                                    </label>
                                    <input 
                                        type="text"
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-background text-text focus:ring-2 focus:ring-info/20 focus:border-info outline-none transition-all text-sm"
                                        placeholder="E.g., Lab 2, Room 402, Cluster 1337..."
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        onBlur={(e) => setLocation(e.target.value.trim())}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <h3 className="text-base font-bold text-title mb-3">3. Date & Capacity</h3>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-title mb-1">Date *</label>
                                    <input 
                                        type="date"
                                        required
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-background text-text focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-title mb-1">Start Time *</label>
                                    <input 
                                        type="time"
                                        required
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-background text-text focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={time}
                                        onChange={(e) => setTime(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="block text-sm font-medium text-title">End Time</label>
                                        {formatDuration(time, endTime) && (
                                            <span className="text-[11px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                                                ⏱ {formatDuration(time, endTime)}
                                            </span>
                                        )}
                                    </div>
                                    <input 
                                        type="time"
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-background text-text focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-title mb-1">Max Participants (Optional)</label>
                                    <input 
                                        type="number"
                                        min="1"
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-background text-text focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        placeholder="E.g., 10"
                                        value={capacity}
                                        onChange={(e) => setCapacity(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <h3 className="text-base font-bold text-title mb-3">4. Files & Privacy</h3>
                            
                            <div className="mb-5">
                                <label className="block text-sm font-medium text-title mb-1.5">Attached Document (Optional)</label>
                                <input 
                                    ref={fileInputRef}
                                    type="file" 
                                    accept=".pdf,.doc,.docx"
                                    className="hidden"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            setAttachedFile(e.target.files[0]);
                                        }
                                    }}
                                />
                                
                                {attachedFile ? (
                                    <div className="flex items-center justify-between p-3.5 border border-primary/30 bg-primary/5 rounded-xl">
                                        <div className="flex items-center gap-2.5 text-sm text-title font-medium truncate">
                                            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                                <DocumentIcon />
                                            </div>
                                            <span className="truncate">{attachedFile.name}</span>
                                            <span className="text-text text-xs shrink-0">
                                                ({(attachedFile.size / 1024).toFixed(0)} KB)
                                            </span>
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={() => {
                                                setAttachedFile(null);
                                                if (fileInputRef.current) fileInputRef.current.value = "";
                                            }}
                                            className="text-text hover:text-danger text-sm font-bold p-1 cursor-pointer"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ) : (
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="border-2 border-dashed border-gray-300 rounded-xl p-5 flex flex-col items-center justify-center bg-background hover:bg-gray-50 transition-colors cursor-pointer"
                                    >
                                        <div className="w-9 h-9 bg-surface rounded-full flex items-center justify-center shadow-sm border border-gray-100 text-gray-500 mb-1.5">
                                            <DocumentIcon />
                                        </div>
                                        <span className="text-sm font-medium text-text">Click to upload a PDF or document</span>
                                        <span className="text-xs text-text/60 mt-0.5">PDF, DOC, DOCX up to 10MB</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-3 mb-4 p-3.5 rounded-xl border border-gray-100 bg-gray-50">
                                <input 
                                    type="checkbox" 
                                    id="privateSession"
                                    className="w-4 h-4 rounded text-warning focus:ring-warning border-gray-300 cursor-pointer"
                                    checked={isPrivate}
                                    onChange={(e) => setIsPrivate(e.target.checked)}
                                />
                                <label htmlFor="privateSession" className="font-semibold text-sm text-title cursor-pointer select-none">
                                    Private Session (Invite-only)
                                </label>
                            </div>

                            {isPrivate && (
                                <div className="space-y-2 relative">
                                    <div className="flex items-center justify-between flex-wrap gap-2">
                                        <div className="flex items-center gap-2">
                                            <label className="block text-sm font-medium text-title">
                                                Invite people (Emails, comma-separated)
                                            </label>
                                            {capacity && (
                                                <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold transition-all ${
                                                    inviteeList.length > parseInt(capacity)
                                                        ? "bg-red-100 text-red-700"
                                                        : inviteeList.length === parseInt(capacity)
                                                        ? "bg-amber-100 text-amber-800"
                                                        : "bg-gray-100 text-text"
                                                }`}>
                                                    {inviteeList.length} / {capacity} invited
                                                </span>
                                            )}
                                        </div>
                                        {inviteeList.some((e) => getInviteeStatus(e) !== "valid") && (
                                            <span className="text-xs font-semibold text-danger flex items-center gap-1 animate-pulse">
                                                <span>⚠</span>
                                                {inviteeList.some((e) => getInviteeStatus(e) === "self_invite")
                                                    ? "Host cannot invite themselves!"
                                                    : inviteeList.some((e) => getInviteeStatus(e) === "not_in_db")
                                                    ? "Unregistered member detected: only platform members can be invited!"
                                                    : "Invalid email format detected!"}
                                            </span>
                                        )}
                                        {capacity && inviteeList.length > parseInt(capacity) && (
                                            <span className="text-xs font-semibold text-danger flex items-center gap-1 animate-pulse">
                                                <span>⚠</span> Capacity exceeded (max {capacity})
                                            </span>
                                        )}
                                    </div>
                                    <div className="min-h-[85px] p-2.5 rounded-xl border border-gray-300 bg-background focus-within:ring-2 focus-within:ring-warning/20 focus-within:border-warning transition-all flex flex-wrap gap-2 items-start">
                                        {inviteeList.map((email) => {
                                            const status = getInviteeStatus(email);
                                            return (
                                                <span 
                                                    key={email}
                                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all ${
                                                        status === "valid"
                                                            ? "bg-primary/10 text-primary border border-primary/20 font-medium"
                                                            : "bg-red-50 text-red-700 border border-red-300 font-bold"
                                                    }`}
                                                >
                                                    {status === "valid" && (
                                                        <svg className="w-3.5 h-3.5 text-primary shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    )}
                                                    {status === "self_invite" && (
                                                        <span className="px-1.5 py-0.5 bg-red-100 text-red-700 rounded text-[10px] font-semibold tracking-wide uppercase flex items-center gap-1" title="Host cannot invite themselves">
                                                            <svg className="w-2.5 h-2.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                            </svg>
                                                            Host (Self)
                                                        </span>
                                                    )}
                                                    {status === "not_in_db" && (
                                                        <span className="px-1.5 py-0.5 bg-red-100 text-red-700 rounded text-[10px] font-semibold tracking-wide uppercase flex items-center gap-1" title="Unregistered member">
                                                            <svg className="w-2.5 h-2.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                            </svg>
                                                            Unregistered
                                                        </span>
                                                    )}
                                                    {status === "invalid_format" && (
                                                        <span className="px-1.5 py-0.5 bg-red-100 text-red-700 rounded text-[10px] font-semibold tracking-wide uppercase flex items-center gap-1" title="Invalid email format">
                                                            <svg className="w-2.5 h-2.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                            </svg>
                                                            Invalid Format
                                                        </span>
                                                    )}
                                                    <span>{email}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeInvitee(email)}
                                                        className={`font-bold ml-1 text-xs cursor-pointer ${
                                                            status === "valid" ? "text-text hover:text-danger" : "text-red-700 hover:text-red-900"
                                                        }`}
                                                        title="Remove"
                                                    >
                                                        ✕
                                                    </button>
                                                </span>
                                            );
                                        })}
                                        <div className="relative flex-1 min-w-[200px]">
                                            <input 
                                                type="text"
                                                className="w-full py-1 px-1 bg-transparent border-none outline-none text-sm text-text placeholder-gray-400"
                                                placeholder={
                                                    capacity && inviteeList.length >= parseInt(capacity)
                                                        ? `Capacity limit reached (${capacity}/${capacity} invited)...`
                                                        : inviteeList.length === 0
                                                        ? "Type name or email to search..."
                                                        : "Add more emails..."
                                                }
                                                value={inviteeInput}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    if (val.includes(",")) {
                                                        const parts = val.split(",");
                                                        parts.forEach((p) => {
                                                            if (p.trim()) addInvitee(p.trim());
                                                        });
                                                        setInviteeInput("");
                                                    } else {
                                                        setInviteeInput(val);
                                                        setShowSuggestions(true);
                                                    }
                                                }}
                                                onFocus={() => {
                                                    if (inviteeInput.trim()) setShowSuggestions(true);
                                                }}
                                                onBlur={() => {
                                                    setTimeout(() => setShowSuggestions(false), 200);
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" || e.key === "Tab") {
                                                        if (filteredSuggestions.length > 0 && showSuggestions) {
                                                            e.preventDefault();
                                                            addInvitee(filteredSuggestions[0].email);
                                                        } else if (inviteeInput.trim()) {
                                                            e.preventDefault();
                                                            addInvitee(inviteeInput.trim());
                                                        }
                                                    } else if (e.key === "Backspace" && !inviteeInput && inviteeList.length > 0) {
                                                        removeInvitee(inviteeList[inviteeList.length - 1]);
                                                    }
                                                }}
                                            />
                                            {showSuggestions && inviteeInput.trim() && (
                                                <div 
                                                    onMouseDown={(e) => e.preventDefault()}
                                                    className="absolute left-0 top-full mt-1.5 w-72 bg-surface rounded-xl shadow-xl border border-gray-200 z-30 overflow-hidden py-1"
                                                >
                                                    {filteredSuggestions.length > 0 ? (
                                                        <>
                                                            <div className="px-3 py-1.5 text-[11px] font-bold text-text uppercase tracking-wider bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                                                                <span>Suggested Users</span>
                                                                <span className="text-[10px] text-primary lowercase font-normal">click to add</span>
                                                            </div>
                                                            <div className="max-h-48 overflow-y-auto">
                                                                {filteredSuggestions.map((user) => (
                                                                    <button
                                                                        key={user.id}
                                                                        type="button"
                                                                        onMouseDown={(e) => {
                                                                            e.preventDefault();
                                                                            addInvitee(user.email);
                                                                        }}
                                                                        onClick={() => addInvitee(user.email)}
                                                                        className="w-full px-3 py-2 text-left hover:bg-gray-100/80 transition-colors flex items-center justify-between gap-2 text-xs cursor-pointer group"
                                                                    >
                                                                        <div className="truncate">
                                                                            <div className="font-semibold text-title group-hover:text-primary">
                                                                                {user.name || "Student"}
                                                                            </div>
                                                                            <div className="text-[11px] text-text truncate">
                                                                                {user.email}
                                                                            </div>
                                                                        </div>
                                                                        <span className="text-primary font-bold text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                                                                            + Add
                                                                        </span>
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div className="p-3 text-xs text-center">
                                                            <div className="text-danger font-semibold flex items-center justify-center gap-1.5">
                                                                <svg className="w-3.5 h-3.5 text-danger shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                                </svg>
                                                                <span>No matching members found</span>
                                                            </div>
                                                            <div className="text-[11px] text-gray-500 mt-0.5">No registered account matches "{inviteeInput}"</div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <p className="text-[11px] text-text">
                                        Type a student's name or email to autocomplete, or press comma/Enter to add multiple emails.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="pt-6 border-t border-gray-100 flex items-center justify-end gap-3">
                            <button 
                                type="button"
                                onClick={handleReset}
                                className="px-5 py-2.5 rounded-xl font-medium text-text hover:bg-gray-100 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit"
                                disabled={submitting}
                                className="px-7 py-2.5 rounded-xl font-bold text-white bg-primary hover:bg-primary-hover shadow-lg shadow-primary/25 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                            >
                                {submitting ? "Saving..." : editingId ? "Update Session" : "Create Session"}
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </div>
    );
}
