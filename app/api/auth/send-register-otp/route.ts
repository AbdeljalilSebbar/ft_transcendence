import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendOtpverifyEmail } from "@/lib/email";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { RegisterSchema } from "@/validations/auth.schema";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration data" },
        { status: 400 }
      );
    }

    if (typeof body?.acceptedTerms !== "boolean" || !body.acceptedTerms) {
      return NextResponse.json(
        { error: "Email, password, and accepting terms are required" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const { password } = parsed.data;

    const existingUser = await prisma.users.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existingUser) {
      return NextResponse.json({ error: "Email is already in use" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const code = crypto.randomInt(100000, 999999).toString();
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.emailVerification.upsert({
      where: { email },
      update: { codeHash, passwordHash, expiresAt, attempts: 0 },
      create: { email, passwordHash, codeHash, expiresAt },
    });

    await sendOtpverifyEmail(email, code);

    return NextResponse.json({ message: "Verification code sent" }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to send verification code" }, { status: 500 });
  }
}