"use server";

import { auth } from "@/auth";
import { getSessionUser } from "@/lib/auth";
import { cookies } from "next/headers";

export async function createSession(){
  try {
      const user = await getSessionUser();
      if (!user?.id) {
        return null;
      }
      return user.id;
  } catch {
    return null;
  }
}
