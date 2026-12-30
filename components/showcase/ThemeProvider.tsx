"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Theme = "dark" | "light" | "system";

type ThemeContextValue = {
  theme: Theme;
  resolved: "dark" | "light";
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  resolved: "dark",
  setTheme: () => {},
});

const STORAGE_KEY = "motion-lab-theme";
const THEME_EVENT = "motion-lab-theme-change";
const LIGHT_QUERY = "(prefers-color-scheme: light)";

function isTheme(value: string | null): value is Theme {
  return value === "dark" || value === "light" || value === "system";
}

function getStoredTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isTheme(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

function getServerTheme(): Theme {
  return "system";
}

function subscribeTheme(onStoreChange: () => void) {
  const onCustomChange = () => onStoreChange();
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(THEME_EVENT, onCustomChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(THEME_EVENT, onCustomChange);
  };
}

function subscribeMedia(onStoreChange: () => void) {
  const media = window.matchMedia(LIGHT_QUERY);
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getSystemPrefersLight() {
  return window.matchMedia(LIGHT_QUERY).matches;
}

function getServerPrefersLight() {
  return false;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // useSyncExternalStore reads localStorage/media without an extra dark-theme
  // intermediate commit, while keeping server & hydration HTML identical.
  const theme = useSyncExternalStore(
    subscribeTheme,
    getStoredTheme,
    getServerTheme,
  );
  const systemPrefersLight = useSyncExternalStore(
    subscribeMedia,
    getSystemPrefersLight,
    getServerPrefersLight,
  );

  const resolved: "dark" | "light" =
    theme === "system"
      ? systemPrefersLight
        ? "light"
        : "dark"
      : theme;

  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
  }, [resolved]);

  const setTheme = useCallback(
    (next: Theme) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage failures (private mode / quota) and still switch live.
      }
      document.documentElement.dataset.theme =
        next === "system"
          ? window.matchMedia(LIGHT_QUERY).matches
            ? "light"
            : "dark"
          : next;
      window.dispatchEvent(new Event(THEME_EVENT));
    },
    [],
  );

  return (
    <ThemeContext.Provider value={{ theme, resolved, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
