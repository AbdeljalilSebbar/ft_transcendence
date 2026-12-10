"use client";

import useSWR from "swr";

const fetcher = async (url: string) => {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
};

export interface CurrentUser {
  id: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  userName?: string | null;
  email: string;
  avatarUrl?: string | null;
  status?: string | null;
  institutionOrJob?: string | null;
}

export function useCurrentUser() {
  const { data, error, isLoading, mutate } = useSWR<{ user: CurrentUser | null }>(
    "/api/auth/me",
    fetcher,
    {
      revalidateOnFocus: true,
      dedupingInterval: 5000,
    }
  );

  const user = data?.user || null;

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
    } catch (e) {
      console.error("Logout error", e);
    } finally {
      window.location.href = "/login";
    }
  };

  return {
    user,
    isLoading,
    isError: error,
    mutate,
    logout,
  };
}