"use client";

import { effect } from "@/lib/effects";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  function toggle() {
    effect("switch", 0.8);
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }

  // Both icons render; CSS picks one, so server and browser markup always match.
  return (
    <button
      type="button"
      className="theme"
      aria-label="Toggle dark mode"
      onClick={toggle}
    >
      <Moon size={18} className="moon" />
      <Sun size={18} className="sun" />
    </button>
  );
}
