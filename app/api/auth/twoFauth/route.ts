import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized. Please log in first." },{ status: 401 });
    }

    const body = await req.json();
    if (typeof body?.value !== "boolean") {
      return NextResponse.json(
        { error: "Invalid value: expected a boolean" },
        { status: 400 }
      );
    }

    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: { twoFauth: true, twoFAvalid: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.twoFauth && !user.twoFAvalid) {
      return NextResponse.json(
        { error: "Please verify your 2FA code before changing 2FA settings" },
        { status: 403 });
    }

    const enable2FA = body.value;

    await prisma.users.update({
      where: { id: userId },
      data: {
        twoFauth: enable2FA,
        twoFAvalid: enable2FA,
      },
    });

    return NextResponse.json({message: enable2FA ? "2FA has been enabled" : "2FA has been disabled"},{ status: 200 });
  } catch (error) {
    console.error("Error updating 2FA setting:", error);
    return NextResponse.json({ error: "Internal Server Error" },{ status: 500 });
  }
}