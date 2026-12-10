import { prisma } from "@/lib/prisma";
import { AuthError } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { generateTFAtoken } from "../../../../lib/generateTFAT";
import { sendOtpEmail } from "@/lib/email";
import { auth } from "@/auth";
import { verifyOtpSchema } from "@/validations/auth.schema";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json(
        { error: "Please log in first" },
        { status: 401 }
      );
    }

    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        twoFauth: true,
        twoFAvalid: true,
        profileCompleted: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.twoFauth) {
      return NextResponse.json({ error: "2FA is not enabled for this account" },{ status: 403 });
    }

    if (user.twoFAvalid) {
      return NextResponse.json({ error: "2FA already verified" },{ status: 403 });
    }

    const { code } = await req.json();

    const parscing_code = verifyOtpSchema.safeParse({code});
    if (!parscing_code.success) {
      return NextResponse.json({ error: "Invalid verification code" },{ status: 400 });
    }

    const twofadata = await prisma.emailOtpChallenge.findFirst({
      where: { userId: user.id },
      select: {
        id: true,
        code: true,
        expiresAt: true,
        attempts: true,
      },
    });

    if (!twofadata) {
      return NextResponse.json({ error: "No active 2FA challenge. Please log in again." },{ status: 400 });
    }

    if (twofadata.expiresAt < new Date()) {
      await prisma.emailOtpChallenge.deleteMany({
        where: { userId: user.id },
      });
      return NextResponse.json(
        { error: "Verification code expired. Please log in again." }, { status: 400 }
      );
    }

    const isCodeValid = await bcrypt.compare(parscing_code.data.code, twofadata.code);

    if (!isCodeValid) {
      const newAttempts = twofadata.attempts + 1;

      if (newAttempts >= 5) {
        await prisma.emailOtpChallenge.deleteMany({
          where: { id: twofadata.id },
        });

        const newToken = await generateTFAtoken(user.email);

        if (!newToken) {
          return NextResponse.json(
            { error: "Too many failed attempts. Please wait a minute and log in again." },{ status: 429 });
        }

        await sendOtpEmail(user.email, newToken.code);

        return NextResponse.json(
          { error: "Too many failed attempts. A new code has been sent to your email." },{ status: 429 }
        );
      }

      await prisma.emailOtpChallenge.update({
        where: { id: twofadata.id },
        data: { attempts: newAttempts },
      });

      return NextResponse.json(
        { error: `Incorrect code. ${5 - newAttempts} attempts remaining.` },{ status: 400 }
      );
    }

    await prisma.emailOtpChallenge.deleteMany({
      where: { userId: user.id },
    });

    await prisma.users.update({
      where: { id: user.id },
      data: { twoFAvalid: true },
    });

    const redirectTo = user.profileCompleted ? "/dashboard" : "/complete-info";
    return NextResponse.json({ redirectTo }, { status: 200 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: "Authentication error" }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}