"use client";

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { Connection, User } from "@/app/(main)/connections/types";
import { useSession } from "@/hooks/useSession";

interface ConnectionsContextType {
	connections: Connection[];
	suggestions: User[];
	allUsers: User[];
	loading: boolean;
	currentUserId: string | null;
	handleAccept: (connectionId: string) => void;
	handleRejectOrDelete: (connectionId: string) => void;
	handleConnect: (targetUser: User) => void;
}

const ConnectionsContext = createContext<ConnectionsContextType | undefined>(undefined);

export function ConnectionsProvider({ children }: { children: ReactNode }) {
	const CURRENT_USER_ID: any = useSession();
	const [connections, setConnections] = useState<Connection[]>([]);
	const [suggestions, setSuggestions] = useState<User[]>([]);
	const [allUsers, setAllUsers] = useState<User[]>([]);
	const [loading, setLoading] = useState<boolean>(true);

	const wsRef = useRef<WebSocket | null>(null);

	useEffect(() => {
		if (!CURRENT_USER_ID) {
			setLoading(false);
			return;
		}

		async function loadData() {
			try {
				setLoading(true);
				const [connRes, suggRes, usersRes] = await Promise.all([
					fetch("/api/connections"),
					fetch("/api/suggestions"),
					fetch("/api/users"),
				]);

				if (!connRes.ok || !suggRes.ok || !usersRes.ok) {
					throw new Error("Failed to fetch network data");
				}

				const connData = connRes.ok ? await connRes.json() : [];
				const suggData = suggRes.ok ? await suggRes.json() : [];
				const usersData = usersRes.ok ? await usersRes.json() : [];

				setConnections(Array.isArray(connData) ? connData : []);
				setSuggestions(Array.isArray(suggData) ? suggData : []);
				setAllUsers(Array.isArray(usersData) ? usersData : []);
			} catch (err) {
				console.error(err);
			} finally {
				setLoading(false);
			}
		}

		loadData();
	}, [CURRENT_USER_ID]);

	useEffect(() => {
		if (!CURRENT_USER_ID)
			return;

		const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
		const socket = new WebSocket(`${protocol}//${window.location.host}/ws`);
		wsRef.current = socket;

		socket.onopen = () => {
			socket.send(
				JSON.stringify({ type: "register", sessionId: CURRENT_USER_ID })
			);
		};

		socket.onmessage = (event) => {
			const msg = JSON.parse(event.data);

			if (msg.type === "connection_update") {
				const { action, data } = msg.payload;
				if (action === "NEW_INVITE") {
					setConnections((prev) => {
						const exists = prev.some((c) => c.id === data.id);
						if (exists) {
							return prev.map((c) => {
								if (c.id === data.id) return data;
								return c;
							});
						}
						return [...prev, data];
					});
				} else if (action === "ACCEPTED") {
					setConnections((prev) =>
						prev.map((c) => (c.id === data.id ? { ...c, status: "ACCEPTED" } : c))
					);
				} else if (action === "REMOVED") {
					setConnections((prev) => prev.filter((c) => c.id !== data.id));
				}
			}
		};

		return () => {
			socket.close();
			wsRef.current = null;
		};
	}, [CURRENT_USER_ID]);

	const handleAccept = async (connectionId: string) => {
		try {
			const res = await fetch(`/api/connections/${connectionId}`, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ action: "ACCEPT" }),
			});

			if (res.ok) {
				setConnections((prev) =>
					prev.map((c) =>
						c.id === connectionId ? { ...c, status: "ACCEPTED" } : c
					)
				);

				const connectionToAccept = connections.find((c) => c.id === connectionId);

				if (connectionToAccept && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
					wsRef.current.send(
						JSON.stringify({
							type: "connection_action",
							payload: {
								senderId: CURRENT_USER_ID,
								receiverId: connectionToAccept.senderId,
								action: "ACCEPTED",
								connectionData: { id: connectionId },
							},
						})
					);
				}
			}
		} catch (err) {
			console.error("Failed to accept connection:", err);
		}
	};

	const handleRejectOrDelete = async (connectionId: string) => {
		try {
			const connectionToRemove = connections.find((c) => c.id === connectionId);
			
			if (!connectionToRemove)
					return;

			const res = await fetch(`/api/connections/${connectionId}`, {
				method: "DELETE",
			});

			if (res.ok) {
				setConnections((prev) => prev.filter((c) => c.id !== connectionId));

				if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
					const otherUserId =
						connectionToRemove.senderId === CURRENT_USER_ID
							? connectionToRemove.receiverId
							: connectionToRemove.senderId;

					wsRef.current.send(
						JSON.stringify({
							type: "connection_action",
							payload: {
								senderId: CURRENT_USER_ID,
								receiverId: otherUserId,
								action: "REMOVED",
								connectionData: { id: connectionId },
							},
						})
					);
				}
			}
		} catch (err) {
			console.error("Failed to remove connection:", err);
		}
	};

	const handleConnect = async (targetUser: User) => {
		try {
			const res = await fetch("/api/connections", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ receiverId: targetUser.id }),
			});

			if (res.ok) {
				const newConnection = await res.json();

				setConnections((prev) => {
					const exists = prev.some((c) => c.id === newConnection.id);
					return exists ? prev.map((c) => (c.id === newConnection.id ? newConnection : c)) : [...prev, newConnection];
				});

				setSuggestions((prev) => prev.filter((u) => u.id !== targetUser.id));

				if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
					wsRef.current.send(
						JSON.stringify({
							type: "connection_action",
							payload: {
								senderId: CURRENT_USER_ID,
								receiverId: targetUser.id,
								action: "NEW_INVITE",
								connectionData: newConnection,
							},
						})
					);
				}
			}
		} catch (err) {
			console.error("Failed to send connection request:", err);
		}
	};

	return (
		<ConnectionsContext.Provider
			value={{
				connections,
				suggestions,
				allUsers,
				loading,
				currentUserId: CURRENT_USER_ID,
				handleAccept,
				handleRejectOrDelete,
				handleConnect,
			}}
		>
			{children}
		</ConnectionsContext.Provider>
	);
}

export function useConnections() {
	const context = useContext(ConnectionsContext);
	if (!context) {
		throw new Error(
			"useConnections must be used inside a <ConnectionsProvider>"
		);
	}
	return context;
}