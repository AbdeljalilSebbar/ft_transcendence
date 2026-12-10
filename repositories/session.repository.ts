import { prisma } from "@/lib/prisma";
import { CreateSessionInput } from "@/validations/session.schema";

const sessionUserSelect = {
  id: true,
  name: true,
  firstName: true,
  lastName: true,
  userName: true,
  email: true,
  avatarUrl: true,
};

export const sessionRepository = {
  async findAll() {
    return await prisma.session.findMany({
      include: {
        host: {
          select: sessionUserSelect,
        },
        participants: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
        },
        reviews: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async findById(id: number) {
    return await prisma.session.findUnique({
      where: { id },
      include: {
        host: {
          select: sessionUserSelect,
        },
        participants: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
        },
        reviews: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  },

  async findByParticipant(userId: string) {
    return await prisma.session.findMany({
      where: {
        participants: {
          some: { userId },
        },
      },
      include: {
        host: {
          select: sessionUserSelect,
        },
        participants: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
        },
        reviews: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { date: "asc" },
    });
  },

  async create(data: CreateSessionInput) {
    return await prisma.session.create({
      data: {
        title: data.title,
        topic: data.topic,
        description: data.description,
        mode: data.mode,
        location: data.location,
        date: data.date,
        time: data.time,
        endTime: data.endTime || null,
        capacity: data.capacity,
        status: data.status || "UPCOMING",
        isPrivate: data.isPrivate ?? false,
        invitees: data.invitees,
        documentUrl: data.documentUrl,
        hostId: data.hostId,
      },
      include: {
        host: {
          select: sessionUserSelect,
        },
        participants: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
        },
        reviews: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
        },
      },
    });
  },

  async addParticipant(sessionId: number, userId: string) {
    return await prisma.sessionParticipant.create({
      data: {
        sessionId,
        userId,
      },
    });
  },

  async removeParticipant(sessionId: number, userId: string) {
    return await prisma.sessionParticipant.deleteMany({
      where: {
        sessionId,
        userId,
      },
    });
  },

  async addReview(sessionId: number, userId: string, rating: number, comment?: string) {
    return await prisma.sessionReview.upsert({
      where: {
        sessionId_userId: { sessionId, userId },
      },
      update: {
        rating,
        comment,
      },
      create: {
        sessionId,
        userId,
        rating,
        comment,
      },
      include: {
        user: {
          select: sessionUserSelect,
        },
      },
    });
  },

  async updateStatus(id: number, status: string) {
    return await prisma.session.update({
      where: { id },
      data: { status },
      include: {
        host: {
          select: sessionUserSelect,
        },
        participants: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
        },
        reviews: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
        },
      },
    });
  },

  async update(id: number, data: Partial<CreateSessionInput>) {
    return await prisma.session.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.topic && { topic: data.topic }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.mode && { mode: data.mode }),
        ...(data.location !== undefined && { location: data.location }),
        ...(data.date && { date: data.date }),
        ...(data.time && { time: data.time }),
        ...(data.endTime !== undefined && { endTime: data.endTime }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
        ...(data.status && { status: data.status }),
        ...(data.isPrivate !== undefined && { isPrivate: data.isPrivate }),
        ...(data.invitees !== undefined && { invitees: data.invitees }),
      },
      include: {
        host: {
          select: sessionUserSelect,
        },
        participants: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
        },
        reviews: {
          include: {
            user: {
              select: sessionUserSelect,
            },
          },
        },
      },
    });
  },

  async delete(id: number) {
    return await prisma.session.delete({
      where: { id },
    });
  },

  async findUserById(id: string) {
    return await prisma.user.findUnique({
      where: { id },
      select: sessionUserSelect,
    });
  },

  async findUsersByEmails(emails: string[]) {
    if (!emails || emails.length === 0) return [];
    return await prisma.user.findMany({
      where: {
        email: {
          in: emails,
        },
      },
      select: sessionUserSelect,
    });
  },

  async logActivity(
    userId: string,
    action: "CREATE_SESSION" | "JOIN_SESSION" | "LEAVE_SESSION" | "UPDATE_SESSION" | "DELETE_SESSION",
    description: string,
    sessionId?: number
  ) {
    try {
      return await prisma.activity_logs.create({
        data: {
          userId,
          action,
          description,
          entityType: "SESSION",
          entityId: sessionId ? String(sessionId) : null,
        },
      });
    } catch {}
  },
};
