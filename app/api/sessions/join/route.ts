import { NextResponse } from "next/server";
import { sessionService } from "@/services/session.service";
import { getSessionUser } from "@/lib/auth";
import { createSession } from "@/app/cookies/cookies";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let { sessionId, userId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 }
      );
    }

    const cookieUserId = await createSession();
    const authUser = await getSessionUser();
    const currentUserId = cookieUserId || authUser?.id;

    if (!currentUserId) {
      return NextResponse.json(
        { error: "User is not authenticated" },
        { status: 401 }
      );
    }

    if (userId && userId !== currentUserId) {
      return NextResponse.json(
        { error: "Forbidden: Cannot join on behalf of another user" },
        { status: 403 }
      );
    }
    userId = currentUserId;

    const participant = await sessionService.joinSession(
      Number(sessionId),
      String(userId)
    );

    return NextResponse.json(participant, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to join session" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const authUser = await getSessionUser();
    if (!authUser?.id) {
      return NextResponse.json(
        { error: "User is not authenticated" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const targetUserId = searchParams.get("userId") || authUser.id;

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 }
      );
    }

    const session = await sessionService.getSessionById(Number(sessionId));
    if (targetUserId !== authUser.id && session.hostId !== authUser.id) {
      return NextResponse.json(
        { error: "Only the session host or participant can remove participant" },
        { status: 403 }
      );
    }

    await sessionService.leaveSession(Number(sessionId), String(targetUserId));
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to leave session" },
      { status: 400 }
    );
  }
}
