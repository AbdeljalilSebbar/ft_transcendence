import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import Google from "next-auth/providers/google"
import { LoginSchema } from "./validations/auth.schema"
import bcrypt from "bcryptjs"

export const { handlers, signIn, signOut, auth, unstable_update } = NextAuth({
    trustHost: true,
    session:{strategy: "jwt"},
    providers: [
        Credentials({
            async authorize(data: any){
                    const validations = LoginSchema.safeParse(data);
                    if(validations.success)
                    {
                        const {email, password} = data;
                        if (!email || !password)
                            return null;
                        const user = await prisma.users.findUnique({where: {email: email},
                                                                    select:{passwordHash: true, id: true, email: true}});
                        if(!user)
                            return null;
                        
                        if(!user || !user.passwordHash) return null;
                      
                        const validpassword = await bcrypt.compare(password, user.passwordHash);
                        if(validpassword)
                        {
                            return {id: user.id, email: user.email};
                        }
                    }
                    return null;
            }
        }),
        Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
            allowDangerousEmailAccountLinking: true
        }),
        
    ],
    events: {
        async signIn({ user }) {
            if (user.email) {
            await prisma.users.updateMany({
                where: { email: user.email },
                data: { twoFAvalid: false },
            });
            } else if(user.id)
            {
            await prisma.users.updateMany({
                where: { id: user.id },
                data: { twoFAvalid: false },
            });
            }
        },
    },
    callbacks:{
        async signIn({ user, account, profile }) {
            if (account?.provider === "google") {
                if (!profile?.email || !profile.email_verified) {
                return false;
                }

                const googleId = account.providerAccountId;

                let dbUser = await prisma.users.findFirst({
                where: {
                    OR: [{ googleId }, { email: profile.email }],
                },
                });

                if (dbUser) {
                    if (!dbUser.googleId)
                    {
                        dbUser = await prisma.users.update({
                        where: { id: dbUser.id },
                        data: {
                            googleId,
                            emailVerified: dbUser.emailVerified ?? new Date(),
                        },
                        });
                    }
                    user.id = dbUser.id;
                    return true;
                }
                const newUser = await prisma.users.create({
                data: {
                    email: profile.email,
                    googleId,
                    firstName: profile.given_name,
                    lastName: profile.family_name,
                    avatarUrl: profile.picture,
                    emailVerified: new Date(),
                },
                });

                user.id = newUser.id;
                return true;
            }

            return true;
            }
        ,
        async jwt({token}) 
        {
            return ({sub: token.sub, ...token});
        },
        async session({session, token})
        {
                if (session.user && token.sub)
                {
                    session.user.id = token.sub;
                }
                const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
                await prisma.users.updateMany({
                    where: {
                        id: token.sub,
                        OR: [{ lastSeenAt: null }, { lastSeenAt: { lt: oneMinuteAgo } }],
                    },
                    data: {
                        lastSeenAt: new Date(),
                    },
                });
            return session;
        }
    }
})