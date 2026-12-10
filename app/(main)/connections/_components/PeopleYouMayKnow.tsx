"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { User } from "../types";
import { Sparkles, UserPlus } from "lucide-react";

interface PeopleYouMayKnowProps {
  suggestions: User[];
  onConnect?: (user: User) => void;
}

export default function PeopleYouMayKnow({ suggestions, onConnect }: PeopleYouMayKnowProps) {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const ITEMS_PER_PAGE = 4;

  useEffect(() => {
    setCurrentPage(0);
  }, [suggestions]);

  const handlePageChange = (index: number) => {
    if (index === currentPage) return;
    setIsFading(true);
    setTimeout(() => {
      setCurrentPage(index);
      setIsFading(false);
    }, 150);
  };

  const handleNavigateToProfile = (userName?: string, id?: string) => {
    const target = userName || id;
    if (target) {
      router.push(`/profile/${target}`);
    }
  };

  const totalPages = Math.ceil(suggestions.length / ITEMS_PER_PAGE);
  const currentSuggestions = suggestions.slice(
    currentPage * ITEMS_PER_PAGE,
    (currentPage + 1) * ITEMS_PER_PAGE
  );

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-xs p-4 sm:p-6 w-full">
      <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#7367f0]/10 text-[#7367f0] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <h2 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight">
            People you may know
          </h2>
        </div>
        <span className="text-xs font-semibold text-gray-400">
          {suggestions.length} suggestions
        </span>
      </div>

      {suggestions.length === 0 ? (
        <p className="text-xs sm:text-sm text-gray-400 py-6 text-center">
          No new suggestions available right now.
        </p>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 gap-4 transition-opacity duration-150 ease-in-out ${
              isFading ? "opacity-0" : "opacity-100"
            }`}
          >
            {currentSuggestions.map((user: any) => {
              const avatarSrc = user.avatarUrl || user.avatar_url || "/images/profile-default.jpg";
              const coverSrc = user.profileCover || user.profile_cover || "/images/profile-banner.png";
              const fullName = `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Peer";

              return (
                <div
                  key={user.id}
                  onClick={() => handleNavigateToProfile(user.userName, user.id)}
                  className="border border-gray-100 rounded-2xl overflow-hidden flex flex-col items-center pb-4 text-center bg-white shadow-2xs hover:shadow-md hover:border-[#7367f0]/30 transition-all duration-200 group cursor-pointer"
                >

                  <div className="w-full h-18 relative overflow-hidden bg-linear-to-r from-[#7367f0]/15 via-indigo-100/40 to-purple-50">
                    <Image
                      src={coverSrc}
                      unoptimized={coverSrc.startsWith("/api/private-images/")}
                      alt={`${fullName} cover`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, 300px"
                      loading="eager"
                    />
                  </div>

                  <div className="relative -mt-8 mb-2 w-16 h-16 rounded-full overflow-hidden border-3 border-white shadow-xs group-hover:scale-105 transition-transform duration-200">
                    <Image
                      src={avatarSrc}
                      unoptimized={avatarSrc.startsWith("/api/private-images/")}
                      alt={fullName}
                      fill
                      className="object-cover"
                      sizes="64px"
                      loading="eager"
                    />
                  </div>

                  <div className="px-4 w-full flex-1 flex flex-col items-center justify-between">
                    <div className="w-full">
                      <h3 className="text-sm font-bold text-gray-900 truncate group-hover:text-[#7367f0] transition-colors">
                        {fullName}
                      </h3>
                      {user.userName && (
                        <p className="text-[11px] font-medium text-gray-400 -mt-0.5 mb-1 truncate">
                          @{user.userName}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 line-clamp-2 min-h-8 leading-relaxed">
                        {user.bio || user.institution_or_job || "Member of Nataalmo Learning Community"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onConnect?.(user);
                      }}
                      className="mt-4 w-full py-2 px-3 text-xs font-semibold rounded-xl bg-[#7367f0]/10 text-[#7367f0] hover:bg-[#7367f0] hover:text-white transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Connect</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-6 pt-2">
              {Array.from({ length: totalPages }).map((_, index) => {
                const isActive = currentPage === index;
                return (
                  <button
                    key={index}
                    onClick={() => handlePageChange(index)}
                    aria-label={`Go to page ${index + 1}`}
                    className={`cursor-pointer transition-all duration-200 rounded-full ${
                      isActive
                        ? "w-6 h-2 bg-[#7367f0]"
                        : "w-2 h-2 bg-gray-200 hover:bg-gray-300"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
