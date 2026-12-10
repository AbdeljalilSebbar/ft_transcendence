export default function errorPage404() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-white px-6">
            <div className="flex flex-col items-center text-center">
                <div className="mb-6 flex items-center gap-4">
                    <span className="text-6xl font-bold text-[#7367f0]">
                        404
                    </span>
                    <div className="h-12 w-px bg-[#7367f0]"/>
                    <div className="text-left">
                        <h1 className="text-xl font-semibold text-gray-900">
                            Page not found
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            The page you're looking for doesn't exist or may have been moved.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}