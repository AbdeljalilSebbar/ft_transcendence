import { auth } from '@/auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from './lib/prisma';
import { generateTFAtoken } from './lib/generateTFAT';
import { sendOtpEmail } from './lib/email';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';


const rateLimt = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(3, '3600 s')
});

export default auth(async (request: any) => {
  const { nextUrl } = request;
  const path = nextUrl.pathname;
  if (path.startsWith("/api/publicQuiz")) {
    const ip = request.ip || request.headers.get('x-forwarded-for') || '127.0.0.1';
    const { success } = await rateLimt.limit(ip);
    if (!success)
      return NextResponse.json("you hit the limit request", { status: 429 });
    return NextResponse.next();
  }


  const session =
    request.auth?.user?.id;

  let islogin: boolean = false;
  let iscompleteprofileinfo: boolean = false;
  let userTwoFA: boolean = false;
  let twoFactorVerified: boolean = false;

  if (session) {
    const user = await prisma.users.findUnique({
      where: { id: session },
      select: { id: true, profileCompleted: true, twoFauth: true, twoFAvalid: true },
    });
    islogin = Boolean(user);
    if (user && !user.profileCompleted) {
      iscompleteprofileinfo = true;
    }
    twoFactorVerified = Boolean(user?.twoFAvalid);
    userTwoFA = Boolean(user?.twoFauth);
  }

  if (userTwoFA && !twoFactorVerified && islogin) {

    if (path === '/verify-2fa') {
      return NextResponse.next();
    }
    const data = await prisma.users.findUnique({
      where: { id: session },
      select: { email: true, id: true },
    });
    if (!data) {
      return NextResponse.json({ error: "user not found" }, { status: 401 });
    }
    const twofatable = await prisma.emailOtpChallenge.findFirst({
      where: { userId: data.id },
      select: { expiresAt: true },
    });
    if (!twofatable || twofatable?.expiresAt < new Date()) {
      const token_code = await generateTFAtoken(data.email);
      if (!token_code) {
        return NextResponse.json({ error: "failed to generate a code" }, { status: 401 });
      }
      try {
        await sendOtpEmail(data.email, token_code.code);
      }
      catch (error) {
        return NextResponse.json({ error: error }, { status: 401 });
      }
    }
    return NextResponse.redirect(
      new URL(`/verify-2fa?challengeId=${encodeURIComponent(data.email)}`, nextUrl)
    );
  }

  if (iscompleteprofileinfo && islogin) {
    if (path === '/complete-info') {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL('/complete-info', nextUrl));
  }
  if (!iscompleteprofileinfo && islogin && path === '/complete-info') {
    return NextResponse.redirect(new URL('/dashboard', nextUrl));
  }

  if (
    (path === "/login" ||
      path === "/register" ||
      path.startsWith('/verify-2fa') ||
      path === '/') &&
    islogin
  ) {
    return NextResponse.redirect(new URL('/dashboard', nextUrl));
  }

  if (
    (path === '/dashboard' ||
      path.startsWith('/chat') ||
      path.startsWith('/connections') ||
      path === '/settings' ||
      path.startsWith('/sessions') ||
      path.startsWith('/quizzes') ||
      path.startsWith('/profile') ||
      path === '/complete-info' ||
      path.startsWith('/ApiKey') ||
      path.startsWith('/api/private-images') ||
      path.startsWith('/sessionDetails')
    ) &&
    !islogin
  ) {
    return NextResponse.redirect(new URL('/login', nextUrl));
  }
});



export const config = {
  matcher: [
    '/api/publicQuiz/:path*',
    '/login',
    '/register',
    '/dashboard',
    '/sessions/:path*',
    '/sessions',
    '/settings/:path*',
    '/settings',
    '/chat/:path*',
    '/chat',
    '/connections/:path*',
    '/connections',
    '/quizzes/:path*',
    '/quizzes',
    '/verify-2fa',
    '/profile/:path*',
    '/profile',
    '/complete-info',
    '/api/private-images/:path*',
    '/ApiKey/:path*',
    '/api/sessionDetails/:path*',
    '/sessionDetails/:path*'
  ],
};