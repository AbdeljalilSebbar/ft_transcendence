'use client'
import { ArrowLeft } from "lucide-react";
import ChatList from "./ChatList";
import { usePathname, useRouter } from "next/navigation";

export default function ChatLayout({ children }: any) {
    const pathname = usePathname();
    const router = useRouter();
    const isChatSelected = pathname.split("/").length > 2;

    return (
        <div className="flex flex-col bg-background font-sans" style={{ height: 'calc(100vh - 72px)' }}>
            <div className="flex flex-1 overflow-hidden p-0 md:p-4 lg:p-6 max-w-[1440px] mx-auto w-full h-full">
                <div className="flex w-full bg-white md:rounded-2xl shadow-[0_4px_24px_rgba(47,43,61,0.08)] border border-gray-100/90 overflow-hidden">

                    <div className={`${isChatSelected ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-[340px] flex-col border-r border-gray-100 bg-white shrink-0`}>
                        <ChatList />
                    </div>

                    <main className={`${isChatSelected ? 'flex' : 'hidden md:flex'} flex-1 flex-col min-w-0 bg-white overflow-hidden`}>

                        {isChatSelected && (
                            <div className="md:hidden flex items-center gap-2 px-3.5 py-2.5 border-b border-gray-100 bg-white shrink-0">
                                <button 
                                    onClick={() => router.push('/chat')}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-secondary hover:text-title hover:bg-gray-100/80 rounded-lg transition-colors"
                                >
                                    <ArrowLeft className="w-4 h-4 text-primary" />
                                    <span>All Messages</span>
                                </button>
                            </div>
                        )}
                        {children}

                    </main>

                </div>
            </div>
        </div>
    );
}

