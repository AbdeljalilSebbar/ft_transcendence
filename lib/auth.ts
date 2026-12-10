
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export interface SessionUser {
  id: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  userName?: string | null;
  email: string;
  avatarUrl?: string | null;
  status?: string | null;
  institutionOrJob?: string | null;
}

const userSelect = {
  id: true,
  name: true,
  firstName: true,
  lastName: true,
  userName: true,
  email: true,
  avatarUrl: true,
  status: true,
  institutionOrJob: true,
};

function formatSessionUser(user: any): SessionUser {
  const displayName =
    user.name ||
    (user.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : user.userName || "User");

  return {
    id: user.id,
    name: displayName,
    firstName: user.firstName ?? null,
    lastName: user.lastName ?? null,
    userName: user.userName ?? null,
    email: user.email,
    avatarUrl: user.avatarUrl || "/images/profile-default.jpg",
    status: user.status ?? null,
    institutionOrJob: user.institutionOrJob ?? null,
  };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const nextAuthSession = await auth();
    if(!nextAuthSession)
      return null;
      const user = await prisma.users.findUnique({
        where: { id: nextAuthSession.user.id },
        select: {profileCompleted: true, twoFAvalid: true, twoFauth: true, ...userSelect},
      });
      if(!user)
        return null;
      if(!user.profileCompleted || (!user.twoFAvalid && user.twoFauth))
        return null;
      return formatSessionUser(user);
  } catch {
    return null;
  }
}