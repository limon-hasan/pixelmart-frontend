"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "sonner";
import { ApiError, apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { CartProvider } from "@/components/providers/CartProvider";
import type { AuthUser } from "@/types";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  refreshUser: () => Promise<AuthUser | null>;
  setUser: (user: AuthUser | null) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extractUserPayload(data: unknown): AuthUser | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  if (obj.user && typeof obj.user === "object") {
    return obj.user as AuthUser;
  }
  if (typeof obj._id === "string" || typeof obj.email === "string") {
    return obj as unknown as AuthUser;
  }
  return null;
}

async function fetchMeWithRetry(): Promise<AuthUser | null> {
  try {
    const res = await apiFetch<unknown>("/auth/me", { cache: "no-store" });
    return extractUserPayload(res.data);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.statusCode === 401 || error.statusCode === 403)
    ) {
      return null;
    }
    // Retry once in case Render cold-started on reload
    await new Promise((resolve) => setTimeout(resolve, 1500));
    try {
      const res = await apiFetch<unknown>("/auth/me", { cache: "no-store" });
      return extractUserPayload(res.data);
    } catch {
      return null;
    }
  }
}

export function AppProviders({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    setIsLoading(true);
    try {
      const resolved = await fetchMeWithRetry();
      setUser(resolved);
      return resolved;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const resolved = await fetchMeWithRetry();
      if (!cancelled) {
        setUser(resolved);
        setIsLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
      setUser(null);
      toast.success("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      refreshUser,
      setUser,
      signOut,
    }),
    [user, isLoading, refreshUser, signOut],
  );

  return (
    <AuthContext.Provider value={value}>
      <CartProvider>
        {children}
        <Toaster richColors position="top-right" closeButton />
      </CartProvider>
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AppProviders");
  }
  return context;
}
