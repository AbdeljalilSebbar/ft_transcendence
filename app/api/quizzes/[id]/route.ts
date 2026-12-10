import { prisma } from "@/lib/prisma";
import { NextResponse as res, NextRequest } from "next/server";
import { createSession } from "@/app/cookies/cookies";
import { z } from "zod";
import { calculatingScore } from "@/lib/quiz_calculator";

const QuizIdParamSchema = z.object({
    id: z.string().trim().uuid("Invalid quiz ID"),
});

const AttemptBodySchema = z.object({
    quizID: z.string().trim().uuid("Invalid quiz ID").optional(),
    userID: z.string().trim().uuid("Invalid user ID").optional(),
    user_answer: z.string().min(1, "User answers are required"),
    score: z.number().int().min(0).optional(),
});

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const rawParams = await params;
        const parsedParams = QuizIdParamSchema.safeParse(rawParams);
        if (!parsedParams.success)
            return res.json("Invalid quiz ID", { status: 400 });

        const rawUserId  = await createSession();
        const parsedUser = z.string().trim().uuid().safeParse(rawUserId);
        if (!parsedUser.success)
            return res.json("Unauthorized User", { status: 401 });
        const { id } = parsedParams.data;
        const questions = await prisma.quizzes.findMany({
            where: {
                AND: [
                    { id: id },
                    { deleted: 0 }
                ]
            },
            select: {
                QuizTitle: true,
                questions_payload: true,
                right_answers: true
            },
            take: 1
        });
        if (!questions || questions.length === 0) {
            return res.json("Quiz not found", { status: 404 });
        }
        return res.json(questions, { status: 200 });
    } catch (error: any) {
        return res.json("server faced an error while getting the quiz ", { status: 500 });
    }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const rawUserId = await createSession();
        const parsedUser = z.string().trim().uuid().safeParse(rawUserId);
        if (!parsedUser.success)
            return res.json("Unauthorized", { status: 401 });
        const UserId = parsedUser.data;

        const rawParams = await params;
        const parsedParams = QuizIdParamSchema.safeParse(rawParams);
        if (!parsedParams.success) {
            return res.json("Invalid quiz ID", { status: 400 });
        }

        let body: any;
        try {
            body = await req.json();
        } catch {
            return res.json("Invalid JSON body", { status: 400 });
        }

        const parsedBody = AttemptBodySchema.safeParse(body);
        if (!parsedBody.success) {
            return res.json(parsedBody.error.issues[0]?.message || "Invalid attempt payload", { status: 400 });
        }

        const targetQuizId = parsedBody.data.quizID ?? parsedParams.data.id;
        if (parsedBody.data.userID && parsedBody.data.userID !== UserId) {
            return res.json("Unauthorized user ID", { status: 403 });
        }

        const quiz = await prisma.quizzes.findFirst({
            where: {
                id: targetQuizId,
                deleted: 0,
            }
        });
        if (!quiz)
            return res.json("Quiz not found", { status: 404 });
        const score = calculatingScore(parsedBody.data.user_answer,  JSON.parse((quiz.right_answers as string)), JSON.parse(quiz.questions_payload));
        if (parsedBody.data.score != score)
            return res.json("something went wrong try again later" , {status : 401});
        const attmptQuiz = await prisma.quiz_attempts.create({
            data: {
                quiz_id: targetQuizId,
                user_id: UserId,
                user_answers: parsedBody.data.user_answer,
                score: (parsedBody.data.score ?? 0) | 0,
            }
        });
        return res.json(`your score in this quiz is ${attmptQuiz?.score}`, { status: 201 });
    } catch (error) {
        return res.json("faced an error please try again later", { status: 500 });
    }
}