import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getSessionUser();
    const CURRENT_USER_ID = session?.id;

    if (!CURRENT_USER_ID) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";
    const email = searchParams.get("email");

    if (email) {
      const user = await prisma.users.findUnique({
        where: { email: email.trim().toLowerCase() },
        select: {
          id: true,
          name: true,
          firstName: true,
          lastName: true,
          email: true,
          avatarUrl: true,
          profileCover: true,
        },
      });

      if (user && user.id !== CURRENT_USER_ID) {
        return NextResponse.json(
          { exists: false, user: null },
          { status: 200 }
        );
      }

      return NextResponse.json(
        { exists: Boolean(user), user },
        { status: 200 }
      );
    }

    const users = await prisma.users.findMany({
      where: query
        ? {
            OR: [
              { name: { contains: query } },
              { userName: { contains: query } },
              { firstName: { contains: query } },
              { lastName: { contains: query } },
              { email: { contains: query } },
            ],
          }
        : undefined,
      select: {
        id: true,
        name: true,
        firstName: true,
        lastName: true,
        userName: true,
        email: true,
        avatarUrl: true,
        profileCover: true,
        institutionOrJob: true,
        bio: true,
        location: true,
        country: true,
        city: true,
        lastSeenAt: true,
      },
      take: query ? 20 : 500,
    });

    const mappedUsers = users.map((u) => ({
      ...u,
      first_name: u.firstName || (u.name ? u.name.split(" ")[0] : ""),
      last_name:
        u.lastName || (u.name ? u.name.split(" ").slice(1).join(" ") : ""),
      avatar_url: u.avatarUrl || "/images/profile-default.jpg",
      profileCover: u.profileCover || "/images/profile-banner.png",
      userName: u.userName || u.id,
      institution_or_job: u.institutionOrJob,
    }));

    return NextResponse.json(mappedUsers, { status: 200 });
  } catch (error) {
    console.error("Error fetching users:", error);

    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
