import { auth, signOut } from "@/auth";
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const session = await auth();
    if (session?.user?.id) {
      await prisma.users.updateMany({
        where: { id: session.user.id },
        data: {
          isOnline: false,
        },
      });
    }

    try {
      await signOut({ redirect: false, redirectTo: "/" });
    } catch (error) {
      console.error("Logout error:", error);
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const cookieStore = await cookies();
    cookieStore.delete('session_id');

    return NextResponse.json({ success: true }, { status: 200 });
  } 
  catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json({ success: true }, { status: 200 });
  }
}
