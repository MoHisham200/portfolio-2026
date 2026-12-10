"use client";

import type { ReactNode } from "react";

/**
 * The block at the end of a case study. It waits, stuck to the bottom of the
 * screen, behind the page above it, which slides away to uncover it. A keyboard
 * user who tabs into it is taken to the end of the page, where it is uncovered.
 */
export default function NextCase({ children }: { children: ReactNode }) {
  return (
    <nav
      aria-label="More projects"
      className="sticky bottom-0 z-0"
      onFocus={(e) => {
        const main = document.getElementById("main");
        if (!main || !e.target.matches(":focus-visible")) return;
        const end = main.offsetTop + main.offsetHeight - window.innerHeight;
        if (window.scrollY < end - 4) window.scrollTo({ top: end, behavior: "instant" });
      }}
    >
      {children}
    </nav>
  );
}
