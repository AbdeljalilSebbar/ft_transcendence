"use client";

import Link from "next/link";
import Image from "next/image";
import { WifiOff, RotateCw, Home } from "lucide-react";

export default function OfflinePage() {
  const handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8f7fa] px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl p-8 shadow-[0_4px_24px_rgba(47,43,61,0.08)] border border-gray-100 text-center">
        <div className="w-24 h-24 mx-auto mb-6 relative">
          <Image
            src="/icons/icon-192x192.png"
            alt="Nataalmo Logo"
            fill
            className="object-contain"
            priority
            loading="eager"
          />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold mb-4 border border-amber-200">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Mode Hors Ligne</span>
        </div>
        <h1 className="text-2xl font-bold text-[#1E0B6B] mb-2">
          Connexion Perdue
        </h1>
        <p className="text-[#6D6B77] text-sm leading-relaxed mb-6">
          Il semble que vous n&apos;ayez plus de connexion internet. Vérifiez votre Wi-Fi ou vos données mobiles, ou réessayez.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleReload}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E0B6B] text-white font-medium text-sm hover:bg-[#2e1399] transition-colors shadow-sm cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
            <span>Réessayer</span>
          </button>

          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gray-100 text-[#444050] font-medium text-sm hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Accueil</span>
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 text-xs text-[#a8a6af]">
          Nataalmo Progressive Web App (Offline Mode)
        </div>
      </div>
    </div>
  );
}
