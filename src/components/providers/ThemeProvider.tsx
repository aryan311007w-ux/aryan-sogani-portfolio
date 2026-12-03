"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Polarity = "light" | "dark";

interface ThemeContextValue {
  polarity: Polarity;
  setPolarity: (polarity: Polarity) => void;
  togglePolarity: () => void;
}

const STORAGE_KEY = "developer-hq-polarity";
const POLARITY_EVENT = "developer-hq-polarity-change";

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getClientSnapshot(): Polarity {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function getServerSnapshot(): Polarity {
  return "light";
}

function subscribePolarity(onStoreChange: () => void): () => void {
  const handleChange = () => onStoreChange();
  window.addEventListener("storage", handleChange);
  window.addEventListener(POLARITY_EVENT, handleChange);
  return () => {
    window.removeEventListener("storage", handleChange);
    window.removeEventListener(POLARITY_EVENT, handleChange);
  };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const polarity = useSyncExternalStore(
    subscribePolarity,
    getClientSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", polarity === "dark");
  }, [polarity]);

  const setPolarity = useCallback((next: Polarity) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write failures in restricted contexts.
    }
    window.dispatchEvent(new window.Event(POLARITY_EVENT));
  }, []);

  const togglePolarity = useCallback(() => {
    setPolarity(polarity === "light" ? "dark" : "light");
  }, [polarity, setPolarity]);

  return (
    <ThemeContext.Provider value={{ polarity, setPolarity, togglePolarity }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemePolarity(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemePolarity must be used within ThemeProvider");
  }
  return ctx;
}
