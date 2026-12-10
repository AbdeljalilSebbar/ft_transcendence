import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ActivityAction } from "@prisma/client"
import { getSessionUser } from "@/lib/auth";
import { auth } from "@/auth";

export async function POST(req: Request) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }
        const formData = await req.formData();
        let successMsg = "";

        const skillName = formData.get("skill") as string;

        if (skillName.length === 0 || skillName === null) {
            return NextResponse.json(
                {
                    success: false,
                    message: "An error occurred while processing the request.",
                },
                {
                    status: 400
                }
            )
        }

        const UpdatedSkill = await prisma.user_skills.update({
            where: {
                userId_skillName: {
                    userId: sessionUser.id,
                    skillName: skillName.toLowerCase(),
                },
            },
            data: {
                skillStatus: "inactive"
            }
        });
        successMsg = "Skill Removed successfully.";

        await prisma.activity_logs.create({
            data: {
                userId: sessionUser.id,
                action: ActivityAction.UPDATE_PROFILE,
                description: `Remove ${skillName} skill`,
                entityType: "SKILL",
                entityId: UpdatedSkill.id.toString(),
            }
        });

        return NextResponse.json(
            {
                success: true,
                message: successMsg,
            },
            {
                status: 200
            }
        );
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                message: "Failed to Delete skill",
            },
            {
                status: 500
            }
        )
    }
}
