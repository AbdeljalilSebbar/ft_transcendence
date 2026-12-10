import { NextRequest, NextResponse } from "next/server";
import { buildRateLimitHeaders, checkLlmRateLimit } from "@/services/ai.service";
import { z } from "zod";
import { createSession } from "@/app/cookies/cookies";

const res = NextResponse;
const SummarizeBodySchema = z.object({
    quiz: z.union([
        z.array(z.any()).min(1, "Quiz must have at least 1 question").max(20),
        z.record(z.any()),
        z.string().trim().min(1),
    ]),
});

export async function POST(req: NextRequest) {
    try {
        const rawUserId = await createSession();
        const parsedUser = z.string().trim().uuid().safeParse(rawUserId);
        if (!parsedUser.success) {
            return res.json({ error: "Unauthorized" }, { status: 401 });
        }

        const rate = await checkLlmRateLimit(parsedUser.data);
        if (!rate.success) {
            return res.json(
                { error: "Rate limit exceeded for AI requests. Please wait before trying again." },
                { status: 429, headers: buildRateLimitHeaders(rate) }
            );
        }

        let body: any;
        try {
            body = await req.json();
        } catch {
            return res.json({ error: "Invalid JSON body" }, { status: 401 });
        }

        const parsedBody = SummarizeBodySchema.safeParse(body);
        if (!parsedBody.success) {
            return res.json({ error: parsedBody.error.issues[0]?.message || "Invalid quiz payload" }, { status: 401 });
        }

        const { quiz } = parsedBody.data;
        const GrokapiKey = process.env.GROK_KEY;
        if (!GrokapiKey) {
            return res.json({ error: "AI summarize service is not configured" }, { status: 503 });
        }
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GrokapiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "openai/gpt-oss-120b",
                max_tokens: 1024,
                messages: [
                    {
                        role: "user",
                        content: `You are an expert in technical quiz generation and correction.

                                Your task is to summarize the provided quiz in 2 to 4 clear sentences describing its topic and key concepts.

                                OUTPUT REQUIREMENTS:
                                - Do not include numbering, explanations, or Markdown.
                                - Do not return JSON or raw choice lists in the text output.
                                - Do not type or write this character "—" in text 
                                QUIZ: ${JSON.stringify(quiz)}`
                    }
                ],
                stream: true
            })
        });
        if (!response.ok) {
            return res.json("AI service is not available", { status: 502 });
        }
        return new Response(response.body, {
            status: 200,
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
                ...buildRateLimitHeaders(rate),
            }
        });
    } catch (error: any) {
        console.error("Internal Server Error:", error);
        return res.json({ error: "Internal server error" }, { status: 500 });
    }
}
