"use server"

import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

import { prisma } from "@/lib/prisma";
import { LoginSchema } from '@/validations/auth.schema';
import { signIn } from '@/auth';
import { AuthError } from 'next-auth';
import { sendOtpEmail } from '@/lib/email';
import { generateTFAtoken } from '../../../../lib/generateTFAT';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    const validation = LoginSchema.safeParse({ email, password });
    if (!validation.success)
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const user = await prisma.users.findUnique({
      where: { email },
      select: { id: true, email: true, passwordHash: true, twoFauth: true, profileCompleted: true}
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    await signIn('credentials', { email, password, redirect: false });

    if (user.twoFauth)
    {
      const token_code = await generateTFAtoken(email);
      if(!token_code)
        return NextResponse.json({error: "failed to generate a code"}, {status: 401});
      try{
        await sendOtpEmail(email, token_code.code);
      }
      catch(error){
        return NextResponse.json({error: error}, {status: 401});
      }
    }
  
    return NextResponse.json({
      profileCompleted: user.profileCompleted,
      redirectTo: user.profileCompleted
        ? "/dashboard"
        : "/complete-info",
      twoFauth: user.twoFauth
    }, {status: 200});
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin")
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      else
        return NextResponse.json({ error: "Something went wrong" }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
