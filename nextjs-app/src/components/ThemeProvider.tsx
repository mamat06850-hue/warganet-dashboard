"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/store/theme-store";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { brightness, isLight } = useThemeStore();

  useEffect(() => {
    document.body.classList.toggle("theme-light", isLight);
    const app = document.getElementById("dashboard-app");
    if (app) app.style.filter = `brightness(${brightness / 100})`;
  }, [brightness, isLight]);

  return <>{children}</>;
}
