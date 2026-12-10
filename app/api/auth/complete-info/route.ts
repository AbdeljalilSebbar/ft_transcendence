import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formSchema } from "@/validations/auth.schema";
import type { formdata } from "@/app/(auth)/complete-info/page";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized user" }, { status: 401 });
    }

    const data_check = await prisma.users.findUnique({
      where: { id: userId },
      select: {
        profileCompleted: true,
        twoFauth: true,
        twoFAvalid: true,
      },
    });

    if (!data_check) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (data_check.twoFauth && !data_check.twoFAvalid) {
      return NextResponse.json(
        { error: "Please verify 2FA first" },{ status: 403 }
      );
    }
    if (data_check.profileCompleted) {
      return NextResponse.json(
        { error: "Profile already completed" },{ status: 403 }
      );
    }


    const data: formdata = await req.json();
    const parse = formSchema.safeParse(data);

    if (!parse.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const existingUser = await prisma.users.findUnique({
      where: { userName: parse.data.uname },
    });

    if (existingUser && existingUser.id !== userId) {
      return NextResponse.json({ error: "USERNAME_TAKEN" }, { status: 400 });
    }

    
    await prisma.users.update({
      where: { id: userId },
      data: {
        name: parse.data.fname + " " + parse.data.lname,
        firstName: parse.data.fname,
        lastName: parse.data.lname,
        userName: parse.data.uname,
        language: parse.data.language,
        address: parse.data.address,
        phoneNumber: parse.data.phoneNumber,
        country: parse.data.country,
        city: parse.data.city,
        institutionOrJob: parse.data.institutionOrJob,
        age: Number(parse.data.age),
        status: parse.data.status,
        bio: parse.data.bio,
        location: `${parse.data.country}, ${parse.data.city}`,
        profileCompleted: true,
      },
    });

    return NextResponse.json(
      { success: true, message: "Profile completed successfully", redirectTo: "/dashboard" }, { status: 200 }
    );
  } catch (error: any) {
    console.error("Error in complete-info route:", error);
    return NextResponse.json(
      { error: "Failed to complete profile" },{ status: 500 }
    );
  }
}
