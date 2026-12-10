import { getApiKey } from "@/services/quiz.service";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const res = NextResponse;

const parseJsonIfString = (val: unknown) => {
    if (typeof val === "string") {
        try {
            return JSON.parse(val);
        } catch {
            return val;
        }
    }
    return val;
};

const ChoiceSchema = z.object({
    id: z.union([z.string().trim().min(1), z.number().int()]),
    text: z.string().trim().min(1, "Choice text is required").max(500),
});

const QuestionFields = {
    questionTitle: z.string().trim().min(1, "Question title is required").max(500),
    choices: z.array(ChoiceSchema).min(2, "Each question requires at least 2 choices").max(10),
};

const PublicQuestionSchema = z.discriminatedUnion("type", [
    z.object({ ...QuestionFields, type: z.literal("radio") }),
    z.object({ ...QuestionFields, type: z.literal("checkbox") }),
    z.object({ ...QuestionFields, type: z.literal("yesno") }),
]);

const PublicQuizPostSchema = z.object({
    username: z.string().trim().min(1, "username is required").max(50),
    QuizTitle: z.string().trim().min(1, "QuizTitle is required").max(200),
    questions_payload: z.preprocess(
        parseJsonIfString,
        z.array(PublicQuestionSchema).min(5, "At least 5 question is required").max(20, "Maximum 20 questions allowed")
    ),
    right_answer: z.preprocess(
        parseJsonIfString,
        z.record(
            z.string().trim(),
            z.union([z.string().trim(), z.array(z.string().trim().min(1))])
        ).refine((obj) => Object.keys(obj).length > 0, "right_answer cannot be empty")
    ),
    ai_feedback: z.string().max(5000).optional(),
});

const PublicQuizPutSchema = z.object({
    NewQuizTitle: z.string().trim().min(1, "NewQuizTitle is required").max(200),
    username: z.string().trim().min(1, "username is required").max(50),
    OldQuizTitle: z.string().trim().min(1, "OldQuizTitle is required").max(200),
});

const PublicQuizDeleteSchema = z.object({
    QuizTitle: z.string().trim().min(1, "QuizTitle is required").max(200),
    username: z.string().trim().min(1, "username is required").max(50),
});

export async function GET(req: NextRequest) {
    try {
        const key = await getApiKey(req);
        if (!key)
            return res.json("Invalid API key if you didn't create one in site before you should create one first to use the public api or the key is blocked", { status: 401 });
        const quizzes = await prisma.quizzes.findMany({
            where: { deleted: 0 },
            select: {
                id: true,
                questions_payload: true,
                QuizTitle: true,
                created_at: true,
                ai_feedback: true,
                users: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                        institutionOrJob: true
                    }
                }
            }
        });
        return res.json(quizzes, { status: 200 });
    } catch (error) {
        return res.json("an error faced while proccessing the api", { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const key = await getApiKey(req);
        if (!key)
            return res.json("Invalid API key if you didn't create one in site before you should create one first to use the public api", { status: 401 });

        let body: unknown;
        try {
            body = await req.json();
        } catch {
            return res.json({ error: "Invalid JSON request body" }, { status: 400 });
        }

        const parsed = PublicQuizPostSchema.safeParse(body);
        if (!parsed.success) {
            return res.json(
                {
                    error: "Validation failed",
                    details: parsed.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { username, questions_payload, right_answer, QuizTitle, ai_feedback } = parsed.data;
        const user = await prisma.users.findFirst({ where: { userName: username } });
        if (!user)
            return res.json("Invalid username it should already have an account ", { status: 404 });
        if (user.id != key.userID)
            return res.json("the user's key creator and the first name be  should for the same user", { status: 403 });

        const existingQuiz = await prisma.quizzes.findFirst({
            where: {
                AND: [
                    { creator_id: user.id },
                    { QuizTitle: QuizTitle },
                    { deleted: 0 }
                ]
            }
        });
        if (existingQuiz) {
            return res.json("you cannot create a quiz with the same name twice", { status: 409 });
        }

        await prisma.quizzes.create({
            data: {
                creator_id: user.id,
                questions_payload: JSON.stringify(questions_payload),
                right_answers: JSON.stringify(right_answer),
                ai_feedback: ai_feedback ?? null,
                QuizTitle: QuizTitle
            }
        });
        return res.json("quiz inserted succefully", { status: 201 });
    } catch (error) {
        return res.json({ error: "error faced in server while creating the quiz" }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const key = await getApiKey(req);
        if (!key)
            return res.json("Invalid API key if you didn't create one in site before you should create one first to use the public api", { status: 401 });

        let body: unknown;
        try {
            body = await req.json();
        } catch {
            return res.json({ error: "Invalid JSON request body" }, { status: 400 });
        }

        const parsed = PublicQuizPutSchema.safeParse(body);
        if (!parsed.success) {
            return res.json(
                {
                    error: "Validation failed",
                    details: parsed.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { NewQuizTitle, username, OldQuizTitle } = parsed.data;
        const user = await prisma.users.findFirst({ where: { userName: username } });
        if (!user)
            return res.json("Invalid username it should already have an account ", { status: 404 });
        if (user.id != key.userID)
            return res.json("the user's key creator and the first name be  should for the same user", { status: 403 });

        const quiz = await prisma.quizzes.findFirst({
            where: {
                AND: [
                    { QuizTitle: OldQuizTitle },
                    { creator_id: user.id },
                    { deleted: 0 }
                ]
            },
        });
        if (!quiz)
            return res.json("quiz not found or already deleted", { status: 404 });

        if (NewQuizTitle !== OldQuizTitle) {
            const conflict = await prisma.quizzes.findFirst({
                where: {
                    AND: [
                        { QuizTitle: NewQuizTitle },
                        { creator_id: user.id },
                        { deleted: 0 }
                    ]
                }
            });
            if (conflict) {
                return res.json("a quiz with this new title already exists", { status: 409 });
            }
        }

        await prisma.quizzes.update({
            where: { id: quiz.id },
            data: {
                QuizTitle: NewQuizTitle
            }
        });
        return res.json("your quiz title has been successfully updated", { status: 200 });
    } catch (error) {
        return res.json({ error: "failed to update this quiz , try later" }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const key = await getApiKey(req);
        if (!key)
            return res.json("Invalid API key if you didn't create one in site before you should create one first to use the public api", { status: 401 });

        let body: any;
        try {
            body = await req.json();
        } catch {
            return res.json({ error: "Invalid JSON request body" }, { status: 400 });
        }

        const parsed = PublicQuizDeleteSchema.safeParse(body);
        if (!parsed.success) {
            return res.json(
                {
                    error: "Validation failed",
                    details: parsed.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { QuizTitle, username } = parsed.data;
        const user = await prisma.users.findFirst({ where: { userName: username } });
        if (!user)
            return res.json("Invalid username it should already have an account ", { status: 404 });
        if (user.id != key.userID)
            return res.json("the user's key creator and the first name be  should for the same user", { status: 403 });

        const quiz = await prisma.quizzes.findFirst({
            where: {
                AND: [
                    { QuizTitle: QuizTitle },
                    { creator_id: user.id },
                    { deleted: 0 }
                ]
            },
        });
        if (!quiz)
            return res.json("quiz not found or already deleted", { status: 404 });

        await prisma.quizzes.update({
            where: { id: quiz.id },
            data: {
                deleted: 1
            }
        });
        return res.json("your quiz is deleted succesfully", { status: 200 });
    } catch (error) {
        return res.json({ error: "failed to delete this quiz , try later" }, { status: 500 });
    }
}