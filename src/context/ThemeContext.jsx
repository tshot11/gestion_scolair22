import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useApp } from "./AppContext";

const ThemeContext = createContext(null);

const SYSTEM_MEDIA_QUERY = "(prefers-color-scheme: dark)";

function getSystemTheme() {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia(SYSTEM_MEDIA_QUERY).matches ? "dark" : "light";
}

function getStorageKey(currentUser) {
  if (!currentUser) return "gs_theme_guest";
  const identifier = currentUser.id || currentUser.email || currentUser.username || "guest";
  return `gs_theme_user_${String(identifier).toLowerCase()}`;
}

export function ThemeProvider({ children }) {
  const { currentUser } = useApp();
  const storageKey = useMemo(() => getStorageKey(currentUser), [currentUser]);

  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const [themePreference, setThemePreferenceState] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === "light" || saved === "dark" || saved === "system") {
        return saved;
      }
    } catch {
      // Ignore storage read errors
    }
    return "system";
  });

  // Load saved preference whenever active user changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === "light" || saved === "dark" || saved === "system") {
        setThemePreferenceState(saved);
      } else {
        setThemePreferenceState("system");
      }
    } catch {
      setThemePreferenceState("system");
    }
  }, [storageKey]);

  // Listen to OS/browser system color scheme changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia(SYSTEM_MEDIA_QUERY);
    const onChange = (e) => setSystemTheme(e.matches ? "dark" : "light");
    if (mql.addEventListener) {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    mql.addListener(onChange);
    return () => mql.removeListener(onChange);
  }, []);

  const resolvedTheme =
    themePreference === "system" ? systemTheme : themePreference;
  const isDark = resolvedTheme === "dark";

  // Sync <html> class, data-theme attribute, meta theme-color, and active pre-paint key
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.setAttribute("data-theme", resolvedTheme);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", isDark ? "#071123" : "#F6F7F9");
    }

    try {
      localStorage.setItem("gs_theme_active", themePreference);
    } catch {
      // Ignore storage write errors
    }
  }, [isDark, resolvedTheme, themePreference]);

  const setThemePreference = (nextMode) => {
    const valid =
      nextMode === "light" || nextMode === "dark" || nextMode === "system"
        ? nextMode
        : "system";
    setThemePreferenceState(valid);
    try {
      localStorage.setItem(storageKey, valid);
      localStorage.setItem("gs_theme_active", valid);
    } catch {
      // Ignore storage write errors
    }
  };

  const toggleTheme = () => {
    const next = isDark ? "light" : "dark";
    setThemePreference(next);
  };

  const value = useMemo(
    () => ({
      themePreference,
      resolvedTheme,
      systemTheme,
      isDark,
      setThemePreference,
      toggleTheme,
    }),
    [themePreference, resolvedTheme, systemTheme, isDark, storageKey]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      themePreference: "system",
      resolvedTheme: "light",
      systemTheme: "light",
      isDark: false,
      setThemePreference: () => {},
      toggleTheme: () => {},
    };
  }
  return ctx;
}
