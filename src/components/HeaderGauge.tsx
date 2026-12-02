"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * The ruled edge under the header. A thin line and a tick follow how far down
 * the page you are, as on the static pages. The scroll position is read into a
 * CSS variable and never into React state, so scrolling re-renders nothing.
 */
export default function HeaderGauge() {
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.setProperty("--p", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [path]);

  return (
    <div ref={ref} className="k-gauge" aria-hidden="true">
      <i />
      <b />
    </div>
  );
}
