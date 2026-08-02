"use client";

import { useEffect, type ReactNode } from "react";

import { useAuthStore } from "@/stores/auth-store";
import { bootstrapSession } from "@/lib/http";
import { usePathname } from "next/navigation";

interface AuthBootstrapProps {
  children: ReactNode;
}

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const pathname = usePathname();

  const initialized = useAuthStore((state) => state.initialized);

  const setInitialized = useAuthStore((state) => state.setInitialized);

  useEffect(() => {
    /*
     * There is normally no refresh token before logging in,
     * so do not call /refresh from the login page.
     */
    if (pathname === "/login") {
      setInitialized(true);
      return;
    }

    void bootstrapSession();
  }, [pathname, setInitialized]);

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Restoring session...
      </div>
    );
  }

  return children;
}
