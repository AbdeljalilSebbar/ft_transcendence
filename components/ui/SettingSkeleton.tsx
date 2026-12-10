
export default function AccountSkeleton() {
    return (
        <div className="mx-auto w-full max-w-364 px-4 py-10 sm:px-6 lg:px-8 animate-pulse">

            <div className="flex flex-wrap gap-4 mb-7">
                <div className="h-9 w-[138px] bg-gray-200 rounded-lg" />
                <div className="h-9 w-[138px] bg-gray-200 rounded-lg" />
            </div>

            <div className="bg-white rounded-xl shadow-md p-4">

                <div className="h-[200px] rounded-xl bg-gray-200 mb-5 flex items-end p-4">

                    <div className="flex items-center gap-4">

                        <div className="w-[72px] h-[88px] bg-gray-300 rounded-xl shrink-0" />

                        <div className="space-y-3">
                            <div className="h-9 w-[125px] bg-gray-300 rounded-md" />
                            <div className="h-3 w-[174px] max-w-full bg-gray-300 rounded" />
                        </div>

                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 px-3">

                    {Array.from({ length: 10 }).map((_, index) => (
                        <div key={index} className="space-y-2">

                            <div className="h-3 w-24 bg-gray-200 rounded" />

                            <div className="h-[30px] w-full bg-gray-100 border border-gray-200 rounded-md" />

                        </div>
                    ))}

                </div>

                <div className="flex items-center gap-6 mt-4 px-3">

                    <div className="h-9 w-[103px] bg-gray-200 rounded-md" />

                    <div className="h-9 w-[106px] bg-gray-200 rounded-md" />

                </div>

            </div>
        </div>
    );
}
