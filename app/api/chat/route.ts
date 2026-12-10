import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { createSession } from "@/app/cookies/cookies";
import { z } from "zod";

const res = NextResponse;
const UserIdSchema = z.string().trim().uuid("Invalid user session ID");

export async function GET() {
    try {
        const rawUserId = await createSession();
        const parsedUser = UserIdSchema.safeParse(rawUserId);
        if (!parsedUser.success) {
            return res.json({ error: "Invalid User Id" }, { status: 401 });
        }
        const UserId = parsedUser.data;

        const chats = await prisma.users.findMany({
            where: {
                id: { not: UserId },
                OR: [
                    {
                        chat_messages_chat_messages_receiver_idTousers: {
                            some: {
                                sender_id: UserId
                            }
                        }
                    },
                    {
                        chat_messages_chat_messages_sender_idTousers: {
                            some: {
                                receiver_id: UserId
                            }
                        }
                    }
                ],
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                avatarUrl: true,
                lastSeenAt: true
            },
            distinct: ['id']
        });
        return res.json(chats, { status: 200 });
    } catch (error: any) {
        return res.json({ error: "facing error getting chats" }, { status: 500 });
    }
}