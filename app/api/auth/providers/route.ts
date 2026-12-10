import { auth, signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST() {
    try {
        const url = await signIn("google", { 
            redirectTo: "/dashboard",
            redirect: false 
        });
        return NextResponse.json({ url });
    } catch (error) {
        return NextResponse.json({ error: "Sign in initialization failed" }, { status: 500 });
    }
}