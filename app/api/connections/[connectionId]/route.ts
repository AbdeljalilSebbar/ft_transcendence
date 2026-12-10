import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ connectionId: string }> }) {
  try {
	const currentUser = await getSessionUser();

	if (!currentUser?.id) {
		return NextResponse.json(
			{ error: "Unauthorized" },
			{ status: 401 }
		);
	}

	const { connectionId } = await params;
	const body = await req.json();
	const normalizedAction = body.action?.toUpperCase();

	if (normalizedAction !== "ACCEPT") {
	  return NextResponse.json(
		{ error: "Invalid action" },
		{ status: 400 }
	  );
	}

	const existingConn = await prisma.connection.findUnique({
	  where: { id: connectionId },
	});

	if (!existingConn) {
	  return NextResponse.json(
		{ error: "Connection not found" },
		{ status: 404 }
	  );
	}

	if (existingConn.receiverId !== currentUser.id) {
	  return NextResponse.json(
		{ error: "Forbidden: You cannot accept this request" },
		{ status: 403 }
	  );
	}

	if (existingConn.status !== "PENDING") {
	  return NextResponse.json(
		{ error: "Connection is not pending" },
		{ status: 409 }
	  );
	}

	const updatedConnection = await prisma.$transaction(async (tx) => {
	  const connection = await tx.connection.update({
		where: { id: connectionId },
		data: { status: "ACCEPTED" },
		include: {
		  sender: true,
		  receiver: true,
		},
	  });

	  await tx.notification.create({
		data: {
		  userId: existingConn.senderId,
		  type: "CONNECTION_ACCEPTED",
		  message: "accepted your connection request.",
		},
	  });

	  return connection;
	});

	return NextResponse.json(updatedConnection, { status: 200 });

  } catch (error) {
	console.error("Error updating connection:", error);

	return NextResponse.json(
	  { error: "Failed to update connection" },
	  { status: 500 }
	);
  }
}

export async function DELETE(req: NextRequest,{ params }: { params: Promise<{ connectionId: string }> })
{
  try {
    const currentUser = await getSessionUser();

    if (!currentUser?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { connectionId } = await params;

    const existingConn = await prisma.connection.findUnique({
      where: { id: connectionId },
    });

    if (!existingConn) {
      return NextResponse.json(
        { error: "Connection not found" },
        { status: 404 }
      );
    }
    if (
      existingConn.senderId !== currentUser.id &&
      existingConn.receiverId !== currentUser.id
    ) {
      return NextResponse.json(
        { error: "Forbidden: You are not part of this connection" },
        { status: 403 }
      );
    }
    if (
      existingConn.status !== "PENDING" &&
      existingConn.status !== "ACCEPTED"
    ) {
      return NextResponse.json(
        { error: "This connection has already been rejected or removed" },
        { status: 409 }
      );
    }

    await prisma.connection.update({
      where: { id: connectionId },
      data: {
        status: "REJECTED",
      },
    });

    const actionLabel =
      existingConn.status === "ACCEPTED" ? "removed" : "rejected";

    return NextResponse.json(
      { message: `Connection ${actionLabel} successfully` },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating connection status:", error);
    return NextResponse.json(
      { error: "Failed to update connection status" },
      { status: 500 }
    );
  }
}
