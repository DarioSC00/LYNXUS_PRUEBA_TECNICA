"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { AuthSession, User } from "@/domain/types";
import { STORAGE_KEYS } from "@/domain/constants";
import { useServices } from "@/core/di/ServiceProvider";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  setSession: (session: AuthSession) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { storage } = useServices();
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const storedToken = storage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const storedUser = storage.getJson<User>(STORAGE_KEYS.USER);
    setToken(storedToken);
    setUser(storedUser);
    setIsHydrated(true);
  }, [storage]);

  const setSession = useCallback(
    (session: AuthSession) => {
      storage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.access_token);
      storage.setJson(STORAGE_KEYS.USER, session.user);
      setToken(session.access_token);
      setUser(session.user);
    },
    [storage]
  );

  const logout = useCallback(() => {
    storage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    storage.removeItem(STORAGE_KEYS.USER);
    storage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    setToken(null);
    setUser(null);
    router.replace("/login");
  }, [router, storage]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      isHydrated,
      setSession,
      logout,
    }),
    [user, token, isHydrated, setSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
