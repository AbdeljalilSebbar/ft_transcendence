'use client'
import Alert from '@/components/ui/alert';
import Skeleton from '@/components/ui/Skeleton';
import {
    Search, MoreVertical,
    Paperclip, Mic, Send,
    AlertTriangle, Eye,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from "next/navigation";
import useSWR from 'swr';
import { fetcher } from '../GetContacts';
import { useEffect, useRef, useState } from 'react';
import { useSession } from '@/hooks/useSession';
import Divider from '@/components/ui/Divider';
import * as z from "zod";
import Toast from '@/components/ui/Toast';

const ChatMsg = z.object({
    msg: z.string().trim().min(1, "message is empty").max(200, "message is to big")
});

export default function Chat() {
    const pathid = usePathname();
    const peerId = pathid.split("/")[2] || "";
    const { data, isLoading, error } = useSWR(peerId ? `/api/chat/${peerId}` : null, fetcher);
    const divRef = useRef<any>(null);
    const msgRef = useRef<any>(null);
    const searchRef = useRef<any>(null);
    const wssRef = useRef<WebSocket | null>(null);
    const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [MessagesState, SetMessagesState] = useState<any[]>([]);
    const UserId = useSession();
    const [newMsg, setnewMsg] = useState(-1);
    const [errorList, setErrorList] = useState(false);
    const [wsError, setWsError] = useState('');
    const [startSr, setstartSr] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
    const [searchNotice, setSearchNotice] = useState('');
    const [cnvStatus, setCnvStatus] = useState('');
    const [revealedWarningIds, setRevealedWarningIds] = useState<Record<string, boolean>>({});
    const refMessages = useRef<(any)[]>([]);
    const [registered, setRegistered] = useState(false);

    useEffect(() => {
        divRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [MessagesState]);

    useEffect(() => {
        if (data && typeof data !== "string" && !data.error) {
            SetMessagesState(Array.isArray(data.stringIdMessages) ? data.stringIdMessages : []);
            setCnvStatus(data.connection_status?.status ?? '');
        }
    }, [data]);

    useEffect(() => {
        if (!UserId || !peerId)
            return;

        let isDisposed = false;
        let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
        let activeSocket: WebSocket | null = null;

        const connect = () => {
            if (isDisposed) return;
            const wsPtr = window.location.protocol === 'https:' ? 'wss' : 'ws';
            const wss = new WebSocket(`${wsPtr}://${window.location.host}/ws`);
            activeSocket = wss;
            wssRef.current = wss;

            wss.onopen = () => {
                if (isDisposed) {
                    wss.close();
                    return;
                }
                setWsError('');
                wss.send(JSON.stringify({ type: "register", sessionUserId: UserId }));
                if (registered)
                    wss.send(JSON.stringify({ type: 'update to read', payload: { send_id: peerId, reciver_id: UserId } }));
            };

            wss.onmessage = (e) => {
                let NewMsg: any;
                try {
                    NewMsg = JSON.parse(e.data);
                } catch {
                    return;
                }

                if (NewMsg.type === "registered") {
                    setRegistered(true);
                    return;
                }
                if (NewMsg.type === "error") {
                    setWsError(typeof NewMsg.message === "string" ? NewMsg.message : "WebSocket error");
                    return;
                }
                if (NewMsg.type === "msg blocked") {
                    if (NewMsg.clientTempId) {
                        SetMessagesState((prev) => prev.filter((m) => m.id !== NewMsg.clientTempId));
                    }
                    setWsError(typeof NewMsg.message === "string" ? NewMsg.message : "Message blocked by moderation");
                    return;
                }
                if (NewMsg.type === "read Msg") {
                    if (!NewMsg.sender_id || NewMsg.sender_id === peerId) {
                        SetMessagesState(prev => prev.map(msg =>
                            msg.sender_id === peerId
                                ? { ...msg, is_read: true }
                                : msg
                        ));
                    }
                    return;
                }

                if (NewMsg.type === "send Msg") {
                    const isFromPeer = NewMsg.sender_id === peerId;
                    const isMyOtherTabMsg = NewMsg.sender_id === UserId && NewMsg.reciver_id === peerId;
                    if (isFromPeer || isMyOtherTabMsg) {
                        SetMessagesState((prev) => {
                            if (NewMsg.clientTempId && prev.some((m) => m.id === NewMsg.clientTempId)) {
                                return prev.map((m) => (m.id === NewMsg.clientTempId ? NewMsg : m));
                            }
                            if (NewMsg.id && prev.some((m) => m.id != null && String(m.id) === String(NewMsg.id))) {
                                return prev;
                            }
                            return [...prev, NewMsg];
                        });
                    }
                }
            };

            wss.onerror = () => {
                if (!isDisposed) {
                    setWsError("Connection interrupted. Reconnecting...");
                    setRegistered(false);
                }
            };

            wss.onclose = () => {
                if (wssRef.current === wss) {
                    wssRef.current = null;
                }
                setRegistered(false);
                if (!isDisposed) {
                    reconnectTimer = setTimeout(connect, 2000);
                }
            };
        };

        connect();

        return () => {
            isDisposed = true;
            if (reconnectTimer) {
                clearTimeout(reconnectTimer);
            }
            if (activeSocket) {
                if (activeSocket.readyState === WebSocket.OPEN) {
                    activeSocket.close();
                } else if (activeSocket.readyState === WebSocket.CONNECTING) {
                    activeSocket.onopen = () => activeSocket?.close();
                    activeSocket.onmessage = null;
                    activeSocket.onerror = null;
                    activeSocket.onclose = null;
                }
            }
            if (wssRef.current === activeSocket) {
                wssRef.current = null;
            }
        };
    }, [UserId, peerId]);

    useEffect(() => {
        return () => {
            if (highlightTimeoutRef.current) {
                clearTimeout(highlightTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const reciverID = peerId;

        const hasUnread = MessagesState.some(
            msg => msg.sender_id === reciverID && !msg.is_read
        );
        if (hasUnread) {
            const unreadMsg = MessagesState.findIndex(msg => msg.sender_id === reciverID && !msg.is_read);
            setnewMsg(unreadMsg);
            const timer = setTimeout(() => {
                SetMessagesState(prev => prev.map(msg =>
                    msg.sender_id === reciverID ? { ...msg, is_read: true } : msg
                ));

                if (wssRef.current && wssRef.current.readyState === WebSocket.OPEN && UserId) {
                    wssRef.current.send(JSON.stringify({ type: 'update to read', payload: { send_id: reciverID, reciver_id: UserId } }));
                }
                setnewMsg(-1);
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [MessagesState, UserId, peerId]);

    if (isLoading)
        return <Skeleton />;

    const isMissingOrError =
        Boolean(error) ||
        !data ||
        typeof data === "string" ||
        Boolean(data?.error) ||
        !Array.isArray(data?.reciver) ||
        data.reciver.length === 0;

    if (isMissingOrError) {
        const errorText =
            (typeof data === "string" ? data : data?.error) ||
            error?.message ||
            "Conversation not found";
        return (
            <div className="flex flex-col items-center justify-center h-full gap-4 p-8 text-center bg-gray-50/40">
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 max-w-md w-full space-y-3">
                    <h2 className="text-lg font-bold text-title">Conversation Unavailable</h2>
                    <p className="text-sm text-secondary">{errorText}</p>
                    <Link
                        href="/chat"
                        className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-medium transition-colors"
                    >
                        Back to Messages
                    </Link>
                </div>
            </div>
        );
    }

    const Handelsendmsg = (e: any) => {
        e.preventDefault();
        const msg = msgRef.current?.value ?? '';
        const MsgParse = ChatMsg.safeParse({ msg });
        if (!MsgParse.success) {
            setErrorList(true);
            return;
        }
        if (!wssRef.current || wssRef.current.readyState !== WebSocket.OPEN || !UserId) {
            setWsError("Chat socket is connecting, please try again in a moment.");
            return;
        }

        const trimmedMsg = MsgParse.data.msg;
        const datemsg = new Date().toISOString();
        const clientTempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        wssRef.current.send(JSON.stringify({
            type: "Create msg",
            payload: { Msg: trimmedMsg, send_id: UserId, reciver_id: peerId, clientTempId }
        }));
        SetMessagesState((prev) => [
            ...prev,
            { id: clientTempId, message_text: trimmedMsg, sender_id: UserId, created_at: datemsg, is_read: false, status: "ALLOW" }
        ]);

        if (msgRef.current) {
            msgRef.current.value = '';
        }
    };

    const HandelSearchMsg = () => {
        const nextOpen = !startSr;
        setstartSr(nextOpen);
        if (!nextOpen) {
            setSearchQuery('');
            setHighlightedIndex(null);
            setSearchNotice('');
        }
    };

    const SearchEnter = (e: any) => {
        if (e.key === 'Enter') {
            const searchMsg = searchRef.current?.value?.trim() || '';
            if (!searchMsg) {
                setHighlightedIndex(null);
                setSearchQuery('');
                setSearchNotice('');
                return;
            }
            const needle = searchMsg.toLowerCase();
            const matchIndices = MessagesState.reduce<number[]>((acc, msg, index) => {
                if (typeof msg.message_text === 'string' && msg.message_text.toLowerCase().includes(needle)) {
                    acc.push(index);
                }
                return acc;
            }, []);

            if (matchIndices.length === 0) {
                setHighlightedIndex(null);
                setSearchNotice(`No messages matching "${searchMsg}"`);
                return;
            }

            setSearchNotice('');
            setSearchQuery(searchMsg);
            const currentPos = highlightedIndex !== null ? matchIndices.indexOf(highlightedIndex) : -1;
            const nextMatchIndex = currentPos >= 0
                ? matchIndices[(currentPos + 1) % matchIndices.length]
                : matchIndices[0];

            setHighlightedIndex(nextMatchIndex);
            refMessages.current[nextMatchIndex]?.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            if (highlightTimeoutRef.current) {
                clearTimeout(highlightTimeoutRef.current);
            }
            highlightTimeoutRef.current = setTimeout(() => {
                setHighlightedIndex(null);
            }, 3500);
        }
    };

    const renderHighlightedText = (text: string, isHighlighted: boolean) => {
        if (!isHighlighted || !searchQuery) return text;
        const lowerText = text.toLowerCase();
        const lowerQuery = searchQuery.toLowerCase();
        const idx = lowerText.indexOf(lowerQuery);
        if (idx === -1) return text;
        return (
            <>
                {text.slice(0, idx)}
                <mark className="bg-amber-300 text-gray-900 rounded px-0.5">{text.slice(idx, idx + searchQuery.length)}</mark>
                {text.slice(idx + searchQuery.length)}
            </>
        );
    };

    const receiver = data.reciver[0];
    const receiverFullName = [receiver?.firstName, receiver?.lastName].filter(Boolean).join(" ") || receiver?.firstName || "User";
    let date_sp = "";
    return (
        <>
            {wsError ? <Toast title='Invalid message' message={wsError} status="danger" position="top-right" /> : null}
            <div className="flex flex-col h-full min-h-0 overflow-hidden bg-white">


                <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 bg-white border-b border-gray-100 shadow-2xs z-10">
                    <Link className={`items-center gap-3 min-w-0 ${startSr ? 'hidden sm:flex' : 'flex'} group`} href={`/profile/${receiver?.userName}`} >
                        <div className="relative shrink-0">
                            <img
                                src={`${receiver?.avatarUrl ?? '/default_profile.png'}`}
                                alt={receiverFullName}
                                className="w-10 h-10 rounded-full object-cover ring-2 ring-gray-100 group-hover:ring-primary/40 transition-all"
                            />
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-sm sm:text-base font-semibold text-title truncate group-hover:text-primary transition-colors">
                                {receiverFullName}
                            </h2>
                            <p className="text-xs text-secondary truncate">
                                {receiver?.userName ? `@${receiver.userName}` : 'View profile'}
                            </p>
                        </div>
                    </Link>

                    <div className="flex items-center gap-2 text-secondary shrink-0">
                        {startSr && (
                            <div className="flex items-center gap-2">
                                <input
                                    ref={searchRef}
                                    maxLength={200}
                                    type="text"
                                    placeholder="Search in chat..."
                                    className="border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/15 rounded-xl px-3 py-1.5 flex-1 bg-gray-50/80 text-xs sm:text-sm text-title focus:outline-none transition-all"
                                    onChange={() => setSearchNotice('')}
                                    onKeyDown={SearchEnter}
                                />
                                {searchNotice && (
                                    <span className="text-[11px] font-medium text-danger bg-danger/10 px-2 py-0.5 rounded-md whitespace-nowrap">
                                        {searchNotice}
                                    </span>
                                )}
                            </div>
                        )}
                        <button
                            onClick={HandelSearchMsg}
                            className={`p-2 rounded-xl transition-colors ${startSr
                                    ? 'bg-primary/10 text-primary'
                                    : 'hover:bg-gray-100 text-secondary hover:text-title'
                                }`}
                            title="Search messages"
                        >
                            <Search className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-3.5 bg-gray-50/40">
                    {MessagesState?.length > 0 ? (
                        <>
                            {MessagesState.map((msg: any, index: number) => {
                                const isMe = msg.sender_id == UserId;
                                const isHighlighted = highlightedIndex === index;
                                const msgKey = String(msg.id ?? index);
                                const isWarning = String(msg.status ?? '').toUpperCase() === 'WARNING';
                                const isRevealed = Boolean(revealedWarningIds[msgKey]);

                                let flag = 0;
                                const parsedDate = new Date(msg.created_at);
                                const datemsg = Number.isNaN(parsedDate.getTime())
                                    ? ""
                                    : parsedDate.toLocaleString("sv-SE", { timeZone: "Africa/Casablanca", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
                                if (datemsg && date_sp < datemsg.slice(0, 10)) {
                                    date_sp = datemsg.slice(0, 10);
                                    flag = 1;
                                }
                                return (
                                    <div key={msg.id ?? index}>
                                        {flag ? (
                                            <div className="my-3">
                                                <Divider dividerColor="border-gray-200" label={date_sp} textColor="text-secondary" />
                                            </div>
                                        ) : null}
                                        {newMsg == index ? (
                                            <div className="my-3">
                                                <Divider dividerColor="border-primary" label={"New messages"} textColor="text-primary" />
                                            </div>
                                        ) : null}
                                        <div
                                            className={`flex ${isMe ? 'justify-end' : 'justify-start'} py-0.5 transition-all duration-300 ${isHighlighted ? 'bg-amber-100/60 rounded-xl px-1' : ''
                                                }`}
                                        >
                                            {!isMe && (
                                                <img
                                                    src={`${msg.users_chat_messages_sender_idTousers?.avatarUrl ?? receiver?.avatarUrl ?? '/default_profile.png'}`}
                                                    alt="Avatar"
                                                    className="w-7 h-7 rounded-full mr-2 self-end mb-1 shrink-0 object-cover ring-1 ring-gray-200"
                                                />
                                            )}
                                            <div
                                                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[85%] sm:max-w-[72%]`}
                                                ref={(ele) => { refMessages.current[index] = ele }}
                                            >
                                                {isWarning && !isRevealed ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setRevealedWarningIds((prev) => ({
                                                                ...prev,
                                                                [msgKey]: true,
                                                            }))
                                                        }
                                                        title="Flagged message — click to reveal"
                                                        aria-label="Reveal warning message"
                                                        className={`px-3.5 py-2.5 text-xs shadow-xs rounded-2xl transition-all duration-200 cursor-pointer select-none bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700/80 inline-flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-amber-400 ${isMe ? 'rounded-br-xs' : 'rounded-bl-xs'
                                                            } ${isHighlighted ? 'ring-2 ring-amber-400 ring-offset-2 scale-[1.01]' : 'hover:shadow-md'
                                                            }`}
                                                    >
                                                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                                        <span className="font-medium tracking-wide">
                                                            Warning message hidden · Click to reveal
                                                        </span>
                                                        <Eye className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                                                    </button>
                                                ) : (
                                                    <div
                                                        className={`min-w-0 max-w-full px-4 py-2.5 text-sm shadow-2xs wrap-anywhere whitespace-normal rounded-2xl transition-all duration-200 
                                                            ${isHighlighted
                                                                ? isMe
                                                                    ? 'bg-primary text-white rounded-br-xs ring-2 ring-amber-400 ring-offset-2 scale-[1.01]'
                                                                    : 'bg-amber-50 text-title border border-amber-300 rounded-bl-xs ring-2 ring-amber-400 ring-offset-2 scale-[1.01]'
                                                                : isMe
                                                                    ? 'bg-primary text-white rounded-br-xs'
                                                                    : msg.is_read
                                                                        ? 'bg-white text-title border border-gray-100 rounded-bl-xs'
                                                                        : 'bg-gray-100 text-title border border-gray-200/80 rounded-bl-xs'
                                                            }`}
                                                    >
                                                        {renderHighlightedText(String(msg.message_text ?? ''), isHighlighted)}
                                                        {isWarning && (
                                                            <span className={`mt-1.5 flex items-center gap-1 text-[10px] font-semibold ${isMe ? 'text-amber-200' : 'text-amber-600'
                                                                }`}>
                                                                <AlertTriangle className="w-3 h-3 shrink-0" />
                                                                <span>Flagged content</span>
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-1 mt-1 px-1">
                                                    <span className="text-[10px] text-secondary">
                                                        {datemsg.slice(11)}
                                                    </span>
                                                </div>
                                            </div>

                                        </div>

                                    </div>
                                );
                            })}

                            <div ref={divRef}></div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-3 py-16 text-center">
                            <img src="/no-messages.png" alt="No messages" className="object-contain max-h-44 mx-auto opacity-80" />
                            <div className="space-y-1">
                                <p className="text-title text-sm font-semibold">No messages yet</p>
                                <p className="text-secondary text-xs">Say hello and start the conversation! 👋</p>
                            </div>
                        </div>
                    )}
                </div>

                {cnvStatus === "ACCEPTED" ? (
                    <div className="shrink-0 px-3 sm:px-6 py-3 bg-white border-t border-gray-100">
                        <div className={`flex items-center gap-2 bg-gray-50/80 border rounded-2xl px-3 sm:px-4 py-1.5 sm:py-2 transition-all ${errorList
                                ? 'border-danger ring-1 ring-danger'
                                : 'border-gray-200 focus-within:border-primary focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/15'
                            }`}>
                            <input
                                ref={msgRef}
                                maxLength={200}
                                type="text"
                                placeholder="Type a message..."
                                className="flex-1 min-w-0 bg-transparent text-sm text-title placeholder:text-secondary/70 focus:outline-none py-1"
                                onFocus={() => setErrorList(false)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        Handelsendmsg(e);
                                    }
                                }}
                            />

                            <div className="flex items-center gap-2 text-secondary shrink-0">
                                <button
                                    onClick={Handelsendmsg}
                                    className="bg-primary hover:bg-primary-hover active:scale-95 text-white px-3 sm:px-4 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold transition-all shadow-sm shadow-primary/20"
                                    title="Send message"
                                >
                                    <span className="hidden sm:inline">Send</span>
                                    <Send className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="shrink-0 mx-4 sm:mx-6 my-3 bg-gray-50 border border-gray-200/80 rounded-2xl text-center p-3.5">
                        <p className="text-title text-sm font-semibold">Messaging is locked</p>
                        <p className="text-xs text-secondary mt-0.5">
                            You must connect with this user and have an accepted invitation before messaging.
                        </p>
                    </div>
                )}
            </div>
        </>
    );
}

