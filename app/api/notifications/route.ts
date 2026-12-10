import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/app/cookies/cookies";

export async function GET() {
  try {
    const userId: any = await createSession();
    if (!userId) {
      return NextResponse.json({ notifications: [], unreadCount: 0 }, { status: 200 });
    }

    const dbNotifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 25,
    });
    const pendingConnections = await prisma.connection.findMany({
      where: {
        receiverId: userId,
        status: "PENDING",
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            institutionOrJob: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: 15,
    });
    const connectionNotifs = pendingConnections.map((conn) => {
      const senderName =
        conn.sender.name ||
        (conn.sender.firstName
          ? `${conn.sender.firstName} ${conn.sender.lastName || ""}`.trim()
          : "User");

      return {
        id: `conn_${conn.id}`,
        connectionId: conn.id,
        type: "CONNECTION_REQUEST",
        title: senderName,
        message: "sent you a connection request",
        avatar: conn.sender.avatarUrl || "/images/profile-default.jpg",
        subtitle: conn.sender.institutionOrJob || null,
        isRead: false,
        createdAt: conn.updatedAt,
        actionable: true,
        link: "/connections",
      };
    });

    const now = new Date();
    const todayStr = now.toISOString().split("T")[0]; 

    const upcomingSessions = await prisma.session.findMany({
      where: {
        status: "UPCOMING",
        date: todayStr,
        OR: [
          { hostId: userId },
          { participants: { some: { userId } } },
        ],
      },
      include: {
        host: {
          select: {
            id: true,
            name: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
      take: 10,
    });

    const reminderNotifs = [];
    for (const s of upcomingSessions) {
      if (!s.time) continue;
      const [hours, minutes] = s.time.split(":").map(Number);
      if (isNaN(hours) || isNaN(minutes)) continue;

      const sessionStart = new Date(now);
      sessionStart.setHours(hours, minutes, 0, 0);

      const diffMinutes = Math.round(
        (sessionStart.getTime() - now.getTime()) / (1000 * 60)
      );

      if (diffMinutes >= 0 && diffMinutes <= 30) {
        const isHost = s.hostId === userId;
        const timeLabel =
          diffMinutes === 0 ? "starting now" : `starts in ${diffMinutes} min`;

        reminderNotifs.push({
          id: `remind_${s.id}`,
          connectionId: null,
          type: "SESSION_REMINDER",
          title: "Session Starting Soon! (30 min)",
          message: `"${s.title}" ${timeLabel} at ${s.time}.${isHost ? " (You are the host)" : ""}`,
          avatar: s.host.avatarUrl || null,
          subtitle: s.mode === "online" ? "Online Session" : s.location || "Presentiel",
          isRead: false,
          createdAt: now,
          actionable: false,
          link: `/sessionDetails/${s.id}`,
        });
      }
    }

    const formattedDbNotifs = dbNotifications.map((n) => {
      let type = n.type as string;
      let rawMessage = n.message || "";

      if (rawMessage.startsWith("[SESSION_CREATED] ")) {
        type = "SESSION_CREATED";
        rawMessage = rawMessage.replace("[SESSION_CREATED] ", "");
      } else if (rawMessage.startsWith("[SESSION_JOINED] ")) {
        type = "SESSION_JOINED";
        rawMessage = rawMessage.replace("[SESSION_JOINED] ", "");
      } else if (rawMessage.startsWith("[SESSION_UPDATED] ")) {
        type = "SESSION_UPDATED";
        rawMessage = rawMessage.replace("[SESSION_UPDATED] ", "");
      } else if (rawMessage.startsWith("[SESSION_CANCELLED] ")) {
        type = "SESSION_CANCELLED";
        rawMessage = rawMessage.replace("[SESSION_CANCELLED] ", "");
      } else if (rawMessage.startsWith("[SESSION_REMINDER] ")) {
        type = "SESSION_REMINDER";
        rawMessage = rawMessage.replace("[SESSION_REMINDER] ", "");
      }

      let title = "Notification";
      let link = "/connections";

      if (type === "CONNECTION_ACCEPTED") {
        title = "Connection Accepted";
        link = "/connections";
      } else if (type === "SESSION_CREATED") {
        title = "New Session";
        link = "/sessions";
      } else if (type === "SESSION_JOINED") {
        title = "New Participant";
        link = "/sessions";
      } else if (type === "SESSION_UPDATED") {
        title = "Session Rescheduled";
        link = "/sessions";
      } else if (type === "SESSION_CANCELLED") {
        title = "Session Cancelled";
        link = "/sessions";
      } else if (type === "SESSION_REMINDER") {
        title = "Session Reminder";
        link = "/sessions";
      }

      return {
        id: n.id,
        connectionId: null,
        type,
        title,
        message:
          rawMessage ||
          (type === "CONNECTION_ACCEPTED"
            ? "accepted your connection request."
            : "New activity"),
        avatar: null,
        subtitle: null,
        isRead: n.isRead,
        createdAt: n.createdAt,
        actionable: false,
        link,
      };
    });

    const allNotifications = [
      ...reminderNotifs,
      ...connectionNotifs,
      ...formattedDbNotifs,
    ].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const unreadCount = allNotifications.filter((n) => !n.isRead).length;

    return NextResponse.json(
      { notifications: allNotifications, unreadCount },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching notification", error);
    return NextResponse.json(
      { error: "failed to fetch notification", notifications: [], unreadCount: 0 },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const userId: any = await createSession();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));

    if (body.all) {
      await prisma.notification.updateMany({
        where: { userId, isRead: false },
        data: { isRead: true },
      });
      return NextResponse.json({ success: true }, { status: 200 });
    }

    if (body.id && !body.id.startsWith("conn_") && !body.id.startsWith("remind_")) {
      await prisma.notification.updateMany({
        where: { id: body.id, userId },
        data: { isRead: true },
      });
      return NextResponse.json({ success: true }, { status: 200 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error updating notifications", error);
    return NextResponse.json(
      { error: "Failed to update notification" },
      { status: 500 }
    );
  }
}
