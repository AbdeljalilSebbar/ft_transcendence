'use client'
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { useState } from "react";
import CreateQuiz from "./quizCreation";
import Divider from "@/components/ui/Divider";
import Link from 'next/link';
import QuizSummary from "./QuizSummary";
import { Sparkles, HelpCircle, Layers, ArrowRight } from "lucide-react";

function checkHas(str: string): boolean {
    for (let i = 0; i < str.length; i++) {
        if (str[i] == '.')
            return true;
    }
    return false;
}

export default function QuizQuestions() {
    const [NumberQst, SetNumberQst] = useState(0);
    const [ErrorMsgNB, SetErrorMsgNB] = useState('');
    const [ErrorMsgTL, SetErrorMsgTL] = useState('');
    const [Title, SetTitle] = useState('');
    const [clicked, SetClicked] = useState(false);
    const [summary, setSummary] = useState('');

    const HandelNumberQst = (e: any) => {
        const NumbervalueStr: string = e.target.value;
        if (checkHas(NumbervalueStr) === true) {
            SetErrorMsgNB("The number should be a whole digit");
            return;
        }
        const NumbervalueNbr: number = Number(NumbervalueStr);

        SetNumberQst(NumbervalueNbr);
        if (NumbervalueNbr < 5 || NumbervalueNbr > 20) {
            SetErrorMsgNB("Number of questions must be between 5 and 20");
        } else {
            SetErrorMsgNB("");
        }
    };

    const handelTitleQst = (e: any) => {
        const titleVal = e.target.value;
        if (titleVal.trim().length > 200) {
            SetErrorMsgTL('Length of the title should be less than 200 characters');
            return;
        } else {
            SetErrorMsgTL('');
        }
        SetTitle(titleVal);
    };

    const handelSubmit = (e: any) => {
        if (ErrorMsgNB.length > 0 || ErrorMsgTL.length > 0 || NumberQst == 0 || Title.length == 0)
            SetClicked(false);
        else
            SetClicked(true);
    };

    return (
        <div className="flex flex-col lg:flex-row w-full min-w-0 gap-6 p-4 sm:p-6 lg:p-8 bg-background mx-auto max-w-[1400px]">

            <div className="flex-1 min-w-0 flex flex-col order-2 lg:order-1">
                {clicked
                    ? <CreateQuiz numberQuestion={NumberQst} quizTitle={Title} setSummary={setSummary} />
                    : <CreateQuiz numberQuestion={0} quizTitle={''} setSummary={setSummary} />}

                {summary ? (
                    <div className="block lg:hidden mt-6 w-full">
                        <QuizSummary summarize={summary} />
                    </div>
                ) : null}
            </div>

            <div className={`${clicked ? 'hidden lg:block' : 'block'} order-1 lg:order-2 w-full lg:w-88 xl:w-96 shrink-0 h-fit`}>
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 sm:p-6 space-y-5">

                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Quiz Builder</span>
                            </div>
                            <h2 className="text-xl font-bold text-title">Create your quiz</h2>
                            <p className="text-xs sm:text-sm text-secondary mt-1">
                                Set the questions count and title to start building.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="flex items-center justify-between text-sm font-semibold text-title">
                            <span className="flex items-center gap-1.5">
                                <HelpCircle className="w-4 h-4 text-secondary" />
                                Number of questions
                            </span>
                            <span className="text-xs text-secondary font-normal">(5 to 20)</span>
                        </label>
                        <Input
                            type="number"
                            className="w-full"
                            disabled={clicked}
                            placeholder="e.g. 5"
                            onChange={HandelNumberQst}
                            error={ErrorMsgNB}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="flex items-center justify-between text-sm font-semibold text-title">
                            <span className="flex items-center gap-1.5">
                                <Layers className="w-4 h-4 text-secondary" />
                                Quiz title
                            </span>
                            <span className="text-xs text-secondary font-normal">Max 200</span>
                        </label>
                        <Input
                            type="text"
                            className="w-full"
                            value={Title}
                            disabled={clicked}
                            placeholder="e.g. C++ Pointers & Memory Management"
                            maxLength={200}
                            onChange={handelTitleQst}
                            error={ErrorMsgTL}
                        />
                    </div>

                    <Button
                        className="w-full font-semibold shadow-sm shadow-primary/20"
                        disabled={
                            ErrorMsgNB.length > 0 ||
                            ErrorMsgTL.length > 0 ||
                            NumberQst === 0 ||
                            Title.length === 0 ||
                            clicked
                        }
                        onClick={handelSubmit}
                    >
                        <span>Start Building Questions</span>
                    </Button>

                    <Divider dividerColor="border-gray-100" label="Or" textColor="text-secondary" />

                    <div className="space-y-2">
                        <p className="text-xs sm:text-sm font-medium text-secondary text-center">
                            Want to test your knowledge first?
                        </p>
                        <Link
                            href="/quizzes/home"
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-title hover:bg-gray-50 active:scale-[0.99] transition-all"
                        >
                            <span>Browse Community Quizzes</span>
                            <ArrowRight className="w-4 h-4 text-secondary" />
                        </Link>
                    </div>

                    <div className="hidden lg:block">
                        <QuizSummary summarize={summary} />
                    </div>
                </div>
            </div>
        </div>
    );
}

