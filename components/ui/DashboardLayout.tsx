"use client";

import Navbar from "@/components/ui/Navbar";
import Sidebar from "@/components/ui/Sidebar";
import { ReactNode, useState } from "react";
import { LegalFooter } from "./footer";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-45 md:hidden transition-all duration-300"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        <Navbar toggleSidebar={() => setMobileOpen(!mobileOpen)} />
        <div className="flex-1 w-full overflow-y-auto flex flex-col">
          <main className="flex-1 w-full">
            {children}
          </main>
          <LegalFooter />
        </div>
      </div>
    </div>
  );
}
