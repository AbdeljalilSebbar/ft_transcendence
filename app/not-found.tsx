import Link from "next/link";

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50/50 px-4">
            <div className="max-w-md w-full text-center py-12">
                <span className="text-8xl font-black text-gray-200 select-none">
                    404
                </span>

                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl mt-4">
                    Page not found
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Sorry, this page doesn&apos;t exist or has been moved.
                </p>

                <div className="mt-6">
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center justify-center rounded-lg bg-[#7367f0] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#5e50ee] transition-colors"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
