import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { getSessionUser } from "@/lib/auth";

const commentSchema = z.object({
  content: z.string().trim().min(1).max(1000),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: postId } = await params;
    const body = await req.json();
    const parsed = commentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid comment" }, { status: 400 });
    }

    const comment = await prisma.postComment.create({
      data: {
        content: parsed.data.content,
        postId,
        authorId: session.id,
      },
      include: {
        author: {
          select: {
            name: true,
            firstName: true,
            userName: true,
            avatarUrl: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        id: comment.id,
        authorId: comment.authorId,
        authorName: comment.author.name || comment.author.firstName || "You",
        authorAvatar: comment.author.avatarUrl || "/images/profile-default.jpg",
        authorUsername: comment.author.userName || "you",
        content: comment.content,
        createdAt: "Just now",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Endpoint error:", error);
    return NextResponse.json({ error: "Failed to add comment" }, { status: 500 });
  }
}