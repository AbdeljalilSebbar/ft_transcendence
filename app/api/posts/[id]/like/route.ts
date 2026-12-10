import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { getSessionUser } from "@/lib/auth";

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
    const userId = session.id;

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json(
        { error: "Post not found" }, { status: 404 }
      );
    }

    const existing = await prisma.postLike.findUnique({
      where: {
        postId_userId: { postId, userId },
      },
    });

    if (existing) {
      await prisma.postLike.delete({
        where: { postId_userId: { postId, userId } },
      });
      return NextResponse.json({ liked: false });
    }

    await prisma.postLike.create({
      data: { postId, userId },
    });
    return NextResponse.json({ liked: true });
  } catch (error) {
    console.error("error:", error);
    return NextResponse.json({ error: "Failed to toggle like" }, { status: 500 });
  }
}