import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ActivityAction } from "@prisma/client";
import { SkillValidationSchema } from "@/lib/utils";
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

        const skillName = formData.get("skillName") as string;
        const yearsExperience = formData.get("yearsExp")?.toString();
        const skillRate = formData.get("skillRate")?.toString();

        const rate = Number(skillRate);
        const years = Number(yearsExperience);

        const validInputsData = SkillValidationSchema.safeParse({skillName, years, rate });
        if (!validInputsData.success) {
            return NextResponse.json(
                {
                    success: false,
                    title: "Skill Error",
                    msg: "Invalid skill, try again"
                },
                { status: 400 }
            );
        }

        const normalizeSkill = (skill: string) => {
            return skill
                .toLowerCase()
                .replace(/[-\s]/g, "");
        };

        const checkDoublicateClientSkill = await prisma.user_skills.findUnique({
            where: {
                userId_skillName: {
                    userId: sessionUser.id,
                    skillName: normalizeSkill(skillName.toLowerCase()),
                },
                skillStatus: "active"
            }
        });

        if (checkDoublicateClientSkill) {
            return NextResponse.json(
                {
                    success: false,
                    title: "Skill Error",
                    message: "Invalid skill: duplicate skill is not allowed",
                },
                { status: 400 }
            );
        }

        const AddNewSkill = await prisma.user_skills.upsert({
            where: {
                userId_skillName: {
                    userId: sessionUser.id,
                    skillName: skillName.toLowerCase(),
                },
            },

            update: {
                proficiencyStars: rate,
                YearsOfExperience: years,
                skillStatus: "active",
            },

            create: {
                skillName: skillName.toLowerCase(),
                proficiencyStars: rate,
                YearsOfExperience: years,
                skillStatus: "active",

                user: {
                    connect: {
                        id: sessionUser.id,
                    },
                },
            },
        });
        successMsg = "Skill add successfully.";

        await prisma.activity_logs.create({
            data: {
                userId: sessionUser.id,
                action: ActivityAction.UPDATE_PROFILE,
                description: `Added ${skillName} skill.`,
                entityType: "SKILL",
                entityId: AddNewSkill.id.toString(),
            }
        });
        return NextResponse.json(
            {
                success: true,
                title: "Skill",
                message: successMsg,
            },
            {
                status: 200
            }
        )
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                title: "Skill Error",
                message: "Failed to create skill",
            },
            {
                status: 500
            }
        )
    }
}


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
        const clientSkills = await prisma.user_skills.findMany({
            where: {
                userId: userId,
                skillStatus: "active",
            },
            orderBy: {
                createdAt: 'asc'
            },
            select: {
                skillName: true,
                proficiencyStars: true,
                YearsOfExperience: true,
            }
        });
        return NextResponse.json({
            clientSkills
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