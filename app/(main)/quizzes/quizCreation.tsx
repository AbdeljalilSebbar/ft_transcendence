import { useState } from "react";
import QuestionBuilder from "./QuizBuilder";
import Button from "@/components/ui/button";
import Spinner from "@/components/ui/Spinner";
import QuizSectoin from "./QuizSection";
import { ArrowRight, HelpCircle } from "lucide-react";

export interface Quiz {
    creator_id: string;
    questions_payload: string;
    right_answer: string;
    QuizTitle: string;
    ai_feedback?: string;
}

export default function CreateQuiz({ numberQuestion, quizTitle, setSummary }: { numberQuestion: number, quizTitle: string, setSummary: any }) {
    const [Questions, SetQuestions] = useState<any[]>([]);
    const [resState, SetResState] = useState('');
    const [resError, SetResError] = useState('');
    const [loading, Setloading] = useState(false);
    const [disableButton, SetdisableButton] = useState(false);

    if (numberQuestion == 0 || !quizTitle || quizTitle.length == 0) {
        return (
            <div className="flex min-h-[480px] flex-col items-center justify-center gap-4 p-8 bg-white border border-gray-100 rounded-2xl shadow-sm text-center">
                <img
                    src="/no-quiz.jpeg"
                    className="w-full max-w-sm sm:max-w-md h-auto object-contain mx-auto rounded-2xl shadow-2xs opacity-90 transition-transform duration-300 hover:scale-[1.01]"
                    alt="no-quiz"
                />
                <div className="space-y-1.5 max-w-md">
                    <h3 className="text-base sm:text-lg font-bold text-title">Configure your quiz settings</h3>
                    <p className="text-xs sm:text-sm text-secondary">
                        Fill in the number of questions and title in the side panel to start authoring questions.
                    </p>
                </div>
            </div>
        );
    }

    const HandelQuestionChange = (id: number, qstData: any) => {
        SetQuestions((prev: any[]) => {
            const newqst = [...prev];
            newqst[id] = qstData;
            return newqst;
        });
    };

    const Handelclick = async () => {
        try {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
            SetdisableButton(true);
        } catch (error: any) {
            SetResError(error.message);
        }
    };

    let display: boolean = true;
    if ((loading == true || disableButton == true) || (resError == '' && resError == undefined)) {
        display = false;
    } else {
        display = true;
    }

    return (
        <div className="w-full min-w-0 space-y-6">

            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm px-6 py-5 text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{numberQuestion} Question{numberQuestion !== 1 ? 's' : ''}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-title break-words leading-tight">
                    {quizTitle}
                </h1>
            </div>

            {loading && (
                <div className="flex justify-center py-4">
                    <Spinner color='primary' />
                </div>
            )}

            {display ? (
                <div className="w-full min-w-0 space-y-5">
                    {Array.from({ length: numberQuestion }).map((_, index) => (
                        <div key={index} className="space-y-2">
                            <div className="flex items-center gap-2 px-1">
                                <span className="w-7 h-7 rounded-xl bg-primary text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-sm shadow-primary/20">
                                    {index + 1}
                                </span>
                                <h2 className="text-xs font-bold text-secondary uppercase tracking-wider">
                                    Question {index + 1}
                                </h2>
                            </div>
                            <QuestionBuilder
                                id={index}
                                onChange={(data) => HandelQuestionChange(index, data)}
                            />
                        </div>
                    ))}

                    <div className="flex justify-end pt-2">
                        <Button
                            onClick={Handelclick}
                            disabled={disableButton}
                            className="w-full sm:w-auto sm:min-w-44 font-semibold shadow-sm shadow-primary/20 flex items-center justify-center gap-2"
                        >
                            <span>Save & Review Answers</span>
                            <ArrowRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            ) : (
                <QuizSectoin questions_payload={Questions} QuizTitle={quizTitle} setSummary={setSummary} />
            )}
        </div>
    );
}

