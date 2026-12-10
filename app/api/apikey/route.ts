import { createSession } from "@/app/cookies/cookies";
import { prisma } from "@/lib/prisma";
import GetKey from "@/lib/apikey";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const res = NextResponse;
const IdDeleteSchema = z.object({
    id: z.string().trim().uuid("Invalid quiz ID"),
});

export async function GET() {
    try {
        const UserId = await createSession();
        if (!UserId)
            return res.json("User not unvailable", { status: 404 });
        const user = await prisma.users.findFirst({ where: { id: UserId } });
        if (!user)
            return res.json("User not found", { status: 404 });
        const keys = await prisma.apiKeys.findMany({
            where: { userID: UserId },
            select: {
                id: true,
                expired_date: true,
                created_at: true,
                nameKey: true,
                PrefixKey: true,
                RawKey: true,
                ValidKey: true
            }
        });
        return res.json(keys, { status: 200 });
    } catch (error) {
        return res.json("failed to get user's keys", { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const UserId = await createSession();
        if (!UserId)
            return res.json("User not unvailable", { status: 404 });
        const user = await prisma.users.findFirst({ where: { id: UserId } });
        if (!user)
            return res.json("User not found", { status: 404 });

        const body: any = await req.json();
        if (!body)
            return res.json("unvalid data sended", { status: 401 });
        const { nameKey, expired_date } = body;
        if (!nameKey || !expired_date)
            return res.json("unvalid data sended", { status: 401 });


        const { key, prefix, hashkey } = GetKey(UserId);
        const keyInserted: any = await prisma.apiKeys.create({
            data: {
                RawKey: key,
                PrefixKey: prefix,
                HashKey: hashkey,
                userID: UserId,
                nameKey: nameKey,
                expired_date: expired_date != -1 ? new Date(new Date().getTime() + (expired_date * 24) * 60 * 60 * 1000) : null,
            }
        });
        if (keyInserted)
            return res.json({ keyapi: key, prefix: prefix, id: keyInserted.id }, { status: 201 });
        else
            return res.json("error faced while generating the apiKey , try later", { status: 501 });
    } catch (error) {
        return res.json("error faced while generating the apiKey , try later", { status: 501 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const UserId = await createSession();
        if (!UserId) {
            return res.json({ error: "Unauthorized" }, { status: 401 });
        }

        let body: any;
        try {
            body = await req.json();
        } catch {
            return res.json({ error: "Invalid JSON request body" }, { status: 400 });
        }

        const parsed = IdDeleteSchema.safeParse(body);
        if (!parsed.success) {
            return res.json(
                {
                    error: "Validation failed",
                    details: parsed.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { id } = parsed.data;
        const existingKey = await prisma.apiKeys.findUnique({ where: { id } });
        if (!existingKey) {
            return res.json({ error: "API Key not found" }, { status: 404 });
        }
        if (existingKey.userID !== UserId) {
            return res.json({ error: "Forbidden: You do not own this API key" }, { status: 403 });
        }

        await prisma.apiKeys.delete({ where: { id: id } });
        return res.json({ status: 200 });
    } catch (error) {
        return res.json("error faced while proccessing the request", { status: 500 });
    }
}