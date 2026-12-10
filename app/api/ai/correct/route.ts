import { NextRequest, NextResponse } from 'next/server';
import { createSession } from '@/app/cookies/cookies';
import {
  buildRateLimitHeaders,
  checkLlmRateLimit,
  extractJsonFromLLM,
} from '@/services/ai.service';
import { z } from 'zod';

const ChoiceSchema = z.object({
  id: z.union([z.string().min(1), z.number()]),
  text: z.string().min(1).max(500),
});

const QuestionInputSchema = z.object({
  questionTitle: z.string().min(1).max(500),
  type: z.enum(['radio', 'checkbox', 'yesno']),
  choices: z.array(ChoiceSchema).min(2).max(10),
});

const CorrectBodySchema = z.union([
  z.object({
    questions: z.array(QuestionInputSchema).min(1).max(20),
    QuizTitle: z.string().max(200).optional(),
  }),
  z.object({
    prompt: z.string().trim().min(1, 'Prompt is required').max(25000),
  }),
]);

const systemPrompt = `
You are a quiz text proofreader.

Your ONLY job is to fix spelling, capitalization, typing errors, and grammar mistakes in the quiz.

RULES:
- Correct every questionTitle (recognize technical terms even when misspelled, e.g. "wat ic docere" -> "What is Docker?").
- Correct every choices[].text.
- Preserve the original meaning and technical intent.
- Do not add, remove, or reorder questions or choices.
- Do not modify IDs, types, creator_id, ai_feedback, or QuizTitle.
- If a questionTitle or choice text changes and a right_answer object is provided in the input, keep its keys ("question-<index>-<questionTitle>") and values synchronized with the corrected text.
- If the input is { "questions": [...] }, return { "questions": [...] } with the exact same structure, IDs, and types.
- Do not answer questions.
- Do not explain anything or generate reasoning.

OUTPUT:
- Return ONLY valid JSON.
- No Markdown, no code blocks, no explanations, no extra text.
`;

async function callHFDirect(prompt: string): Promise<string> {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const response = await fetch(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1,
        max_tokens: 3000,
        response_format: {
          type: 'json_object'
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Quiz grammar correction failed: ${error}`);
  }

  const data = await response.json();
  const rawContent = data?.choices?.[0]?.message?.content;
  if (!rawContent || typeof rawContent !== 'string') {
    throw new Error('Empty response , try again later');
  }

  return extractJsonFromLLM(rawContent);
}

export async function POST(req: NextRequest) {
  try {
    const rawUserId = await createSession();
    const parsedUser = z.string().trim().uuid().safeParse(rawUserId);
    if (!parsedUser.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rate = await checkLlmRateLimit(parsedUser.data);
    if (!rate.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded for AI requests. Please wait before trying again.' },
        { status: 429, headers: buildRateLimitHeaders(rate) }
      );
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const parsedBody = CorrectBodySchema.safeParse(body);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: parsedBody.error.issues[0]?.message || 'Invalid prompt or quiz payload' },
        { status: 400 }
      );
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json(
        { error: 'AI grammar service is not configured' },
        { status: 503, headers: buildRateLimitHeaders(rate) }
      );
    }

    const prompt =
      'questions' in parsedBody.data
        ? `Proofread and fix spelling, typing errors, and grammar in every questionTitle and choices[].text of the following JSON object. Preserve all IDs, types, and ordering:\n\n${JSON.stringify({ questions: parsedBody.data.questions })}`
        : parsedBody.data.prompt;

    const result = await callHFDirect(prompt);
    const corrected = JSON.parse(result);
    return NextResponse.json(
      { result, corrected },
      { status: 200, headers: buildRateLimitHeaders(rate) }
    );
  } catch (error: any) {
    console.error('AI correct error:', error);
    return NextResponse.json(
      { error: error?.message || 'Quiz grammar correction failed' },
      { status: 500 }
    );
  }
}