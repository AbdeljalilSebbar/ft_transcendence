'use client'

import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import Skeleton from "@/components/ui/Skeleton";
import Toast from "@/components/ui/Toast";
import { useSession } from "@/hooks/useSession";
import { useState } from "react";
import useSWR from "swr";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle, Award, Send, RefreshCw } from "lucide-react";

interface params {
    id: string;
}

const fetcher = (url: string) => fetch(url).then(res => res.json());

const toArray = (v: any): string[] => v === undefined || v === null || v === '' ? [] : Array.isArray(v) ? v : [v];

function calculatingScore(userAnswers: any, rightAnswers: any, questions: any[]) {
    let counter = 0;
    const Wrongs: number[] = [];

    questions.forEach((q, i) => {
        const key = `question-${i}-${q.questionTitle}`; 
        const user = toArray(userAnswers?.[key]).sort();
        const right = toArray(rightAnswers?.[key]).sort();

        const isCorrect = user.length === right.length && user.every((val, idx) => val === right[idx]);

        if (isCorrect)
            counter++;
        else
            Wrongs.push(i);
    });

    return { counter, Wrongs };
}

interface QuizAttemppt {
    quizID: string,
    userID: string,
    user_answer: string,
    score?: number
}

export default function Quiz({ id }: params) {
    const { error, isLoading, data } = useSWR(`/api/quizzes/${id}`, fetcher);
    const [wrongQst, SetWrongQst] = useState<any[]>();
    const [resState, SetResState] = useState('');
    const [errorState, SetErrorState] = useState('');
    const [disableInput, SetdisableInput] = useState(false);
    const UserId: any = useSession();

    if (isLoading)
        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-4">
                <Skeleton />
            </div>
        );
    else if (error || !data) {
        return (
            <div className="p-4 sm:p-6 max-w-[1400px] mx-auto">
                <Alert children={error?.message || "Failed to load quiz"} variant="danger" />
            </div>
        );
    }

    if (!Array.isArray(data) || data.length === 0) {
        const errMessage = typeof data === "string" ? data : (data as any)?.error || "Quiz not found or has been deleted";
        return (
            <div className="p-6 sm:p-10 flex flex-col items-center justify-center min-h-[50vh] bg-background">
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 max-w-md w-full text-center space-y-4">
                    <h2 className="text-xl font-bold text-title">Quiz Not Found</h2>
                    <p className="text-sm text-secondary">{errMessage}</p>
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Go Back</span>
                    </button>
                </div>
            </div>
        );
    }

    const HandelQuiz = async (e: any) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const answers: any = {};

        for (let [key, value] of formData.entries()) {
            if (answers[key]) {
                if (Array.isArray(answers[key])) {
                    answers[key].push(value);
                } else {
                    answers[key] = [answers[key], value];
                }
            } else
                answers[key] = value;
        }

        let mss = calculatingScore(
            answers,
            data[0].right_answers ? JSON.parse(data[0].right_answers) : {}, 
            JSON.parse(data[0].questions_payload)
        );
        SetWrongQst(mss.Wrongs);

        try {
            const quizattemptEle: QuizAttemppt = {
                quizID: id,
                userID: UserId,
                user_answer: JSON.stringify(answers),
                score: mss.counter,
            };

            const response: any = await fetch(`/api/quizzes/${id}`, {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(quizattemptEle)
            });
            const resData = await response?.json();

            if (response.ok) {
                SetResState(typeof resData === "string" ? resData : String(mss.counter));
                SetdisableInput(true);
            } else {
                SetErrorState(typeof resData === "string" ? resData : resData?.error || "Failed to submit attempt");
            }
        } catch (error: any) {
            SetErrorState(error.message);
        }
    };

    return (
        <>
            {errorState ? <Toast title='Quiz Notice' message={errorState} status="danger" position="top-right" /> : null}

            <div className="p-4 sm:p-6 lg:p-8 w-full min-w-0 space-y-6 bg-background mx-auto max-w-[1400px]">
                <div className="flex items-center justify-between">
                    <Link
                        href="/quizzes/home"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-semibold text-secondary hover:text-title hover:bg-white transition-all shadow-2xs"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Quizzes</span>
                    </Link>
                </div>

                <form onSubmit={HandelQuiz} className="space-y-6">
                    {data.map((quiz: any, index: number) => {
                        const questionPayload = JSON.parse(quiz.questions_payload);
                        return (
                            <div key={index} className="space-y-5">
                                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm px-6 py-6 text-center space-y-2">
                                    <h1 className="text-2xl sm:text-3xl font-extrabold text-title break-words">
                                        {quiz.QuizTitle}
                                    </h1>
                                    <p className="text-xs sm:text-sm text-secondary">
                                        Total of {questionPayload.length} question{questionPayload.length !== 1 ? 's' : ''}
                                    </p>

                                    {resState && (
                                        <div className="pt-2">
                                            <div className="inline-flex items-center gap-2.5 bg-gradient-to-r from-primary/10 to-indigo-50 border border-primary/20 rounded-2xl px-5 py-2.5">
                                                <Award className="w-5 h-5 text-primary shrink-0" />
                                                <div className="text-left">
                                                    <span className="text-sm font-bold text-title">Your Score: </span>
                                                    <span className="text-primary font-extrabold text-base sm:text-lg">{resState}</span>
                                                    <span className="text-secondary text-xs sm:text-sm"> / {questionPayload.length} correct</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {questionPayload.map((ele: any, questionIndex: number) => {
                                    const isWrong = wrongQst?.includes(questionIndex);
                                    return (
                                        <div
                                            key={questionIndex}
                                            className={`bg-white rounded-2xl p-5 sm:p-6 w-full min-w-0 border-2 transition-all shadow-sm ${
                                                isWrong && resState
                                                    ? 'border-red-300 bg-red-50/20'
                                                    : !isWrong && resState
                                                    ? 'border-emerald-300 bg-emerald-50/20'
                                                    : 'border-gray-100 hover:border-gray-200'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-3 mb-4">
                                                <div className="flex items-start gap-3">
                                                    <span className="w-7 h-7 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                                                        {questionIndex + 1}
                                                    </span>
                                                    <h3 className="text-base sm:text-lg font-semibold text-title text-left break-words">
                                                        {ele.questionTitle}
                                                    </h3>
                                                </div>

                                                {isWrong && resState && (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-danger text-xs font-bold shrink-0">
                                                        <XCircle className="w-3.5 h-3.5" />
                                                        <span>Incorrect</span>
                                                    </span>
                                                )}
                                                {!isWrong && resState && (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold shrink-0">
                                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                                        <span>Correct</span>
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex flex-col gap-2.5 w-full pl-0 sm:pl-10">
                                                {ele.choices.map((choice: any) => (
                                                    <label
                                                        key={choice.id}
                                                        className={`flex items-start gap-3 p-3 rounded-xl border transition-all w-full min-w-0 text-left ${
                                                            disableInput
                                                                ? 'cursor-default border-gray-200/80 bg-gray-50/40'
                                                                : 'cursor-pointer hover:bg-gray-50/80 border-gray-200/80 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20'
                                                        }`}
                                                    >
                                                        <input
                                                            type={ele.type === 'checkbox' ? 'checkbox' : 'radio'}
                                                            name={`question-${questionIndex}-${ele.questionTitle}`}
                                                            value={choice.text}
                                                            className="w-4 h-4 border-gray-300 shrink-0 mt-0.5 accent-primary cursor-pointer disabled:cursor-default"
                                                            disabled={disableInput}
                                                        />
                                                        <span className="text-sm sm:text-base text-title font-medium break-words">
                                                            {choice.text}
                                                        </span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                    {resState === '' ? (
                        <div className="flex justify-center pt-2">
                            <Button
                                type="submit"
                                className="w-full sm:w-auto sm:min-w-56 font-bold shadow-sm shadow-primary/25 flex items-center justify-center gap-2"
                            >
                                <Send className="w-4 h-4" />
                                <span>Submit Answers</span>
                            </Button>
                        </div>
                    ) : (
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-title hover:bg-white transition-all shadow-2xs"
                            >
                                <RefreshCw className="w-4 h-4 text-secondary" />
                                <span>Retry Quiz</span>
                            </button>
                            <Link
                                href="/quizzes/home"
                                className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-sm shadow-primary/20 transition-all"
                            >
                                <span>Back to All Quizzes →</span>
                            </Link>
                        </div>
                    )}
                </form>
            </div>
        </>
    );
}

