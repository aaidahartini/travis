import { useEffect, useState } from "react";

const KEY = "travis-theme";

export default function useTheme() {
  // Read the saved choice once; fall back to light if storage is blocked.
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem(KEY) || "light"; } catch { return "light"; }
  });

  // Whenever theme changes: put/remove "dark" on <html> and save it.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try { localStorage.setItem(KEY, theme); } catch {}
  }, [theme]);

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  return { theme, toggle };
}