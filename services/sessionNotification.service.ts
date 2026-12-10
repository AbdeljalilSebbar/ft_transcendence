import { prisma } from "@/lib/prisma";

async function createSafeNotification(
  userId: string,
  type: string,
  message: string
) {
  try {
    await prisma.notification.create({
      data: {
        userId,
        type: type as any,
        message,
      },
    });
  } catch (err: any) {
    try {
      await prisma.notification.create({
        data: {
          userId,
          type: "CONNECTION_ACCEPTED",
          message: `[${type}] ${message}`,
        },
      });
    } catch (fallbackErr) {
      console.error("Failed to write notification:", fallbackErr);
    }
  }
}

export const sessionNotificationService = {
  async ensureColumn() {
    try {
      await prisma.$executeRawUnsafe(
        "ALTER TABLE `Notification` MODIFY COLUMN `type` VARCHAR(50) NOT NULL"
      );
    } catch {
    }
  },

  async notifySessionCreated(session: {
    id: number;
    title: string;
    hostId: string;
    date: string;
    time: string;
    isPrivate?: boolean;
    invitees?: string | null;
  }) {
    try {
      if (!session.hostId) return;
      await this.ensureColumn();

      const connections = await prisma.connection.findMany({
        where: {
          status: "ACCEPTED",
          OR: [{ senderId: session.hostId }, { receiverId: session.hostId }],
        },
      });

      const targetUserIds = new Set<string>();

      for (const c of connections) {
        const friendId = c.senderId === session.hostId ? c.receiverId : c.senderId;
        if (friendId && friendId !== session.hostId) {
          targetUserIds.add(friendId);
        }
      }
      if (session.isPrivate && session.invitees) {
        const emails = session.invitees
          .split(/[,;\s]+/)
          .map((e) => e.trim().toLowerCase())
          .filter((e) => e.includes("@"));

        if (emails.length > 0) {
          const invitedUsers = await prisma.users.findMany({
            where: { email: { in: emails } },
            select: { id: true },
          });
          for (const u of invitedUsers) {
            if (u.id !== session.hostId) {
              targetUserIds.add(u.id);
            }
          }
        }
      }

      if (targetUserIds.size === 0) return;

      const host = await prisma.users.findUnique({
        where: { id: session.hostId },
        select: { name: true, firstName: true, lastName: true, email: true },
      });

      const hostName =
        host?.name?.trim() ||
        (host?.firstName ? `${host.firstName} ${host.lastName || ""}`.trim() : null) ||
        (host?.email ? host.email.split("@")[0] : "A friend");

      for (const targetId of targetUserIds) {
        await createSafeNotification(
          targetId,
          "SESSION_CREATED",
          `${hostName} created a new session: "${session.title}" (${session.date} at ${session.time})`
        );
      }
    } catch (err) {
      console.error("Failed to notify friends of session creation:", err);
    }
  },

  async notifySessionJoined(
    sessionId: number,
    sessionTitle: string,
    hostId: string,
    participantUserId: string
  ) {
    try {
      if (!hostId || hostId === participantUserId) return;
      await this.ensureColumn();

      const user = await prisma.users.findUnique({
        where: { id: participantUserId },
        select: { name: true, firstName: true, lastName: true, email: true },
      });

      const participantName =
        user?.name?.trim() ||
        (user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : null) ||
        (user?.email ? user.email.split("@")[0] : "A participant");

      await createSafeNotification(
        hostId,
        "SESSION_JOINED",
        `${participantName} joined your session: "${sessionTitle}".`
      );
    } catch (err) {
      console.error("Failed to notify host of participant join:", err);
    }
  },

  async notifySessionRescheduled(
    sessionId: number,
    title: string,
    newDate: string,
    newTime: string,
    hostId?: string
  ) {
    try {
      await this.ensureColumn();

      const participants = await prisma.sessionParticipant.findMany({
        where: { sessionId },
        select: { userId: true },
      });

      const targetIds = participants
        .map((p) => p.userId)
        .filter((id) => id && id !== hostId);

      for (const userId of targetIds) {
        await createSafeNotification(
          userId,
          "SESSION_UPDATED",
          `Session "${title}" was rescheduled to ${newDate} at ${newTime}.`
        );
      }
    } catch (err) {
      console.error("Failed to notify participants of session update:", err);
    }
  },

  async notifySessionDeleted(
    sessionId: number,
    title: string,
    participantUserIds: string[]
  ) {
    try {
      if (!participantUserIds || participantUserIds.length === 0) return;
      await this.ensureColumn();

      for (const userId of participantUserIds) {
        await createSafeNotification(
          userId,
          "SESSION_CANCELLED",
          `Session "${title}" has been cancelled by the host.`
        );
      }
    } catch (err) {
      console.error("Failed to notify participants of session deletion:", err);
    }
  },
};
