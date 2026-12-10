import { prisma } from "@/lib/prisma";
import { randomInt } from "crypto";
import bcrypt from "bcryptjs";

export async function generateTFAtoken(email: string)
{
    try{

        const user = await prisma.users.findUnique({
            where:{email: email},
            select:{
            id: true
        }
        });
        if (!user)
        {
            return null;
        }

        await prisma.emailOtpChallenge.deleteMany({
            where: { userId: user.id },
        });

        const code = randomInt(100000, 1000000).toString();
        const hash_code = await bcrypt.hash(code, 10);
        const newtoken = await prisma.emailOtpChallenge.create({
            data:{
                code: hash_code,
                expiresAt: new Date(new Date().getTime() + 60 * 5 * 1000),
                userId: user.id
            }
        })
        newtoken.code = code;
        return newtoken;
    }
    catch{
        return null;
    }
}