import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { auth } from "@/auth";

export async function GET() {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }
        const userId = sessionUser.id;

         const clientData = await prisma.user.findUnique({
            where: {
                id: userId,
            },
            select: {
                id: true,
                name: true,
                firstName: true,
                lastName: true,
                userName: true,
                language: true,
                email: true,
                address: true,
                phoneNumber: true,
                country: true,
                city: true,
                age: true,
                status: true,
                institutionOrJob: true,
                avatarUrl: true,
                createdAt: true,
                profileCover: true,
                twoFauth: true,
            }
        });
        if (clientData === null) {
            return NextResponse.json(
                {
                    success: false,
                    message: "User not found"
                },
                {
                    status: 404
                }
            );
        }

        return NextResponse.json({
            clientData
        });
    } catch (error) {
        console.error("settings GET error:", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong"
        }, {
            status: 500
        });
    }
}