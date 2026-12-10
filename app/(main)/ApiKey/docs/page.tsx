import Link from "next/link";
import { ArrowLeft, BookOpen, KeyRound, ShieldAlert } from "lucide-react";

const METHOD_STYLES = {
    GET: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    POST: "bg-[#7367f0]/12 text-[#7367f0] border-[#7367f0]/25",
    PUT: "bg-amber-50 text-amber-700 border-amber-200/80",
    DELETE: "bg-rose-50 text-rose-700 border-rose-200/80",
} as const;

interface EndpointDoc {
    method: keyof typeof METHOD_STYLES;
    path: string;
    title: string;
    description: string;
    body?: string;
    response: string;
}

const ENDPOINTS: EndpointDoc[] = [
    {
        method: "GET",
        path: "/api/publicQuiz",
        title: "List all active quizzes",
        description:
            "Returns all non-deleted quizzes with their id, QuizTitle, questions_payload, created_at, ai_feedback, and creator info.",
        response: `200 OK — JSON array of quiz objects`,
    },
    {
        method: "GET",
        path: "/api/publicQuiz/{id}",
        title: "Get a single quiz by UUID",
        description:
            "Returns one active quiz by its UUID. Correct answers are omitted from the response.",
        response: `200 OK — { id, QuizTitle, questions_payload, created_at, ai_feedback }`,
    },
    {
        method: "POST",
        path: "/api/publicQuiz",
        title: "Create a new quiz",
        description:
            "Creates a quiz with 5–20 questions (type: \"radio\", \"checkbox\", or \"yesno\"; 2–10 choices each). username must match the API key owner.",
        body: `{
  "username": "Ahmed",
  "QuizTitle": "JavaScript Basics",
  "questions_payload": [
    {
      "questionTitle": "What is const?",
      "type": "radio",
      "choices": [
        { "id": "1", "text": "Block-scoped constant" },
        { "id": "2", "text": "Global variable" }
      ]
    }
  ],
  "right_answer": {
    "question-0-What is const?": "Block-scoped constant"
  },
  "ai_feedback": "Optional study summary"
}`,
        response: `201 Created — "quiz inserted succefully"`,
    },
    {
        method: "PUT",
        path: "/api/publicQuiz",
        title: "Rename your quiz",
        description:
            "Updates the title of an existing quiz owned by the API key user.",
        body: `{
  "username": "Ahmed",
  "OldQuizTitle": "JavaScript Basics",
  "NewQuizTitle": "Modern JavaScript Basics"
}`,
        response: `200 OK — "your quiz title has been successfully updated"`,
    },
    {
        method: "DELETE",
        path: "/api/publicQuiz",
        title: "Delete your quiz",
        description:
            "Soft-deletes an active quiz owned by the API key user.",
        body: `{
  "username": "Ahmed",
  "QuizTitle": "Modern JavaScript Basics"
}`,
        response: `200 OK — "your quiz is deleted succesfully"`,
    },
    {
        method: "POST",
        path: "/api/publicQuiz/{id}",
        title: "Submit quiz answers & get score",
        description:
            "Grades your answers server-side and saves the attempt. Keys must follow \"question-<index>-<questionTitle>\" with the choice text (or string[] for checkbox).",
        body: `{
  "answers": {
    "question-0-What is const?": "Block-scoped constant"
  }
}`,
        response: `201 Created — "your answers have been calculated and your score is 1"`,
    },
];

const STATUS_CODES = [
    { code: "200 / 201", text: "Success" },
    { code: "400", text: "Invalid JSON, UUID, or field validation error" },
    { code: "401", text: "Missing, expired, or invalid api-key" },
    { code: "403", text: "username does not match the API key owner" },
    { code: "404", text: "Quiz or user not found" },
    { code: "409", text: "QuizTitle already exists" },
    { code: "429", text: "Rate limit exceeded (3 requests / hour per IP)" },
];

export default function PublicApiDocsPage() {
    return (
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
            <div>
                <Link
                    href="/ApiKey"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold text-gray-600 hover:text-gray-900 transition-all shadow-2xs"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to API Keys</span>
                </Link>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#7367f0]/10 via-[#7367f0]/5 to-transparent border border-[#7367f0]/15 p-6 sm:p-8 backdrop-blur-xl">
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#7367f0]/20 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#7367f0]/15 text-[#7367f0]">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Public API Documentation</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                        How to Use the Public API
                    </h1>
                    <p className="text-xs sm:text-sm text-gray-600 max-w-2xl">
                        Simple guide for authenticating with your API key and working with all 6 quiz endpoints under{" "}
                        <code className="bg-white/80 px-1.5 py-0.5 rounded border border-purple-200/70 font-mono text-gray-800">
                            /api/publicQuiz
                        </code>
                        .
                    </p>
                </div>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100/90 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#7367f0] flex items-center justify-center border border-purple-100/80">
                        <KeyRound className="w-4 h-4 stroke-[2]" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-gray-900 tracking-tight">
                            1. Authentication & Rate Limit
                        </h2>
                        <p className="text-xs text-gray-500">Include your key on every request</p>
                    </div>
                </div>

                <ul className="space-y-2 text-xs sm:text-sm text-gray-600 leading-relaxed">
                    <li>
                        <strong className="text-gray-900">Header:</strong>{" "}
                        <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-xs text-gray-800">
                            api-key: &lt;your_api_key&gt;
                        </code>
                    </li>
                    <li>
                        <strong className="text-gray-900">Content-Type:</strong>{" "}
                        <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-xs text-gray-800">
                            application/json
                        </code>{" "}
                        for <code className="font-mono text-xs">POST</code>, <code className="font-mono text-xs">PUT</code>, and{" "}
                        <code className="font-mono text-xs">DELETE</code> requests
                    </li>
                    <li>
                        <strong className="text-gray-900">Rate Limit:</strong> 3 requests per hour per IP address (returns{" "}
                        <code className="bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded font-mono text-xs border border-amber-200/80">
                            429
                        </code>{" "}
                        when exceeded)
                    </li>
                </ul>

                <div className="rounded-2xl bg-[#1e1b2e] p-4 text-xs font-mono text-purple-100 overflow-x-auto">
                    <pre className="leading-relaxed">
                        <code>{`curl -X GET "https://localhost:8443/api/publicQuiz" \\
  -H "api-key: your_api_key_here"`}</code>
                    </pre>
                </div>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100/90 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] space-y-5">
                <div className="pb-3 border-b border-gray-100">
                    <h2 className="text-base font-bold text-gray-900 tracking-tight">
                        2. Public Endpoints (6)
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                        All endpoints accept and return JSON
                    </p>
                </div>

                <div className="space-y-4">
                    {ENDPOINTS.map((endpoint) => (
                        <div
                            key={`${endpoint.method}-${endpoint.path}`}
                            className="rounded-2xl bg-gray-50/70 border border-gray-100 p-4 sm:p-5 space-y-3"
                        >
                            <div className="flex flex-wrap items-center gap-2.5">
                                <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-mono font-bold border ${
                                        METHOD_STYLES[endpoint.method]
                                    }`}
                                >
                                    {endpoint.method}
                                </span>
                                <code className="text-xs sm:text-sm font-mono font-bold text-gray-900">
                                    {endpoint.path}
                                </code>
                                <span className="text-xs font-semibold text-gray-500">
                                    — {endpoint.title}
                                </span>
                            </div>

                            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                                {endpoint.description}
                            </p>

                            {endpoint.body && (
                                <div className="rounded-2xl bg-[#1e1b2e] p-4 text-xs font-mono text-purple-100 overflow-x-auto">
                                    <pre className="leading-relaxed">
                                        <code>{endpoint.body}</code>
                                    </pre>
                                </div>
                            )}

                            <p className="text-xs font-mono text-emerald-700 bg-emerald-50/80 border border-emerald-200/70 rounded-xl px-3 py-2">
                                Response: {endpoint.response}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100/90 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                    <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/80">
                        <ShieldAlert className="w-4 h-4 stroke-[2]" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-gray-900 tracking-tight">
                            3. Status Codes
                        </h2>
                        <p className="text-xs text-gray-500">Standard responses across the public API</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {STATUS_CODES.map((item) => (
                        <div
                            key={item.code}
                            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-gray-50/70 border border-gray-100 text-xs"
                        >
                            <span className="font-mono font-bold text-[#7367f0] shrink-0">
                                {item.code}
                            </span>
                            <span className="text-gray-600">{item.text}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
