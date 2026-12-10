import { NextResponse } from "next/server";
import { ActivityAction } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { auth } from "@/auth";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const logged = await getSessionUser();
        if (!logged) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }
        const { id } = await params;
        const searchUserName = id;
        const clientData = await prisma.users.findFirst({
            where: {
                userName: searchUserName,
            },
            select: {
                id: true,
                name: true,
                firstName: true,
                lastName: true,
                userName: true,
                language: true,
                email: true,
                address: true,
                phoneNumber: true,
                country: true,
                city: true,
                age: true,
                status: true,
                institutionOrJob: true,
                avatarUrl: true,
                profileCover: true,
                createdAt: true,
            }
        });
        if (clientData === null) {
            return NextResponse.json(
                {
                    success: false,
                    message: "User not found",
                },
                {
                    status: 404,
                }
            );
        }

        const clickedLogged = logged.id === clientData.id;

        if (clickedLogged) {
            return NextResponse.json({
                success: true,
                redirect: "/profile",
            });
        };
        const clientSessions = await prisma.session.findMany({
            where: {
                hostId: clientData.id,
                isPrivate: false,
            },
            include: {
                host: {
                    select: {
                        id: true,
                        name: true,
                        firstName: true,
                        lastName: true,
                        userName: true,
                    }
                },
                reviews: {
                    select: {
                        rating: true,
                    },
                },
                _count: {
                    select: {
                        participants: true,
                    },
                },
            },
        });

        const visitedSessions = await prisma.sessionParticipant.findMany({
            where: {
                userId: clientData.id,
                session: {
                    is: {
                        isPrivate: false,
                    },
                },
            },
            select: {
                session: {
                    select: {
                        id: true,
                        title: true,
                        topic: true,
                        date: true,
                        status: true,
                        host: {
                            select: {
                                id: true,
                                userName: true,
                                firstName: true,
                                lastName: true,
                                name: true,
                            },
                        },
                        reviews: {
                            select: {
                                rating: true,
                            },
                        },
                    },
                },
            },
        });

        const clientSkills = await prisma.user_skills.findMany({
            where: {
                userId: clientData.id,
                skillStatus: "active",
            }, orderBy: {
                createdAt: "asc"
            },
            select: {
                skillName: true,
                proficiencyStars: true,
                YearsOfExperience: true,
            },
        });









        const actions = [
            ActivityAction.UPDATE_PROFILE,
            ActivityAction.CREATE_SESSION,
            ActivityAction.UPDATE_SESSION,
            ActivityAction.JOIN_SESSION,
            ActivityAction.LEAVE_SESSION,
            ActivityAction.DELETE_SESSION,
        ];

        const clientLogsData = (
            await Promise.all(
                actions.map((action) =>
                    prisma.activity_logs.findFirst({
                        where: {
                            userId: clientData.id,
                            action: action,
                        },
                        orderBy: {
                            createdAt: "desc",
                        },
                    })
                )
            )
        ).filter((log) => log !== null);

        const friendships = await prisma.connection.findMany({
            where: {
                status: {
                    notIn: ["REJECTED", "REMOVED"],
                },
                OR: [
                    { senderId: clientData.id },
                    { receiverId: clientData.id },
                ],
            },
            select: {
                id: true,
                senderId: true,
                receiverId: true,
                status: true,

                sender: {
                    select: {
                        id: true,
                        name: true,
                        firstName: true,
                        lastName: true,
                        userName: true,
                        avatarUrl: true,
                        profileCover: true,
                        institutionOrJob: true,

                        userSkills: {
                            where: {
                                skillStatus: "active",
                            },
                            orderBy: {
                                createdAt: "asc",
                            },
                            select: {
                                skillName: true,
                            },
                        },

                        sessions: {
                            select: {
                                title: true,
                                reviews: true,
                            },
                        },
                    },
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        firstName: true,
                        lastName: true,
                        userName: true,
                        avatarUrl: true,
                        profileCover: true,
                        institutionOrJob: true,

                        userSkills: {
                            where: {
                                skillStatus: "active",
                            },
                            orderBy: {
                                createdAt: "asc",
                            },
                            select: {
                                skillName: true,
                            },
                        },

                        sessions: {
                            select: {
                                title: true,
                                reviews: true,
                            },
                        },
                    },
                },
            },
        });




        const clientFriends = await Promise.all(
            friendships.map(async (friendship) => {
                const friend =
                    friendship.senderId === clientData.id
                        ? friendship.receiver
                        : friendship.sender;

                const [friendsCount, quizzesCount, userFriendship] = await Promise.all([
                    prisma.connection.count({
                        where: {
                            status: "ACCEPTED",
                            OR: [
                                { senderId: friend.id },
                                { receiverId: friend.id },
                            ],
                        },
                    }),
                    prisma.quizzes.count({
                        where: {
                            creator_id: friend.id,
                        },
                    }),
                    prisma.connection.findFirst({
                        where: {
                            OR: [
                                {
                                    senderId: logged.id,
                                    receiverId: friend.id,
                                },
                                {
                                    senderId: friend.id,
                                    receiverId: logged.id,
                                },
                            ],
                        },
                        select: {
                            status: true,
                            id: true,
                        },
                    }),
                ]);
                return {
                    ...friend,
                    friendsCount,
                    quizzesCount,
                    friendshipStatus: userFriendship?.status,
                    isOwnerFriend: logged.id === friend.id,
                };
            })
        );

        const friendship = await prisma.connection.findFirst({
            where: {
                OR: [
                    {
                        senderId: logged.id,
                        receiverId: clientData.id,
                    },
                    {
                        senderId: clientData.id,
                        receiverId: logged.id,
                    },
                ],
            },
            select: {
                status: true,
            },
        });
        const friendshipStatus = friendship?.status ?? "NONE";
        const ownerLogged = logged.id === clientData.id;
        return NextResponse.json({
            clientData,
            clientSessions,
            visitedSessions,
            clientFriends,
            clientSkills,
            clientLogsData,
            ownerLogged,
            friendshipStatus,
        });
    } catch (error) {
        console.error("❌ Database error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Database connection failed",
            },
            {
                status: 500,
            }
        );
    }
}
