import { NextResponse } from "next/server";
import { sessionService } from "@/services/session.service";
import { getSessionUser } from "@/lib/auth";
import { createSession } from "@/app/cookies/cookies";
import { parseMeetingLink, validateSessionInput } from "@/validations/session.schema";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function GET(request: Request) {
  try {
    const authUser = await getSessionUser();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (userId) {
      if (!authUser || authUser.id !== userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const mySessions = await sessionService.getMyUpcomingSessions(userId);
      return NextResponse.json(mySessions, { status: 200 });
    }

    const sessions = await sessionService.getAllSessions(authUser);
    return NextResponse.json(sessions, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch sessions" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let data: any = {};
    let documentUrl: string | undefined = undefined;
    let uploadFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      data = {
        title: formData.get("title") as string,
        topic: formData.get("topic") as string,
        description: formData.get("description") as string,
        mode: formData.get("mode") as "online" | "presentiel",
        location: formData.get("location") as string,
        date: formData.get("date") as string,
        time: formData.get("time") as string,
        endTime: (formData.get("endTime") as string) || undefined,
        capacity: formData.get("capacity") ? Number(formData.get("capacity")) : null,
        isPrivate: formData.get("isPrivate") === "true",
        invitees: formData.get("invitees") as string,
        hostId: (formData.get("hostId") as string) || (await getSessionUser())?.id || "",
      };

      uploadFile = formData.get("file") as File | null;
    } else {
      data = await request.json();
      documentUrl = data.documentUrl;
    }

    const cookieUserId = await createSession();
    const authUser = await getSessionUser();
    const resolvedHostId = cookieUserId || authUser?.id;

    if (!resolvedHostId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sessionData = {
      title: data.title,
      topic: data.topic,
      description: data.description ? String(data.description).trim() : "",
      mode: data.mode,
      location: parseMeetingLink(data.location, data.mode),
      date: data.date,
      time: data.time,
      endTime: data.endTime || null,
      capacity: data.capacity ? Number(data.capacity) : null,
      isPrivate: Boolean(data.isPrivate),
      invitees: data.invitees || "",
      documentUrl: documentUrl || data.documentUrl || null,
      hostId: resolvedHostId,
    };

    const validation = validateSessionInput(sessionData);
    if (!validation.isValid) {
      return NextResponse.json({ error: validation.error || "Invalid session data" }, { status: 400 });
    }

    if (uploadFile && uploadFile.size > 0 && typeof uploadFile.arrayBuffer === "function") {
      const allowedExtensions = [".pdf", ".doc", ".docx"];
      const fileExt = path.extname(uploadFile.name).toLowerCase();

      if (!allowedExtensions.includes(fileExt)) {
        return NextResponse.json(
          { error: "Only PDF, DOC, and DOCX files are allowed." },
          { status: 400 }
        );
      }

      if (uploadFile.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: "File size exceeds 10MB limit." },
          { status: 400 }
        );
      }

      const bytes = await uploadFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const safeName = `${Date.now()}-${uploadFile.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads/sessionUploads");
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, safeName), buffer);
      sessionData.documentUrl = `/uploads/sessionUploads/${safeName}`;
    }

    const newSession = await sessionService.createSession(sessionData);
    return NextResponse.json(newSession, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create session" },
      { status: 400 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const authUser = await getSessionUser();
    if (!authUser?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Session id is required" },
        { status: 400 }
      );
    }

    const session = await sessionService.getSessionById(Number(id));
    if (session.hostId !== authUser.id) {
      return NextResponse.json(
        { error: "Only the session host can edit this session" },
        { status: 403 }
      );
    }

    const updatedSession = await sessionService.updateSession(Number(id), {
      ...data,
      location: data.location !== undefined ? parseMeetingLink(data.location, data.mode || "online") : undefined,
      endTime: data.endTime !== undefined ? data.endTime : undefined,
      capacity: data.capacity ? Number(data.capacity) : null,
      isPrivate: Boolean(data.isPrivate),
    });

    return NextResponse.json(updatedSession, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update session" },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const authUser = await getSessionUser();
    if (!authUser?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: "id and status are required" },
        { status: 400 }
      );
    }

    const updated = await sessionService.updateStatus(
      Number(id),
      status,
      authUser.id
    );
    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update session status" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const authUser = await getSessionUser();
    if (!authUser?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Session id is required" },
        { status: 400 }
      );
    }

    const session = await sessionService.getSessionById(Number(id));
    if (session.hostId !== authUser.id) {
      return NextResponse.json(
        { error: "Only the session host can delete this session" },
        { status: 403 }
      );
    }

    await sessionService.deleteSession(Number(id));
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete session" },
      { status: 400 }
    );
  }
}