'use client'
import { useEffect, useRef, useState } from "react";
import { Quiz } from "./quizCreation";
import Button from "@/components/ui/button";
import html2PDF from 'jspdf-html2canvas';
import { useRouter } from "next/navigation";
import { useSession } from "@/hooks/useSession";
import Toast from "@/components/ui/Toast";
import { CheckCircle2, Share2, Download, Sparkles, Wand2, Loader2 } from "lucide-react";

function mergeCorrectedQuestions(original: any[], candidate: any[]): any[] | null {
    if (!Array.isArray(candidate) || candidate.length !== original.length) {
        return null;
    }
    const merged: any[] = [];
    for (let i = 0; i < original.length; i++) {
        const origQ = original[i];
        const corrQ = candidate[i];
        if (!corrQ || typeof corrQ.questionTitle !== "string" || !corrQ.questionTitle.trim()) {
            return null;
        }
        if (!Array.isArray(corrQ.choices) || corrQ.choices.length !== origQ.choices.length) {
            return null;
        }
        const mergedChoices = origQ.choices.map((origChoice: any, cIdx: number) => {
            const corrChoice = corrQ.choices[cIdx];
            const correctedText =
                corrChoice && typeof corrChoice.text === "string" && corrChoice.text.trim()
                    ? corrChoice.text.trim()
                    : origChoice.text;
            return {
                id: String(origChoice.id),
                text: correctedText,
            };
        });
        merged.push({
            questionTitle: corrQ.questionTitle.trim(),
            type: origQ.type,
            choices: mergedChoices,
        });
    }
    return merged;
}

export default function QuizSectoin({ questions_payload, QuizTitle, setSummary }: any) {
    const divRef = useRef<any>(null);
    const [resState, SetResState] = useState('');
    const [resError, SetResError] = useState('');
    const router = useRouter();
    const UserId: any = useSession();
    const [summarize, SetSummarize] = useState('');
    const [questionsState, setQuestionsState] = useState<any[]>(questions_payload || []);
    const [selectedByQuestion, setSelectedByQuestion] = useState<Record<number, string | string[]>>({});
    const [hasCorrected, setHasCorrected] = useState(false);
    const [hasRequestedCorrection, setHasRequestedCorrection] = useState(false);
    const [isCorrecting, setIsCorrecting] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [isSummarizing, setIsSummarizing] = useState(false);

    useEffect(() => {
        setQuestionsState(questions_payload || []);
        setHasCorrected(false);
        setHasRequestedCorrection(false);
    }, [questions_payload]);

    const HandelPdf = (e: any) => {
        e.preventDefault();
        const pdfInput = divRef.current;
        html2PDF(pdfInput, { jsPDF: { format: "a4" }, imageType: 'image/jpeg', output: './generate.pdf' });
    };

    const handleChoiceChange = (qIndex: number, qType: string, choiceId: string, checked: boolean) => {
        setSelectedByQuestion((prev) => {
            if (qType === 'checkbox') {
                const current = Array.isArray(prev[qIndex]) ? prev[qIndex] : [];
                const next = checked
                    ? Array.from(new Set([...current, choiceId]))
                    : current.filter((id) => id !== choiceId);
                return { ...prev, [qIndex]: next };
            }
            return { ...prev, [qIndex]: choiceId };
        });
    };

    const buildAnswersPayload = (questions: any[]) => {
        const answers: Record<string, string | string[]> = {};
        questions.forEach((q: any, qIndex: number) => {
            const sel = selectedByQuestion[qIndex];
            const key = `question-${qIndex}-${q.questionTitle}`;
            if (q.type === 'checkbox') {
                const selectedIds = Array.isArray(sel) ? sel : [];
                const texts = selectedIds
                    .map((id) => q.choices.find((c: any) => String(c.id) === String(id))?.text)
                    .filter(Boolean);
                if (texts.length === 1) {
                    answers[key] = texts[0];
                } else if (texts.length > 1) {
                    answers[key] = texts;
                }
            } else if (typeof sel === 'string') {
                const foundChoice = q.choices.find((c: any) => String(c.id) === String(sel));
                if (foundChoice?.text) {
                    answers[key] = foundChoice.text;
                }
            }
        });
        return answers;
    };

    const requestGrammarCorrection = async (sourceQuestions: any[]) => {
        const correctRes = await fetch('/api/ai/correct', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ questions: sourceQuestions }),
        });

        const payload = await correctRes.json().catch(() => null);
        if (!correctRes.ok) {
            const msg = payload?.error || (correctRes.status === 429 ? "Rate limit reached for AI requests." : "Grammar correction unavailable.");
            throw Object.assign(new Error(msg), { status: correctRes.status });
        }

        const rawResult = payload?.corrected ?? (typeof payload?.result === 'string' ? JSON.parse(payload.result) : null);
        const candidateQuestions = Array.isArray(rawResult) ? rawResult : rawResult?.questions;
        const merged = mergeCorrectedQuestions(sourceQuestions, candidateQuestions);
        if (!merged) {
            throw new Error("AI returned unexpected quiz format.");
        }
        return merged;
    };

    const HandelCorrectGrammar = async () => {
        if (isCorrecting || hasCorrected || hasRequestedCorrection)
            return;
        setHasRequestedCorrection(true);
        SetResError('');
        SetResState('');
        setIsCorrecting(true);
        try {
            const merged = await requestGrammarCorrection(questionsState);
            setQuestionsState(merged);
            setHasCorrected(true);
            SetResState("Grammar and spelling corrected by AI!");
        } catch (error: any) {
            SetResError(error?.message || "Failed to correct grammar");
        } finally {
            setIsCorrecting(false);
        }
    };

    const HandelShare = async (e: any) => {
        e.preventDefault();
        if (isSharing) return;
        if (!UserId) {
            SetResError("Session not ready yet. Please try again.");
            return;
        }
        SetResError('');
        SetResState('');
        setIsSharing(true);

        try {
            let finalQuestions = questionsState;
            if (!hasCorrected && !hasRequestedCorrection) {
                try {
                    finalQuestions = await requestGrammarCorrection(questionsState);
                    setQuestionsState(finalQuestions);
                    setHasCorrected(true);
                } catch {
                   
                    finalQuestions = questionsState;
                }
            }

            const finalAnswers = buildAnswersPayload(finalQuestions);
            const element_Quiz: Quiz = {
                creator_id: UserId,
                questions_payload: JSON.stringify(finalQuestions),
                right_answer: JSON.stringify(finalAnswers),
                ai_feedback: summarize,
                QuizTitle: QuizTitle.trim(),
            };

            const response = await fetch('/api/quizzes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(element_Quiz),
            });
            const data = await response.json();

            if (response.ok) {
                SetResState(typeof data === "string" ? data : "Quiz created successfully");
                router.push('/quizzes/home');
            } else {
                SetResError(typeof data === "string" ? data : data?.error || "Failed to share quiz");
            }
        } catch (error: any) {
            SetResError(error?.message || "Failed to share quiz");
        } finally {
            setIsSharing(false);
        }
    };

    const HandelSummarize = async () => {
        if (isSummarizing) return;
        SetResError('');
        setIsSummarizing(true);
        try {
            if (summarize) {
                SetSummarize("");
                setSummary("");
            }
            const response = await fetch("/api/ai/summarize", {
                method: "POST",
                headers: { "Content-type": "application/json" },
                body: JSON.stringify({ quiz: questionsState })
            });
            if (!response.ok) {
                const errPayload = await response.json().catch(() => null);
                if (response.status == 429)
                    throw new Error(errPayload?.error || "you reach limit of your request");

                throw new Error(errPayload?.error || "could not resolve the request");
            }

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            let sseBuffer = '';

            while (reader) {
                const { done, value } = await reader.read();
                if (done)
                    break;

                sseBuffer += decoder.decode(value, { stream: true });
                const lines = sseBuffer.split('\n');
                sseBuffer = lines.pop() ?? '';

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const dataStr = line.replace('data: ', '').trim();
                        if (dataStr === '[DONE]')
                            break;

                        try {
                            const resdata = JSON.parse(dataStr);
                            const text = resdata.choices?.[0]?.delta?.content;
                            if (text) {
                                SetSummarize((prev) => prev + text);
                                setSummary((prev: any) => prev + text);
                            }
                        } catch {
                            SetResError("something went wrong");
                        }
                    }
                }
            }
        } catch (error: any) {
            SetResError(error?.message || "Failed to summarize quiz");
        } finally {
            setIsSummarizing(false);
        }
    };

    return (
        <>
            {resState ? <Toast title='Quiz status' message={resState} position="bottom-right" /> : null}
            {resError ? <Toast title='Quiz notice' message={resError} status="danger" position="bottom-right" /> : null}

            <div className="w-full min-w-0 space-y-5">
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm px-6 py-5 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Answer Key Review</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-title">Select the correct answers</h2>
                    <p className="text-xs sm:text-sm text-secondary mt-1 max-w-lg mx-auto">
                        Review each question and mark the right answer before publishing.
                        {hasCorrected && (
                            <span className="ml-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                                ✦ Grammar Polished
                            </span>
                        )}
                    </p>
                </div>

                <form onSubmit={HandelShare} className="space-y-5">
                    <div className="space-y-4" ref={divRef}>
                        {questionsState.map((ele: any, questionIndex: number) => {
                            const currentSel = selectedByQuestion[questionIndex];
                            return (
                                <div
                                    key={questionIndex}
                                    className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 sm:p-6 w-full min-w-0 transition-all hover:border-gray-200"
                                >
                                    <div className="flex items-start gap-3 mb-4 w-full min-w-0">
                                        <span className="w-7 h-7 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                                            {questionIndex + 1}
                                        </span>

                                        <h3 className="flex-1 min-w-0 text-base sm:text-lg font-semibold text-title text-left wrap-anywhere whitespace-normal">
                                            {ele.questionTitle}
                                        </h3>
                                    </div>

                                    <div className="flex flex-col gap-2.5 w-full pl-0 sm:pl-10">
                                        {ele.choices.map((choice: any) => {
                                            const isChecked = ele.type === 'checkbox'
                                                ? Array.isArray(currentSel) && currentSel.includes(String(choice.id))
                                                : currentSel === String(choice.id);
                                            return (
                                                <label
                                                    key={choice.id}
                                                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all w-full min-w-0 text-left ${
                                                        isChecked
                                                            ? 'bg-primary/5 border-primary/40 ring-1 ring-primary/20'
                                                            : 'bg-gray-50/60 hover:bg-gray-50 border-gray-200/70'
                                                    }`}
                                                >
                                                    <input
                                                        type={ele.type === 'checkbox' ? 'checkbox' : 'radio'}
                                                        name={`question-${questionIndex}-${ele.questionTitle}`}
                                                        value={choice.text}
                                                        checked={isChecked}
                                                        onChange={(ev) => handleChoiceChange(questionIndex, ele.type, String(choice.id), ev.target.checked)}
                                                        className="w-4 h-4 border-gray-300 shrink-0 mt-0.5 accent-primary cursor-pointer "
                                                    />
                                                    <span className={`text-sm sm:text-base font-medium break-words ${isChecked ? 'text-primary' : 'text-title'}`}>
                                                        {choice.text}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                        <Button
                            className="w-full sm:w-auto font-semibold shadow-sm shadow-primary/20 flex items-center justify-center gap-2"
                            type="submit"
                            disabled={isSharing || isCorrecting}
                        >
                            <Share2 className="w-4 h-4" />
                            <span>{isSharing ? "Publishing Quiz..." : "Share Quiz"}</span>
                        </Button>

                        <button
                            type="button"
                            onClick={HandelPdf}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-title hover:bg-gray-50 transition-all"
                        >
                            <Download className="w-4 h-4 text-secondary" />
                            <span>Download PDF</span>
                        </button>

                        {!hasRequestedCorrection && !hasCorrected && (
                            <button
                                onClick={HandelCorrectGrammar}
                                type="button"
                                disabled={isCorrecting || isSharing}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50/80 hover:bg-indigo-100/80 border border-indigo-200/60 text-primary text-sm font-semibold transition-all disabled:opacity-50"
                            >
                                <Wand2 className="w-4 h-4" />
                                <span>✦ Fix Grammar</span>
                            </button>
                        )}

                        {isCorrecting && (
                            <span className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 text-primary text-xs sm:text-sm font-medium border border-indigo-100">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Correcting Grammar...</span>
                            </span>
                        )}

                        <button
                            onClick={HandelSummarize}
                            type="button"
                            disabled={isSummarizing}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-purple-50/80 hover:bg-purple-100/80 border border-purple-200/60 text-purple-700 text-sm font-semibold transition-all disabled:opacity-50"
                        >
                            <Sparkles className="w-4 h-4" />
                            <span>{isSummarizing ? "Generating AI Summary..." : "✦ Summarize with AI"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </>
    );

}
