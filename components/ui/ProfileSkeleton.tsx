
export default function ProfileSkeleton() {
    return (
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 animate-pulse">
            <div className="bg-white rounded-xl shadow-md overflow-hidden mb-4">
                <div className="h-[180px] bg-gray-200" />
                <div className="relative px-6 pb-5 pt-2">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="-mt-12 sm:-mt-12 ml-0 sm:ml-12 w-24 h-24 rounded-full border-4 border-white bg-gray-300 shadow-md shrink-0" />
                        <div className="flex-1 space-y-3">
                            <div className="h-5 w-40 bg-gray-200 rounded" />

                            <div className="flex flex-wrap gap-4">
                                <div className="h-3 w-36 bg-gray-200 rounded" />
                                <div className="h-3 w-24 bg-gray-200 rounded" />
                                <div className="h-3 w-32 bg-gray-200 rounded" />
                            </div>
                        </div>
                        <div className="h-10 w-28 bg-gray-200 rounded-md" />
                    </div>
                </div>
            </div>
            <div className="flex flex-wrap gap-3 mb-7">
                {[1, 2, 3, 4].map((item) => (
                    <div
                        key={item}
                        className="h-9 w-32 bg-gray-200 rounded-lg"
                    />
                ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-4">
                <div className="space-y-4">
                    <div className="bg-white rounded-xl shadow-md p-5 space-y-5">

                        <div className="h-4 w-16 bg-gray-200 rounded" />
                        {[1, 2, 3, 4, 5, 6].map((item) => (
                            <div key={item} className="flex items-center gap-3">
                                <div className="w-4 h-4 bg-gray-200 rounded shrink-0" />
                                <div className="h-3 w-20 bg-gray-200 rounded" />
                                <div className="h-3 flex-1 bg-gray-200 rounded" />
                            </div>
                        ))}
                        <div className="pt-2 space-y-5">
                            <div className="h-4 w-24 bg-gray-200 rounded" />

                            {[1, 2].map((item) => (
                                <div key={item} className="flex items-center gap-3">
                                    <div className="w-4 h-4 bg-gray-200 rounded shrink-0" />
                                    <div className="h-3 w-20 bg-gray-200 rounded" />
                                    <div className="h-3 flex-1 bg-gray-200 rounded" />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow-md p-5 space-y-5">

                        <div className="h-4 w-24 bg-gray-200 rounded" />

                        {[1, 2, 3].map((item) => (
                            <div key={item} className="flex items-center gap-3">
                                <div className="w-4 h-4 bg-gray-200 rounded" />
                                <div className="h-3 w-28 bg-gray-200 rounded" />
                                <div className="h-3 w-10 bg-gray-200 rounded" />
                            </div>
                        ))}
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="bg-white rounded-xl shadow-md p-5 space-y-3">

                        <div className="h-4 w-36 bg-gray-200 rounded mb-4" />

                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="border border-gray-200 rounded-xl p-3 space-y-3"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-gray-200 rounded-lg shrink-0" />

                                    <div className="flex-1 space-y-2">
                                        <div className="h-3 w-32 bg-gray-200 rounded" />
                                        <div className="h-3 w-40 bg-gray-200 rounded" />
                                    </div>
                                    <div className="h-3 w-20 bg-gray-200 rounded hidden sm:block" />
                                </div>

                                <div className="flex gap-2 ml-11">
                                    <div className="h-4 w-12 bg-gray-200 rounded" />
                                    <div className="h-4 w-24 bg-gray-200 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="bg-white rounded-xl shadow-md p-5 min-h-[270px]">

                        <div className="h-4 w-16 bg-gray-200 rounded" />
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">

                            <div className="w-16 h-16 bg-gray-200 rounded-2xl" />

                            <div className="h-5 w-32 bg-gray-200 rounded" />

                            <div className="h-3 w-56 max-w-full bg-gray-200 rounded" />
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
