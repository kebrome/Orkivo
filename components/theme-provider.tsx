"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

type Theme = "light" | "dark";
export type ThemePreference = Theme | "system";
type ThemeContextValue = {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  toggleTheme: () => void;
};

const storageKey = "team-planner-theme";
const subscribers = new Set<() => void>();
const ThemeContext = createContext<ThemeContextValue | null>(null);

function getPreferenceSnapshot(): ThemePreference {
  const storedTheme = window.localStorage.getItem(storageKey);

  if (
    storedTheme === "light" ||
    storedTheme === "dark" ||
    storedTheme === "system"
  ) {
    return storedTheme;
  }

  return "system";
}

function getThemeSnapshot(): Theme {
  const preference = getPreferenceSnapshot();
  if (preference !== "system") {
    return preference;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function subscribeToTheme(onChange: () => void) {
  subscribers.add(onChange);
  window.addEventListener("storage", onChange);

  const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
  colorScheme.addEventListener("change", onChange);

  return () => {
    subscribers.delete(onChange);
    window.removeEventListener("storage", onChange);
    colorScheme.removeEventListener("change", onChange);
  };
}

function getServerThemeSnapshot(): Theme {
  return "light";
}

function getServerPreferenceSnapshot(): ThemePreference {
  return "system";
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }

  return context;
}

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const preference = useSyncExternalStore(
    subscribeToTheme,
    getPreferenceSnapshot,
    getServerPreferenceSnapshot,
  );
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function setPreference(nextPreference: ThemePreference) {
    window.localStorage.setItem(storageKey, nextPreference);
    subscribers.forEach((onChange) => onChange());
  }

  function toggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setPreference(nextTheme);
  }

  return (
    <ThemeContext.Provider
      value={{ theme, preference, setPreference, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
