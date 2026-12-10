"use client";

import Spinner from "@/components/ui/Spinner";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}
