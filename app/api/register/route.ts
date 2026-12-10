import { NextRequest, NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import bcrypt from 'bcryptjs';

import { z } from "zod";

const VerifyOtpSchema = z.object({
  email: z.string().email().transform((e) => e.toLowerCase().trim()),
  code: z.string().trim().length(6, "Verification code must be 6 digits"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = VerifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { email, code } = parsed.data;

    const record = await prisma.emailVerification.findUnique({
      where: { email },
    });

    if (!record || record.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Verification code expired or not found" },
        { status: 400 }
      );
    }

    if (record.attempts >= 5) {
      await prisma.emailVerification.delete({ where: { email } });
      return NextResponse.json(
        { error: "Too many failed attempts. Please register again." },
        { status: 429 }
      );
    }

    const isValidCode = await bcrypt.compare(code, record.codeHash);
    if (!isValidCode) {
      await prisma.emailVerification.update({
        where: { email },
        data: { attempts: { increment: 1 } },
      });
      return NextResponse.json(
        { error: "Invalid verification code" },
        { status: 400 }
      );
    }

    const newUser = await prisma.users.create({
        data: {
          email: record.email,
          passwordHash: record.passwordHash,
          emailVerified: new Date(),
        },
      });

    await prisma.emailVerification.delete({
      where: { email },
    });

    return NextResponse.json(
      {
        success: true,
        user: { id: newUser.id, email: newUser.email },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}