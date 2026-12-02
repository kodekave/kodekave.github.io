"use client";

import { useEffect, useSyncExternalStore } from "react";
import { currentTheme, onTheme, setTheme, syncThemeColor, type Theme } from "@/lib/theme";

const subscribe = (notify: () => void) => onTheme(notify);
const server = (): Theme => "night";

/**
 * The Night / Day switch in the header: a half-filled disc that turns, and the
 * name of the theme it will switch to. Which name is drawn is the stylesheet's
 * call (kompound.css), read off <html>, so the right one is there on the first
 * paint and the server's markup never differs from the browser's. Same look and
 * behaviour as the switch on the static pages.
 */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, currentTheme, server);
  const next: Theme = theme === "day" ? "night" : "day";

  // The phone's address bar takes the page colour, also on the first load.
  useEffect(() => {
    syncThemeColor();
  }, [theme]);

  return (
    <button
      type="button"
      className="k-btn k-quiet"
      aria-label={`Switch to ${next === "day" ? "Day" : "Night"} mode`}
      onClick={() => setTheme(next)}
    >
      <span className="k-half" aria-hidden="true" />
      <span className="k-t-day">Day</span>
      <span className="k-t-night">Night</span>
    </button>
  );
}
