import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const queryUserId = await getSessionUser();

    if (queryUserId) {
      const user = await prisma.users.findUnique({
        where: { id: queryUserId.id },
        select: {
          id: true,
          name: true,
          firstName: true,
          lastName: true,
          userName: true,
          email: true,
          avatarUrl: true,
          status: true,
          institutionOrJob: true,
        },
      });
      if (user) {
        const displayName =
          user.name ||
          (user.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : user.userName || "User");
        return NextResponse.json(
          {
            user: {
              ...user,
              name: displayName,
              avatarUrl: user.avatarUrl || "/images/profile-default.jpg",
            },
          },
          { status: 200 }
        );
      }
    }

    const sessionUser = await getSessionUser();
    if (sessionUser) {
      return NextResponse.json({ user: sessionUser }, { status: 200 });
    }

    const session = await getSessionUser();
    const fallbackUser = session
      ? {
          ...session,
          avatarUrl: (session as any).avatarUrl || "/images/profile-default.jpg",
        }
      : null;

    return NextResponse.json({ user: fallbackUser }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to get authenticated user" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.users.findUnique({
      where: { id: sessionUser.id },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, user }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to get user" },
      { status: 500 }
    );
  }
}