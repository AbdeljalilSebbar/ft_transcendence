"use client";

import { MessageSquareDashed } from "lucide-react";

export default function ChatDashboard() {
  return (
    <div className="flex flex-col h-full bg-white font-sans">
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50/40 min-h-0 min-w-0 gap-4 p-8 text-center">
        <div className="relative mb-2">
          <img
            src="/no-conversation.png"
            alt="No conversation selected"
            className="w-full max-w-xs sm:max-w-sm h-auto object-contain opacity-90 transition-transform duration-300 hover:scale-[1.02]"
          />
        </div>
        <div className="max-w-sm space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-1">
            <MessageSquareDashed className="w-3.5 h-3.5" />
            <span>Direct Messaging</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-title">Select a conversation</h2>
          <p className="text-xs sm:text-sm text-secondary leading-relaxed">
            Choose a contact or conversation from the sidebar to chat, share ideas, and collaborate in real time.
          </p>
        </div>
      </div>
    </div>
  );
}

