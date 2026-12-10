import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const session = await getSessionUser();
    const CURRENT_USER_ID = session?.id;

    if (!CURRENT_USER_ID) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { userId } = await params;

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const isOwnProfile = CURRENT_USER_ID === userId;

    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        firstName: true,
        lastName: true,
        userName: true,
        email: isOwnProfile,
        avatarUrl: true,
        institutionOrJob: true,
        bio: true,
        location: true,
        country: true,
        city: true,
        phoneNumber: isOwnProfile,
        age: isOwnProfile,
        lastSeenAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        ...user,
        first_name:
          user.firstName ||
          (user.name ? user.name.split(" ")[0] : ""),
        last_name:
          user.lastName ||
          (user.name ? user.name.split(" ").slice(1).join(" ") : ""),
        avatar_url: user.avatarUrl || "/images/profile-default.jpg",
        institution_or_job: user.institutionOrJob,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching user:", error);

    return NextResponse.json(
      { error: "Failed to fetch user" },
      { status: 500 }
    );
  }
}
