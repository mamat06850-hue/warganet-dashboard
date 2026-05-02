"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "admin" | "member";

export interface AuthSession {
  role: UserRole;
  memberId?: number;
  nama: string;
}

interface AuthState {
  session: AuthSession | null;
  setSession: (s: AuthSession | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      logout: () => set({ session: null }),
    }),
    { name: "wt_session" }
  )
);

export const useIsAdmin = () =>
  useAuthStore((s) => s.session?.role === "admin");
