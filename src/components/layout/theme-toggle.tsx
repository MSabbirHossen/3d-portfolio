"use client";

import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { setTheme, useThemeChoice, type ThemeChoice } from "@/lib/theme";

const options: Record<ThemeChoice, { icon: typeof Sun; next: ThemeChoice }> = {
  system: { icon: Monitor, next: "light" },
  light: { icon: Sun, next: "dark" },
  dark: { icon: Moon, next: "system" },
};

export function ThemeToggle() {
  const choice = useThemeChoice();
  const { icon: Icon, next } = options[choice];
  const label = `Theme: ${choice}. Switch to ${next}`;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={label}
      title={label}
      className="inline-flex size-11 items-center justify-center rounded-input text-soft transition-colors duration-150 hover:bg-raised hover:text-text"
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
}
