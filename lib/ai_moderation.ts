import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

async function moderateMessage(message: string) {
    const response = await openai.moderations.create({
        model: "omni-moderation-latest",
        input: message,
    });

    const result = response.results[0];

    return {
        flagged: result.flagged,
        categories: result.categories,
        scores: result.category_scores,
    };
}


export async function checkMessage(message: string) {
    const result = await moderateMessage(message);

    if (
        result.categories["harassment/threatening"] ||
        result.categories["hate/threatening"] ||
        result.categories["sexual/minors"] ||
        result.categories["harassment"] ||
        result.categories["hate/threatening"] ||
        result.categories["self-harm"]
    ) {
        return {
            decision: "BLOCK" as const,
            reason: "Severe harmful content",
        };
    }

    if (result.flagged) {
        return {
            decision: "WARNING" as const,
            reason: "Potentially inappropriate content",
        };
    }

    return {
        decision: "ALLOW" as const,
        reason: null,
    };
}
