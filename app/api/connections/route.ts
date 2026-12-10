import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Console } from "console";

const userSelect = {
  id: true,
  firstName: true,
  lastName: true,
  name: true,
  avatarUrl: true,
  profileCover: true,
  userName: true,
  institutionOrJob: true,
};

function formatUser(u: {
  id: string;
  firstName: string | null;
  lastName: string | null;
  name: string | null;
  avatarUrl: string | null;
  profileCover: string | null;
  userName: string | null;
  institutionOrJob: string | null;
} | null) {
  
  if (!u)
    return null;

  return {
    ...u,
    first_name:
      u.firstName || (u.name ? u.name.split(" ")[0] : "User"),
    last_name:
      u.lastName || (u.name ? u.name.split(" ").slice(1).join(" ") : ""),
    avatar_url: u.avatarUrl || "/images/profile-default.jpg",
    profileCover: u.profileCover || "/images/profile-banner.png",
    userName: u.userName || u.id,
    institution_or_job: u.institutionOrJob,
  };
}

export async function GET() {
  try {
    const currentUser = await getSessionUser();

    if (!currentUser?.id)
    {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const connections = await prisma.connection.findMany({
      where: {
        OR: [
          { senderId: currentUser.id },
          { receiverId: currentUser.id },
        ],
      },
      include: {
        sender: { select: userSelect },
        receiver: { select: userSelect },
      },
      orderBy: {
        id: "desc",
      },
    });

    const mappedConnections = connections.map((connection) => ({
      ...connection,
      sender: formatUser(connection.sender),
      receiver: formatUser(connection.receiver),
    }));

    return NextResponse.json(mappedConnections, { status: 200 });
  } catch (error) {
    console.error("Error fetching connections:", error);

    return NextResponse.json(
      { error: "Failed to fetch connections" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getSessionUser();

    if (!currentUser?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    let body: { receiverId?: unknown };

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const receiverId = body.receiverId;

    if (typeof receiverId !== "string" || !receiverId.trim()) {
      return NextResponse.json(
        { error: "A valid receiver ID is required" },
        { status: 400 }
      );
    }

    if (receiverId === currentUser.id) {
      return NextResponse.json(
        { error: "You cannot connect with yourself" },
        { status: 400 }
      );
    }

    const receiver = await prisma.users.findUnique({
      where: { id: receiverId },
      select: { id: true },
    });

    if (!receiver) {
      return NextResponse.json(
        { error: "Receiver not found" },
        { status: 404 }
      );
    }

    const existingConnection = await prisma.connection.findFirst({
      where: {
        OR: [
          {
            senderId: currentUser.id,
            receiverId,
          },
          {
            senderId: receiverId,
            receiverId: currentUser.id,
          },
        ],
      },
    });

      if (existingConnection)
      {
        if (existingConnection.status === "REJECTED")
        {
          const reactivatedConnection = await prisma.connection.update({
            where: { id: existingConnection.id },
            data: {
              senderId: currentUser.id,
              receiverId,
              status: "PENDING",
            },
            include: {
              sender: { select: userSelect },
              receiver: { select: userSelect },
            },
          });

          return NextResponse.json(
            {
              ...reactivatedConnection,
              sender: formatUser(reactivatedConnection.sender),
              receiver: formatUser(reactivatedConnection.receiver),
            },
            { status: 201 }
          );
      }

      return NextResponse.json(
        {
          error: "A connection request or connection already exists",
          status: existingConnection.status,
        },
        { status: 409 }
      );
    }

    const newConnection = await prisma.connection.create({
      data: {
        senderId: currentUser.id,
        receiverId,
        status: "PENDING",
      },
      include: {
        sender: { select: userSelect },
        receiver: { select: userSelect },
      },
    });

    return NextResponse.json(
      {
        ...newConnection,
        sender: formatUser(newConnection.sender),
        receiver: formatUser(newConnection.receiver),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error sending connection request:", error);

    return NextResponse.json(
      { error: "Failed to send connection request" },
      { status: 500 }
    );
  }
}
