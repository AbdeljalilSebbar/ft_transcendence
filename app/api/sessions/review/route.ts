import { NextResponse } from "next/server";
import { sessionService } from "@/services/session.service";
import { getSessionUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const authUser = await getSessionUser();
    if (!authUser?.id) {
      return NextResponse.json(
        { error: "User is not authenticated" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { sessionId, rating, comment } = body;

    if (!sessionId || !rating) {
      return NextResponse.json(
        { error: "sessionId and rating (1-5) are required" },
        { status: 400 }
      );
    }

    const review = await sessionService.addReview(
      Number(sessionId),
      authUser.id,
      Number(rating),
      comment
    );

    return NextResponse.json(review, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to submit review" },
      { status: 400 }
    );
  }
}
