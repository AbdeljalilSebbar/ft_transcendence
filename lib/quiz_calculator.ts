const toArray = (v: any): string[] => v === undefined || v === null || v === '' ? [] : Array.isArray(v) ? v : [v];

export function calculatingScore( userAnswers: any, rightAnswers: any,questions: any[])
{
    let counter = 0;

    questions.forEach((q, i) => {
        const key = `question-${i}-${q.questionTitle}`; 
        const user = toArray(userAnswers?.[key]).sort();
        const right = toArray(rightAnswers?.[key]).sort();

        const isCorrect = user.length === right.length && user.every((val, idx) => val === right[idx]);

        if (isCorrect)
            counter++;
    });

    return counter;
}