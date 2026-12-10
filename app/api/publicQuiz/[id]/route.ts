import { NextRequest, NextResponse } from "next/server";
import { getApiKey } from "@/services/quiz.service";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { calculatingScore } from "@/lib/quiz_calculator";

const res = NextResponse;

const PublicQuizIdSchema = z.object({
    id: z.string().trim().uuid("Invalid quiz ID"),
});

const PublicQuizAnswerBodySchema = z.object({
    answers: z
        .record(
            z.string().trim().min(1),
            z.union([z.string().trim().min(1), z.array(z.string().trim().min(1)).min(1)])
        )
        .refine((obj) => Object.keys(obj).length > 0, "answers cannot be empty"),
});


export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const key = await getApiKey(req);
        if (!key)
            return res.json("Invalid API key if you didn't create one in site before you should create one first to use the public api", { status: 401 });

        const rawParams = await params;
        const parsedParams = PublicQuizIdSchema.safeParse(rawParams);
        if (!parsedParams.success)
            return res.json({ error: parsedParams.error.issues[0]?.message || "Invalid quiz ID" }, { status: 400 });

        const { id } = parsedParams.data;
        const quiz = await prisma.quizzes.findFirst({
            where: {
                AND: [
                    { id: id },
                    { deleted: 0 }
                ]
            },
            select: {
                id: true,
                QuizTitle: true,
                questions_payload: true,
                created_at: true,
                ai_feedback: true,
            }
        });
        if (!quiz)
            return res.json({ error: "Quiz not found" }, { status: 404 });
        return res.json(quiz, { status: 200 });
    } catch (error) {
        return res.json({ message: "error faced while getting the quiz", details: "if you get any error that can't be handled by your side report it please" }, { status: 500 });
    }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const key = await getApiKey(req);
        if (!key)
            return res.json("Invalid API key if you didn't create one in site before you should create one first to use the public api", { status: 401 });

        const rawParams = await params;
        const parsedParams = PublicQuizIdSchema.safeParse(rawParams);
        if (!parsedParams.success)
            return res.json({ error: parsedParams.error.issues[0]?.message || "Invalid quiz ID" }, { status: 400 });
        const { id } = parsedParams.data;

        let body: unknown;
        try {
            body = await req.json();
        } catch {
            return res.json({ error: "Invalid JSON request body" }, { status: 400 });
        }

        const parsedBody = PublicQuizAnswerBodySchema.safeParse(body);
        if (!parsedBody.success) {
            return res.json(
                { error: "Validation failed", details: parsedBody.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const { answers } = parsedBody.data;
        const quiz = await prisma.quizzes.findFirst({
            where: {
                AND: [
                    { id: id },
                    { deleted: 0 }
                ]
            }
        });
        if (!quiz)
            return res.json("quiz not found with this id", { status: 404 });

        const parsedRightAnswers = typeof quiz.right_answers === "string"
            ? JSON.parse(quiz.right_answers || "{}")
            : (quiz.right_answers ?? {});

        const score = calculatingScore(answers, parsedRightAnswers , JSON.parse(quiz.questions_payload));
        await prisma.quiz_attempts.create({
            data: {
                quiz_id: id,
                user_id: key.userID,
                user_answers: JSON.stringify(answers),
                score: score | 0,
            }
        });
        return res.json(`your answers have been calculated and your score is ${score}`, { status: 201 });
    } catch (error) {
        return res.json({ message: "error faced while calculating your score" }, { status: 500 });
    }
}