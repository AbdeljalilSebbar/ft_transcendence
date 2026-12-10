import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { updatePostSchema} from "@/validations/auth.schema";
import { imageProcess } from "@/lib/upload";
import { getSessionUser } from "@/lib/auth";


export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: postId } = await params;

    const existingPost = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true, image: true},
    });

    if (!existingPost) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (existingPost.authorId !== session.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    
    const formData = await req.formData();
    const rawImage = formData.get("image");
    const removeImage = formData.get("removeImage") === "true";
    
    let normalizedImage: File | null | undefined = undefined;
    if (rawImage instanceof File && rawImage.size > 0) {
      normalizedImage = rawImage;
    } else if (removeImage) {
      normalizedImage = null;
    }

    const body = {
      content: String(formData.get("content") || ""),
      image: normalizedImage,
    };
    const parsed = updatePostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    let finalImageUrl: string | null = existingPost.image;

    if (parsed.data.image instanceof File) {
      const processed = await imageProcess(parsed.data.image, "posts");
      if (!processed) {
        return NextResponse.json({ error: "Invalid image file" }, { status: 400 });
      }
      finalImageUrl = processed;
    } else if (parsed.data.image === null) {
      finalImageUrl = null;
    }

    if (!parsed.data.content.trim() && !finalImageUrl) {
      return NextResponse.json({ error: "Post must contain text or an image" }, { status: 400 });
    }

    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        content: parsed.data.content,
        ...(finalImageUrl !== undefined && { image: finalImageUrl }),
        ...(parsed.data.tags && { tags: parsed.data.tags }),
      },
    });

    return NextResponse.json({
      id: updatedPost.id,
      content: updatedPost.content,
      image: updatedPost.image,
      tags: (updatedPost.tags as string[]) || [],
    });
  } catch (error) {
    console.error("error:", error);
    return NextResponse.json({ error: "Failed to update post" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: postId } = await params;

    const existingPost = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!existingPost) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (existingPost.authorId !== session.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.post.delete({
      where: { id: postId },
    });

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("error:", error);
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}