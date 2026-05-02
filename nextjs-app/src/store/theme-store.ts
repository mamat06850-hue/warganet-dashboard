"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ThemeState {
  brightness: number;
  isLight: boolean;
  setBrightness: (val: number) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      brightness: 100,
      isLight: false,
      setBrightness: (val) =>
        set({
          brightness: val,
          isLight: val > 110,
        }),
    }),
    { name: "wt_theme" }
  )
);
