import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSessionUser();
    const CURRENT_USER_ID = session?.id;

    if (!CURRENT_USER_ID) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentUser = await prisma.users.findUnique({
      where: { id: CURRENT_USER_ID },
      select: { location: true, bio: true },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const locationKeywords = currentUser.location
      ? currentUser.location
          .split(",")
          .map((loc) => loc.trim())
          .filter(Boolean)
      : [];

    const locationFilters = locationKeywords.map((loc) => ({
      location: { contains: loc },
    }));

    const bioKeywords = currentUser.bio
      ? currentUser.bio
          .toLowerCase()
          .replace(/[^\w\s]/g, "")
          .split(/\s+/)
          .filter((word) => word.length > 4)
      : [];

    const bioFilters = bioKeywords.map((word) => ({
      bio: { contains: word },
    }));

    const existingConnections = await prisma.connection.findMany({
      where: {
        OR: [{ senderId: CURRENT_USER_ID }, { receiverId: CURRENT_USER_ID }],
      },
      select: { senderId: true, receiverId: true },
    });

    const excludedUserIds = new Set<string>([CURRENT_USER_ID]);
    existingConnections.forEach((conn) => {
      excludedUserIds.add(conn.senderId);
      excludedUserIds.add(conn.receiverId);
    });

    const userSelect = {
      id: true,
      firstName: true,
      lastName: true,
      userName: true,
      name: true,
      location: true,
      avatarUrl: true,
      profileCover: true,
      bio: true,
      lastSeenAt: true,
    };

    const suggestions = await prisma.users.findMany({
      where: {
        id: { notIn: Array.from(excludedUserIds) },
        ...(locationFilters.length > 0 || bioFilters.length > 0
          ? { OR: [...locationFilters, ...bioFilters] }
          : {}),
      },
      select: userSelect,
      take: 10,
    });

    if (suggestions.length < 5) {
      const fallbackExcludedIds = new Set([
        ...Array.from(excludedUserIds),
        ...suggestions.map((s) => s.id),
      ]);

      const fallbackSuggestions = await prisma.users.findMany({
        where: {
          id: { notIn: Array.from(fallbackExcludedIds) },
        },
        select: userSelect,
        take: 10 - suggestions.length,
      });

      suggestions.push(...fallbackSuggestions);
    }

    const mappedSuggestions = suggestions.map((u) => ({
      ...u,
      first_name: u.firstName || (u.name ? u.name.split(" ")[0] : "User"),
      last_name:
        u.lastName || (u.name ? u.name.split(" ").slice(1).join(" ") : ""),
      avatar_url: u.avatarUrl || "/images/profile-default.jpg",
      profileCover: u.profileCover || "/images/profile-banner.png",
      userName: u.userName || u.id,
    }));

    return NextResponse.json(mappedSuggestions, { status: 200 });
  } catch (error: any) {
    console.error("suggestions error:", error);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
