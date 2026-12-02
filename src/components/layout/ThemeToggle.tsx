"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { motion } from "motion/react";

const THEME_KEY = "maskan-theme";

function getSavedTheme(): "light" | "dark" | null {
  try {
    const theme = window.localStorage.getItem(THEME_KEY);
    return theme === "light" || theme === "dark" ? theme : null;
  } catch {
    return null;
  }
}

function applyTheme(isDark: boolean) {
  document.documentElement.classList.toggle("dark", isDark);
}

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const systemPreference = window.matchMedia("(prefers-color-scheme: dark)");
    const syncTheme = () => {
      const savedTheme = getSavedTheme();
      const nextIsDark = savedTheme ? savedTheme === "dark" : systemPreference.matches;
      applyTheme(nextIsDark);
      setIsDark(nextIsDark);
    };

    syncTheme();
    systemPreference.addEventListener("change", syncTheme);
    return () => systemPreference.removeEventListener("change", syncTheme);
  }, []);

  function toggleTheme() {
    const nextIsDark = !document.documentElement.classList.contains("dark");
    try {
      window.localStorage.setItem(THEME_KEY, nextIsDark ? "dark" : "light");
    } catch {
      // Keep the selected theme for this page even if storage is unavailable.
    }
    applyTheme(nextIsDark);
    setIsDark(nextIsDark);
  }

  return (
    <motion.button
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={isDark}
      className="theme-toggle"
      onClick={toggleTheme}
      type="button"
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      transition={{ duration: 0.14 }}
    >
      {isDark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
    </motion.button>
  );
}
