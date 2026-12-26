"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      className="flex w-full cursor-pointer items-center justify-between rounded-[8px] border border-border bg-background px-3 py-2 text-[13px] font-medium text-foreground transition-colors hover:border-primary"
    >
      <span>{isDark ? "Dark theme" : "Light theme"}</span>
      {isDark ? (
        <Moon className="h-4 w-4 text-primary" />
      ) : (
        <Sun className="h-4 w-4 text-primary" />
      )}
    </button>
  );
}
