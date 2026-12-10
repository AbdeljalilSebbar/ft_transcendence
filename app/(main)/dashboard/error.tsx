"use client";

import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="min-h-[400px] flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-2xl max-w-md w-full">
        <h2 className="text-xl font-bold mb-2">Something went wrong!</h2>
        <p className="text-sm opacity-80 mb-6">
          {error?.message || "An unexpected error occurred while loading the dashboard."}
        </p>
        <button
          onClick={() => reset()}
          className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-medium transition cursor-pointer"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
