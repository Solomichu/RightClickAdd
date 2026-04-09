import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";

const STORAGE_KEY = "theme-override";

function getSystemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function hexToHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

export function useTheme() {
  const [override, setOverride] = useState(() => {
    return localStorage.getItem(STORAGE_KEY);
  });

  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const theme = override || systemTheme;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e) => setSystemTheme(e.matches ? "dark" : "light");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Load Windows accent color and derive all accent variants
  useEffect(() => {
    invoke("get_accent_color")
      .then((hex) => {
        const root = document.documentElement;
        const [h, s, l] = hexToHsl(hex);

        root.style.setProperty("--accent", hex);

        if (theme === "dark") {
          root.style.setProperty("--accent-hover", `hsl(${h}, ${s}%, ${Math.max(l - 8, 10)}%)`);
          root.style.setProperty("--accent-dim", `hsla(${h}, ${s}%, ${l}%, 0.12)`);
          root.style.setProperty("--accent-subtle", `hsla(${h}, ${s}%, ${l}%, 0.06)`);
          root.style.setProperty("--stroke-focus", hex);
          root.style.setProperty("--toggle-on", hex);
          // Dark text on bright accent, light text on dark accent
          root.style.setProperty("--text-on-accent", l > 55 ? "#1a1a1a" : "#ffffff");
          root.style.setProperty("--toggle-thumb-on", l > 55 ? "#1a1a1a" : "#ffffff");
        } else {
          root.style.setProperty("--accent-hover", `hsl(${h}, ${s}%, ${Math.max(l - 10, 10)}%)`);
          root.style.setProperty("--accent-dim", `hsla(${h}, ${s}%, ${l}%, 0.10)`);
          root.style.setProperty("--accent-subtle", `hsla(${h}, ${s}%, ${l}%, 0.06)`);
          root.style.setProperty("--stroke-focus", hex);
          root.style.setProperty("--toggle-on", hex);
          root.style.setProperty("--text-on-accent", l > 55 ? "#1a1a1a" : "#ffffff");
          root.style.setProperty("--toggle-thumb-on", l > 55 ? "#1a1a1a" : "#ffffff");
        }
      })
      .catch(() => { /* fallback to CSS defaults */ });
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    setOverride(next);
    localStorage.setItem(STORAGE_KEY, next);
  }, [theme]);

  const resetToSystem = useCallback(() => {
    setOverride(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { theme, toggleTheme, resetToSystem, isOverridden: override !== null };
}
