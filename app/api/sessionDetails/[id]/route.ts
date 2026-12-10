import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    const { id } = await params;

    try {
        const numId = Number(id);
        if (isNaN(numId)) {
            return NextResponse.json({ success: false, message: "Invalid session id" }, { status: 400 });
        }

        const session = await prisma.session.findUnique({
            where: {
                id: numId,
                isPrivate: false,
            },
            include: {
                host: {
                    select: {
                        firstName: true,
                        lastName: true,
                        userName: true,
                    }
                },
                _count: {
                    select: {
                        participants: true,
                    }
                },
                reviews: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name:true,
                                firstName: true,
                                lastName: true,
                                userName: true,
                                avatarUrl: true,
                            }
                        },
                    },
                },
            },
        });

        if (!session) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Session not found",
                },
                {
                    status: 404,
                }
            );
        }

        const SessionDetailsId = {
            id: String(session.id),
            userName: session.host.userName,
            title: session.title,
            topic: session.topic,
            description: session.description,
            type: session.mode === "online" ? "ONLINE" : "PRESENTIEL",
            privacy: session.isPrivate ? "PRIVATE" : "PUBLIC",
            locationRoom: session.location,
            scheduledStart: new Date(`${session.date}T${session.time || "00:00"}`),
            scheduledEnd: session.endTime ? new Date(`${session.date}T${session.endTime}`) : new Date(`${session.date}T${session.time || "00:00"}`),
            status: session.status,
            host: session.host,
            invitees: session.invitees,
            documentFile: session.documentUrl,
            sessionReviwes: session.reviews,
            sessionParticipants: session._count?.participants ?? 0,
        };

        return NextResponse.json({
            success: true,
            SessionDetailsId,
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong. Please try again later.",
            },
            {
                status: 500,
            }
        );
    }
}
