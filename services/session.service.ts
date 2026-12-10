import { sessionRepository } from "@/repositories/session.repository";
import { CreateSessionInput, validateSessionInput } from "@/validations/session.schema";
import { sessionNotificationService } from "@/services/sessionNotification.service";

export const sessionService = {
  async getAllSessions(currentUser?: { id: string; email: string } | null) {
    const sessions = await sessionRepository.findAll();

    if (!currentUser) {
      return sessions.filter((session: any) => !session.isPrivate);
    }

    return sessions.map((session: any) => {
      if (!session.isPrivate) return session;

      const isHost = session.hostId === currentUser.id;
      const isParticipant = session.participants?.some((p: any) => p.userId === currentUser.id);
      const isInvited = session.invitees
        ?.split(",")
        .map((e: string) => e.trim().toLowerCase())
        .includes(currentUser.email.toLowerCase());

      if (isHost || isParticipant || isInvited) {
        return session;
      }

      return {
        ...session,
        location: null,
        documentUrl: null,
        invitees: null,
      };
    });
  },

  async getSessionById(id: number) {
    const session = await sessionRepository.findById(id);
    if (!session) {
      throw new Error("Session not found");
    }
    return session;
  },

  async getMyUpcomingSessions(userId: string) {
    return await sessionRepository.findByParticipant(userId);
  },

  async validateInvitees(inviteesStr?: string | null, hostId?: string, capacity?: number | null) {
    if (!inviteesStr || !inviteesStr.trim()) return;
    const emails = inviteesStr
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (emails.length === 0) return;

    if (capacity && emails.length > capacity) {
      throw new Error(
        `Cannot invite ${emails.length} members. The session capacity is limited to ${capacity} participant(s).`
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    for (const email of emails) {
      if (!emailRegex.test(email)) {
        throw new Error(`Invalid email format: "${email}"`);
      }
    }

    if (hostId) {
      const hostUser = await sessionRepository.findUserById(hostId);
      if (hostUser && emails.includes(hostUser.email.toLowerCase())) {
        throw new Error("You cannot invite yourself: you are the host of this session.");
      }
    }

    const foundUsers = await sessionRepository.findUsersByEmails(emails);
    const foundEmailSet = new Set(foundUsers.map((u) => u.email.toLowerCase()));

    const missingEmails = emails.filter((email) => !foundEmailSet.has(email));
    if (missingEmails.length > 0) {
      throw new Error(
        `The following email(s) are not registered members: ${missingEmails.join(", ")}. Only active platform members can be invited.`
      );
    }
  },

  async createSession(data: CreateSessionInput) {
    const validation = validateSessionInput(data);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }
    if (data.isPrivate && data.invitees) {
      await this.validateInvitees(data.invitees, data.hostId, data.capacity);
    }
    const created = await sessionRepository.create(data);

    await sessionNotificationService.notifySessionCreated({
      id: created.id,
      title: created.title,
      hostId: created.hostId,
      date: created.date,
      time: created.time,
      isPrivate: created.isPrivate,
      invitees: created.invitees,
    });

    await sessionRepository.logActivity(created.hostId, "CREATE_SESSION", created.title, created.id);

    return created;
  },

  async joinSession(sessionId: number, userId: string) {
    const session = await sessionRepository.findById(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    if (session.hostId === userId) {
      throw new Error("You are the host of this session and already registered.");
    }

    if (session.capacity && session.participants.length >= session.capacity) {
      throw new Error("This session has reached its maximum capacity of participants.");
    }

    const alreadyJoined = session.participants.some(
      (participant: any) => participant.userId === userId
    );
    if (alreadyJoined) {
      throw new Error("You have already confirmed your registration for this session.");
    }

    if (session.isPrivate) {
      const user = await sessionRepository.findUserById(userId);
      if (!user) {
        throw new Error("User not found");
      }

      const invitedEmails = session.invitees
        ? session.invitees.split(",").map((e) => e.trim().toLowerCase())
        : [];

      if (!invitedEmails.includes(user.email.toLowerCase())) {
        throw new Error("This is a private session. You must be invited by the host to join.");
      }
    }

    const participant = await sessionRepository.addParticipant(sessionId, userId);

    await sessionNotificationService.notifySessionJoined(
      sessionId,
      session.title,
      session.hostId,
      userId
    );

    await sessionRepository.logActivity(userId, "JOIN_SESSION", session.title, sessionId);

    return participant;
  },

  async leaveSession(sessionId: number, userId: string) {
    const session = await sessionRepository.findById(sessionId);
    const result = await sessionRepository.removeParticipant(sessionId, userId);
    if (session) {
      await sessionRepository.logActivity(userId, "LEAVE_SESSION", session.title, sessionId);
    }
    return result;
  },

  async updateSession(id: number, data: Partial<CreateSessionInput>) {
    const session = await sessionRepository.findById(id);
    if (!session) {
      throw new Error("Session not found");
    }
    const isPrivate = data.isPrivate !== undefined ? data.isPrivate : session.isPrivate;
    const invitees = data.invitees !== undefined ? data.invitees : session.invitees;
    const capacity = data.capacity !== undefined ? data.capacity : session.capacity;
    const hostId = session.hostId;
    if (isPrivate && invitees) {
      await this.validateInvitees(invitees, hostId, capacity);
    }
    const updated = await sessionRepository.update(id, data);

    const isRescheduled =
      (data.date && data.date !== session.date) ||
      (data.time && data.time !== session.time) ||
      (data.location && data.location !== session.location);

    if (isRescheduled) {
      await sessionNotificationService.notifySessionRescheduled(
        id,
        updated.title,
        updated.date,
        updated.time,
        session.hostId
      );
    }

    await sessionRepository.logActivity(session.hostId, "UPDATE_SESSION", updated.title, id);

    return updated;
  },

  async updateStatus(sessionId: number, status: string, hostUserId?: string) {
    const session = await sessionRepository.findById(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }
    if (hostUserId && session.hostId !== hostUserId) {
      throw new Error("Only the session host can change session status");
    }
    if (!["UPCOMING", "COMPLETED", "CANCELLED"].includes(status)) {
      throw new Error("Invalid status");
    }
    const updated = await sessionRepository.updateStatus(sessionId, status);

    if (status === "CANCELLED") {
      const participantIds = session.participants?.map((p: any) => p.userId) || [];
      await sessionNotificationService.notifySessionDeleted(
        sessionId,
        session.title,
        participantIds
      );
    }

    await sessionRepository.logActivity(hostUserId || session.hostId, "UPDATE_SESSION", session.title, sessionId);

    return updated;
  },

  async addReview(sessionId: number, userId: string, rating: number, comment?: string) {
    const session = await sessionRepository.findById(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }
    if (session.status !== "COMPLETED") {
      throw new Error("Feedback can only be submitted after the host marks the session as finished");
    }
    if (session.hostId === userId) {
      throw new Error("Hosts cannot submit feedback on their own session");
    }
    const isParticipant = session.participants?.some((p: any) => p.userId === userId);
    if (!isParticipant) {
      throw new Error("Only registered participants who attended this session can submit feedback");
    }
    if (rating < 1 || rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }
    return await sessionRepository.addReview(sessionId, userId, rating, comment);
  },

  async deleteSession(id: number) {
    const session = await sessionRepository.findById(id);
    if (!session) {
      throw new Error("Session not found");
    }

    const participantIds = session.participants?.map((p: any) => p.userId) || [];
    const deleted = await sessionRepository.delete(id);

    await sessionNotificationService.notifySessionDeleted(
      id,
      session.title,
      participantIds
    );

    await sessionRepository.logActivity(session.hostId, "DELETE_SESSION", session.title, id);

    return deleted;
  },
};

