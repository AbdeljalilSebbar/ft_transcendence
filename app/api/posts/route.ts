import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createPostSchema } from "@/validations/auth.schema";
import { imageProcess } from "@/lib/upload";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session)
        return NextResponse.json({error: "unauthorized", status: 401})
    const currentUserId = session?.id;

    const dbUser = currentUserId
      ? await prisma.user.findUnique({
          where: { id: currentUserId },
          select: {
            id: true,
            name: true,
            firstName: true,
            userName: true,
            avatarUrl: true,
            institutionOrJob: true,
          },
        })
      : null;

      const cursor = req.nextUrl.searchParams.get("cursor");
      const limit = 10;

    const posts = await prisma.post.findMany({
      take: limit + 1,
      ...(cursor && {
        skip: 1,
        cursor: {id: cursor}
      }),
      orderBy: [{ createdAt: "desc"},{ id: "desc" }],
      include: {
        author: {
          select: {
            lastName: true,
            firstName: true,
            userName: true,
            avatarUrl: true,
            institutionOrJob: true,
          },
        },
        _count: { select: { likes: true } },
        likes: currentUserId
          ? { where: { userId: currentUserId }, select: { userId: true } }
          : false,
        comments: {
          orderBy: { createdAt: "desc" },
          include: {
            author: {
              select: {
                lastName: true,
                firstName: true,
                userName: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    let nextCursor: string | null = null;
    if(posts.length > limit)
    {
      posts.pop();
      nextCursor = posts[posts.length - 1].id;
    }
    const formattedPosts = posts.map((post: any) => ({
      id: post.id,
      authorId: post.authorId,
      authorName: post.author.firstName + " " + post.author.lastName || "Peer",
      authorAvatar: post.author.avatarUrl || "/images/profile-default.jpg",
      authorUsername: post.author.userName || "peer",
      authorRole: post.author.institutionOrJob || "PeerLearner",
      content: post.content,
      image: post.image || undefined,
      tags: (post.tags as string[]) || [],
      createdAt: post.createdAt.toLocaleDateString(),
      likesCount: post._count.likes,
      isLiked: Array.isArray(post.likes) && post.likes.length > 0,
      comments: post.comments.map((c: any) => ({
        id: c.id,
        authorId: c.authorId,
        authorName: c.author.firstName + " " + c.author.lastName || "Peer",
        authorAvatar: c.author.avatarUrl || "/images/profile-default.jpg",
        authorUsername: c.author.userName || "peer",
        content: c.content,
        createdAt: c.createdAt.toLocaleDateString(),
      })),
    }));


    return NextResponse.json({
      currentUser: dbUser,
      posts: formattedPosts,
      nextCursor,
    });
  } catch (error) {
    console.error("error:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}



export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();

    const rawImage = formData.get("image");
    const body = {
      content: formData.get("content"),
      image: rawImage instanceof File && rawImage.size > 0 ? rawImage : undefined,
      tags: formData.getAll("tags"),
    };
  
    const parsed = createPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const parsce_image = await imageProcess(parsed.data.image || null, "posts");

    const newPost = await prisma.post.create({
      data: {
        content: parsed.data.content.trim(),
        image: parsce_image || null,
        tags: parsed.data.tags || [],
        authorId: session.id,
      },
      include: {
        author: {
          select: {
            name: true,
            firstName: true,
            userName: true,
            avatarUrl: true,
            institutionOrJob: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        id: newPost.id,
        authorId: newPost.authorId,
        authorName: newPost.author.name || newPost.author.firstName || "You",
        authorAvatar: newPost.author.avatarUrl || "/images/profile-default.jpg",
        authorUsername: newPost.author.userName || "you",
        authorRole: newPost.author.institutionOrJob || "PeerLearner",
        content: newPost.content,
        image: newPost.image || undefined,
        tags: (newPost.tags as string[]) || [],
        createdAt: "Just now",
        likesCount: 0,
        isLiked: false,
        comments: [],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("error:", error);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}