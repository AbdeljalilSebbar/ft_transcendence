
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { createSession } from "@/app/cookies/cookies";
import { z } from "zod";

const res = NextResponse;
const UserIdSchema = z.string().trim().uuid("Invalid user session ID");
const ChatParamsSchema = z.object({
    id: z.string().trim().uuid("Invalid chat user ID"),
});

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const rawUserId = await createSession();
        const parsedSession = UserIdSchema.safeParse(rawUserId);
        if (!parsedSession.success) {
            return res.json({ error: "Invalid User Id" }, { status: 401 });
        }
        const user_id = parsedSession.data;

        const rawParams = await params;
        const parsedParams = ChatParamsSchema.safeParse(rawParams);
        if (!parsedParams.success) {
            return res.json(
                { error: parsedParams.error.issues[0]?.message || "Invalid chat ID" },
                { status: 400 }
            );
        }
        const { id } = parsedParams.data;

        const reciver = await prisma.users.findMany({
            where: { id },
            select: { firstName: true, lastName: true, avatarUrl: true, userName: true }
        });
        if (!reciver || reciver.length === 0) {
            return res.json({ error: "Conversation user not found" }, { status: 404 });
        }

        const messages = await prisma.chat_messages.findMany({
            where: {
                AND: [
                    {
                        OR: [
                            { sender_id: user_id, receiver_id: id },
                            { sender_id: id, receiver_id: user_id }
                        ]
                    },
                    {
                        OR: [
                            { status: null },
                            { status: { not: "BLOCK" } }
                        ]
                    }
                ]
            },
            orderBy: {
                created_at: 'asc',
            },
            include: {
                users_chat_messages_sender_idTousers: {
                    select: {
                        firstName: true,
                        avatarUrl: true,
                        lastName: true,
                    }
                }
            }
        });

        const connection_status = await prisma.connection.findFirst({
            where: {
                OR: [
                    { senderId: user_id, receiverId: id },
                    { senderId: id, receiverId: user_id }
                ]
            },
            select: {
                status: true
            }
        });

        const stringIdMessages = messages.map(msg => ({
            ...msg,
            id: msg.id.toString()
        }));

        return res.json({ stringIdMessages, reciver, connection_status }, { status: 200 });
    } catch (error) {
        return res.json({ error: 'error faced with session' }, { status: 500 });
    }
}