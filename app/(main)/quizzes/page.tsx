import CreateQuiz from "./quizCreation";
import QuizQuestions from "./quizQuestions";

export default function Quizzes()
{
    return (
        <>
            <div className="w-full bg-background min-h-full">
                <QuizQuestions />
            </div>
        </>
    )
}