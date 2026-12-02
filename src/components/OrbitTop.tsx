"use client";

import { useEffect, useRef } from "react";
import { CORNER_SVG } from "@/lib/kmark";

/**
 * The corner button: back to the top. Its orbit and node turn with the scroll
 * position and finish where the logo puts them. It shows after the first
 * screen and steps aside while the footer sign-off is in view.
 */
export default function OrbitTop() {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const btn = ref.current;
    if (!btn) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const orb = btn.querySelector(".orb");
    let aside = false;

    const turn = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
      if (!calm && orb) {
        orb.setAttribute("transform", `rotate(${((p - 1) * 360).toFixed(1)} 50 50)`);
      }
      btn.classList.toggle("up", window.scrollY > window.innerHeight * 0.8 && !aside);
    };

    window.addEventListener("scroll", turn, { passive: true });
    window.addEventListener("resize", turn);

    let io: IntersectionObserver | undefined;
    const sign = document.querySelector(".k-signoff");
    if (sign && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          aside = entries.some((e) => e.isIntersecting);
          turn();
        },
        { rootMargin: "0px 0px -20% 0px" },
      );
      io.observe(sign);
    }
    turn();

    return () => {
      window.removeEventListener("scroll", turn);
      window.removeEventListener("resize", turn);
      io?.disconnect();
    };
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      className="k-top"
      aria-label="Back to top"
      onClick={() => {
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
      }}
      dangerouslySetInnerHTML={{ __html: CORNER_SVG }}
    />
  );
}
