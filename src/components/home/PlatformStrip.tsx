"use client";

import { useState } from "react";

const platforms = [
  "Salla",
  "Zid",
  "Shopify",
  "WordPress",
  "WooCommerce",
  "EasyOrder",
  "Rekaz",
  "Next.js",
  "React",
];

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {platforms.map((p) => (
        <li key={p} className="flex items-center">
          <span className="px-[clamp(1.25rem,3vw,2.75rem)] font-mono text-[clamp(1.125rem,0.9rem+1vw,1.75rem)] tracking-tight text-muted transition-colors duration-200 hover:text-text">
            {p}
          </span>
          <span aria-hidden="true" className="size-1.5 bg-accent/70" />
        </li>
      ))}
    </ul>
  );
}

/**
 * The platforms Mohamed ships on, as a slow mono strip. Pauses on hover/focus and
 * has its own pause button (moving content longer than 5s needs one, WCAG 2.2.2).
 * Under reduced motion it stops and the first row stays readable.
 */
export default function PlatformStrip() {
  const [paused, setPaused] = useState(false);
  return (
    <section aria-label="Platforms I build on" className="relative border-b border-line py-8 md:py-10">
      <div
        data-paused={paused || undefined}
        className="marquee relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
      >
        <div className="marquee__track flex w-max">
          <Row />
          <Row hidden />
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? "Play the platform strip" : "Pause the platform strip"}
        className="marquee__toggle absolute right-(--gutter) bottom-2 inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 font-mono text-xs text-subtle transition-colors duration-200 hover:text-text active:scale-[0.97]"
      >
        <svg aria-hidden="true" viewBox="0 0 10 10" className="size-2.5" fill="currentColor">
          {paused ? <path d="M2 1l7 4-7 4z" /> : <path d="M2 1h2v8H2zM6 1h2v8H6z" />}
        </svg>
        {paused ? "Play" : "Pause"}
      </button>
    </section>
  );
}
