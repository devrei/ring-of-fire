"use client";

import { useSyncExternalStore } from "react";

import { applyTheme, isTheme, type Theme, THEMES, THEME_STORAGE_KEY } from "@/lib/theme";

import styles from "./ThemeControl.module.css";

export function ThemeControl(props: {
  label: string;
  labels: Record<Theme, string>;
}) {
  const theme = useSyncExternalStore(
    (notify) => {
      window.addEventListener("themechange", notify);
      return () => window.removeEventListener("themechange", notify);
    },
    () => {
      try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        return isTheme(stored) ? stored : "system";
      } catch {
        return "system";
      }
    },
    () => "system",
  );

  function choose(next: Theme) {
    applyTheme(next);
    try {
      if (next === "system") localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // The visual choice still applies for this page even without persistence.
    }
    window.dispatchEvent(new Event("themechange"));
  }

  return (
    <div className={styles.control} role="group" aria-label={props.label}>
      {THEMES.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => choose(value)}
          title={props.labels[value]}
        >
          <ThemeIcon theme={value} />
          <span className="visually-hidden">{props.labels[value]}</span>
        </button>
      ))}
    </div>
  );
}

function ThemeIcon({ theme }: { theme: Theme }) {
  if (theme === "light") {
    return <svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="10" cy="10" r="3.2" /><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M16 4l-1.4 1.4M5.4 14.6 4 16" /></svg>;
  }
  if (theme === "dark") {
    return <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M16.8 12.5A7.2 7.2 0 0 1 7.5 3.2 7.2 7.2 0 1 0 16.8 12.5Z" /></svg>;
  }
  return <svg aria-hidden="true" viewBox="0 0 20 20"><rect x="2.5" y="3" width="15" height="10.5" rx="1.5" /><path d="M7 17h6M10 13.5V17" /></svg>;
}
