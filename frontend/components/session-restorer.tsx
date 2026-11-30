"use client";

import { useEffect } from "react";
import { refreshSession } from "@/lib/api";
import { useSession } from "@/store/session";

export function SessionRestorer() {
  useEffect(() => {
    refreshSession()
      .then((result) => {
        if (result?.user && result.session.accessToken) {
          useSession.getState().setSession(result.session.accessToken, result.user);
        }
      })
      .catch((error: unknown) => console.error("Could not restore the VIHAGA session", error));
  }, []);
  return null;
}
