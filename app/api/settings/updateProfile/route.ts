import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import path from "path";
import { mkdir, writeFile } from "fs/promises";
import { randomUUID } from "crypto";
import { UserStatusType, ActivityAction } from "@prisma/client";
import { ProfileValidationSchema } from "@/lib/utils";
import bcrypt from "bcrypt";
import { getSessionUser } from "@/lib/auth";
import { auth } from "@/auth";
import { imageProcess } from "@/lib/upload";

const DEFAULT_PROFILE_IMAGE = "/images/profile-default.jpg";
const DEFAULT_PROFILE_COVER = "/images/profile-banner.png";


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
        const eventAction = formData.get("eventAction") as string | null;

        if (eventAction === "uploadProfileImage") {
            const image = formData.get("ProfileImage") as File | null;
            if (!image || image.size === 0) {
                return NextResponse.json(
                    { success: false, title: "Profile Error", message: "No image file provided." },
                    { status: 400 }
                );
            }
            try {
                const imageUrl = await imageProcess(image, "uploads");
                if (!imageUrl) {
                    throw new Error("Could not process image file.");
                }
                await prisma.users.update({
                    where: { id: sessionUser.id },
                    data: { avatarUrl: imageUrl },
                });
                await prisma.activity_logs.create({
                    data: {
                        userId: sessionUser.id,
                        action: ActivityAction.UPDATE_PROFILE,
                        description: `Updated profile picture to ${imageUrl}`,
                        entityType: "PROFILE",
                        entityId: sessionUser.id,
                    },
                });
                return NextResponse.json({
                    success: true,
                    title: "Profile",
                    message: "Profile photo uploaded successfully.",
                    avatarUrl: imageUrl,
                });
            } catch (err) {
                return NextResponse.json(
                    {
                        success: false,
                        title: "Profile Error",
                        message: err instanceof Error ? err.message : "Profile photo upload failed.",
                    },
                    { status: 400 }
                );
            }
        }

        if (eventAction === "uploadProfileCover") {
            const coverImage = formData.get("CoverImage") as File | null;
            if (!coverImage || coverImage.size === 0) {
                return NextResponse.json(
                    { success: false, title: "Profile Error", message: "No cover file provided." },
                    { status: 400 }
                );
            }
            try {
                const coverUrl = await imageProcess(coverImage, "profileCover");
                if (!coverUrl) {
                    throw new Error("Could not process cover banner file.");
                }
                await prisma.users.update({
                    where: { id: sessionUser.id },
                    data: { profileCover: coverUrl },
                });
                await prisma.activity_logs.create({
                    data: {
                        userId: sessionUser.id,
                        action: ActivityAction.UPDATE_PROFILE,
                        description: `Updated profile cover to ${coverUrl}`,
                        entityType: "PROFILE",
                        entityId: sessionUser.id,
                    },
                });
                return NextResponse.json({
                    success: true,
                    title: "Profile",
                    message: "Profile cover uploaded successfully.",
                    profileCover: coverUrl,
                });
            } catch (err) {
                return NextResponse.json(
                    {
                        success: false,
                        title: "Profile Error",
                        message: err instanceof Error ? err.message : "Cover banner upload failed.",
                    },
                    { status: 400 }
                );
            }
        }

        let successMsg = "";
        let logMsg = "Updated profile fields: ";

        const firstName = formData.get("FirstName") as string;
        const lastName = formData.get("LastName") as string;
        const language = formData.get("Language") as string;
        const phoneNumber = formData.get("PhoneNumber") as string;
        const city = formData.get("City") as string;
        const address = formData.get("Address") as string;
        const country = formData.get("Country") as string;
        const status = formData.get("YourStatus") as UserStatusType;
        const institutionOrJob = formData.get("InstitutionJob") as string;
        const Age = Number(formData.get("Age"));

        const result = ProfileValidationSchema.safeParse({
            firstName,
            lastName,
            language,
            phoneNumber,
            city,
            address,
            country,
            status,
            institutionOrJob,
            Age,
        });
        if (!result.success) {
            return NextResponse.json(
                {
                    success: false,
                    title: "Profile Error",
                    msg: "Invalid changes check the errors",
                },
                { status: 400 }
            );
        }
    
        await prisma.$transaction(async (tx) => {
            const oldUserData = await tx.users.findUnique({
                where: {
                    id: sessionUser.id,
                },
            });

            if (oldUserData?.firstName !== firstName)
                logMsg += `first name from ${oldUserData?.firstName} to ${firstName} `;
            if (oldUserData?.lastName !== lastName)
                logMsg += `last name from ${oldUserData?.lastName} to ${lastName} `;
            if (oldUserData?.language !== language)
                logMsg += `language from ${oldUserData?.language} to ${language} `;
            if (oldUserData?.phoneNumber !== phoneNumber)
                logMsg += `phoneNumber from ${oldUserData?.phoneNumber} to ${phoneNumber} `;
            if (oldUserData?.city !== city)
                logMsg += `city from ${oldUserData?.city} to ${city} `;
            if (oldUserData?.country !== country)
                logMsg += `country from ${oldUserData?.country} to ${country} `;
            if (oldUserData?.status !== status)
                logMsg += `status from ${oldUserData?.status} to ${status} `;
            if (oldUserData?.institutionOrJob !== institutionOrJob)
                logMsg += `institutionOrJob ${oldUserData?.institutionOrJob} to ${institutionOrJob} `;
            logMsg = logMsg.trim();
            await tx.users.update({
                where: {
                    id: sessionUser.id,
                },
                data: {
                    firstName: firstName,
                    lastName: lastName,
                    age: Age,
                    language: language,
                    phoneNumber: phoneNumber,
                    city: city,
                    address: address,
                    country: country,
                    status: status,
                    institutionOrJob: institutionOrJob,
                },
            });
            successMsg = "Profile updated successfully.";

            await tx.activity_logs.create({
                data: {
                    userId: sessionUser.id,
                    action: ActivityAction.UPDATE_PROFILE,
                    description: logMsg,
                    entityType: "PROFILE",
                    entityId: sessionUser.id,
                }
            });
        });

        return NextResponse.json(
            {
                success: true,
                title: "Profile",
                message: successMsg,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                success: false,
                title: "Profile Error",
                message: error instanceof Error ? error.message : "Profile Operator Failed.",
            },
            { status: 500 }
        );
    }
}

export async function DELETE(req: Request) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }
        const userId = sessionUser.id;
        const formData = await req.formData();
        const profileAction = formData.get("eventAction") as string;
        if (profileAction === "profileImage") {
            const removeImageProfile = await prisma.users.update({
                where: {
                    id: userId,
                },
                data: {
                    avatarUrl: DEFAULT_PROFILE_IMAGE,
                }
            });
            const activiteImage = await prisma.activity_logs.create({
                data: {
                    userId: userId,
                    action: ActivityAction.UPDATE_PROFILE,
                    description: "Updated profile fields: change the profile image to default",
                    entityType: "PROFILE",
                    entityId: userId,
                }
            });
            return NextResponse.json(
                {
                    success: true,
                    title: "Profile",
                    message: "Profile Image have been deleted successfully.",
                },
                { status: 200, }
            );
        } else if (profileAction === "profileCover") {
            const removeImageProfile = await prisma.users.update({
                where: {
                    id: userId,
                },
                data: {
                    profileCover: DEFAULT_PROFILE_COVER,
                }
            });
            const activiteCover = await prisma.activity_logs.create({
                data: {
                    userId: userId,
                    action: ActivityAction.UPDATE_PROFILE,
                    description: "Updated profile fields: change the profile cover to default",
                    entityType: "PROFILE",
                    entityId: userId,
                }
            });
            return NextResponse.json(
                {
                    success: true,
                    title: "Profile",
                    message: "Profile Cover have been deleted successfully.",
                },
                { status: 200, }
            );
        } else {
            return NextResponse.json(
                {
                    success: false,
                    title: "Profile",
                    message: "Invalid action.",
                },
                { status: 400, }
            );
        }
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                success: false,
                title: "Profile Error",
                message: error instanceof Error ? error.message : "Profile Operator Failed.",
            },
            { status: 500 }
        );
    }
}
