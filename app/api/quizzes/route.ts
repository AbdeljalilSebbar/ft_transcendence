import { createSession } from "@/app/cookies/cookies";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from 'zod';

const res = NextResponse;

const UserIdSchema = z.string().trim().uuid("Invalid user session ID");

const BodySchema = z.object({
    creator_id: z.string().trim().uuid("Creator ID is required and Not valid like this"),
    QuizTitle: z.string().trim().min(1, "Quiz title is required").max(200, "Quiz title must be at most 200 characters"),
    questions_payload: z.string().min(1, "Questions payload are required"),
    right_answer: z.string().min(1, "Right answer are required"),
    ai_feedback: z.string().max(5000).optional().nullable(),
});

const choiceSchema = z.object({
    id: z.string().min(1),
    text: z.string().min(1, "choice is required")
});
const QuestionSchema = {
    questionTitle: z.string().min(1),
    choices: z.array(choiceSchema).min(2, "you need two choices for a valid question")
};

const questionsSchema = z.discriminatedUnion("type", [
    z.object({ ...QuestionSchema, type: z.literal("radio") }),
    z.object({ ...QuestionSchema, type: z.literal("checkbox") }),
    z.object({ ...QuestionSchema, type: z.literal("yesno") }),
]);

const questions_P_Schema = z.array(questionsSchema).min(5).max(20);

const answersSchema = z.record(
    z.string().min(1),
    z.union([z.string().min(0), z.array(z.string().min(1))])
);

const QuizTitleSchema = z.string().trim().min(1).max(200);


export async function GET() {
    try {
        const rawUserId = await createSession();
        const parsedUser = UserIdSchema.safeParse(rawUserId);
        if (!parsedUser.success)
            return res.json("Invalid User Id", { status: 401 });
        const user = parsedUser.data;

        const quizzes = await prisma.users.findMany({
            where: {
                id: { not: user },
                OR: [
                    {
                        sentConnections: {
                            some: {
                                receiverId: user,
                                status: 'ACCEPTED'
                            }
                        }
                    },
                    {
                        receivedConnections: {
                            some: {
                                senderId: user,
                                status: 'ACCEPTED'
                            }
                        }
                    }
                ],
                quizzes: {
                    some: {
                        deleted: 0
                    }
                }
            },
            select: {
                id: true,
                firstName: true,
                quizzes: {
                    where: {
                        deleted: 0
                    },
                    select: {
                        id: true,
                        ai_feedback: true,
                        QuizTitle: true,
                        deleted: true
                    }
                }
            }
        });
        const rndQuiz = quizzes.sort(() => 0.5 - Math.random());
        return res.json(rndQuiz, { status: 200 });
    } catch (error) {
        return res.json("error faced ", { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const rawUserId = await createSession();
        const parsedSession = UserIdSchema.safeParse(rawUserId);
        if (!parsedSession.success) {
            return res.json("Unauthorized", { status: 401 });
        }

        let body: any;
        try {
            body = await req.json();
        } catch {
            return res.json("Invalid JSON body", { status: 400 });
        }
        if (!body)
            return res.json("please try again later , a problem is  faced", { status: 400 });

        const parsedBody = BodySchema.safeParse(body);
        if (!parsedBody.success) {
            return res.json(parsedBody.error.issues[0]?.message || "invalid arguments", { status: 400 });
        }

        const { creator_id, questions_payload, right_answer, QuizTitle, ai_feedback } = parsedBody.data;
        if (creator_id !== parsedSession.data) {
            return res.json("Unauthorized creator ID", { status: 403 });
        }

        const User = await prisma.users.findUnique({ where: { id: creator_id } });
        if (!User)
            return res.json("User not found", { status: 404 });

        let questions: unknown;
        let rightAnswers: unknown;
        try {
            questions = JSON.parse(questions_payload);
            rightAnswers = JSON.parse(right_answer);
        } catch {
            return res.json("Invalid JSON format in quiz payload", { status: 400 });
        }

        const parsedQuestions = questions_P_Schema.safeParse(questions);
        if (!parsedQuestions.success) {
            return res.json(parsedQuestions.error.issues[0]?.message || "Invalid questions payload", { status: 400 });
        }

        const parsedAnswers = answersSchema.safeParse(rightAnswers);
        if (!parsedAnswers.success) {
            return res.json(parsedAnswers.error.issues[0]?.message || "Invalid answers format", { status: 400 });
        }

        const parsedTitle = QuizTitleSchema.safeParse(QuizTitle);
        if (!parsedTitle.success) {
            return res.json(parsedTitle.error.issues[0]?.message || "Invalid quiz title", { status: 400 });
        }

        const quiz = await prisma.quizzes.findFirst({
            where: {
                AND: [
                    { creator_id: creator_id },
                    { QuizTitle: parsedTitle.data },
                    { deleted: 0 }
                ]
            }
        });
        if (quiz)
            return res.json("you cannot create a quiz with the same name twice", { status: 409 });

        await prisma.quizzes.create({
            data: {
                creator_id: creator_id,
                questions_payload: questions_payload,
                right_answers: right_answer,
                ai_feedback: ai_feedback ?? null,
                QuizTitle: parsedTitle.data
            }
        });
        return res.json("Quiz created successfully ", { status: 201 });
    } catch (error: any) {
        if (error.code == 'p2005' || error.code == 'P2005')
            return res.json("Invalid data format", { status: 400 });
        else if (error.code == 'P2039')
            return res.json("connection is not established", { status: 500 });

        return res.json("an error occured, please try again", { status: 500 });
    }
}