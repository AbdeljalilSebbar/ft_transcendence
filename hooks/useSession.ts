"use client";

import { useState, useEffect } from "react";
import { createSession } from "@/app/cookies/cookies";

export function useSession() {
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function resolve() {
      try {
        const id = await createSession();
        if (id && isMounted) {
          setSessionId(id);
          return;
        }
      } catch { }

      try {
        const res = await fetch("/api/auth/checkauth");
        if (res.ok) {
          const data = await res.json();
          if (data?.authenticated && data?.id && isMounted) {
            setSessionId(data.id);
          }
        }
      } catch { }
    }

    resolve();

    return () => {
      isMounted = false;
    };
  }, []);

  return sessionId;
}
