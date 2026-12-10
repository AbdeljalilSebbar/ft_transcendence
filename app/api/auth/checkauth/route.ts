import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { authenticated: false, id: null, user: null },
      { status: 200 }
    );
  }
  return NextResponse.json(
    { authenticated: true, id: sessionUser.id, user: sessionUser },
    { status: 200 }
  );
}
