"use client";

import { scrollToTarget } from "@/lib/lenis";

export default function BackToTop({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        scrollToTarget(0);
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      className={`group inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors duration-200 hover:text-text ${className}`}
    >
      <span className="link-draw">Back to top</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path d="M8 13V3M4 7l4-4 4 4" strokeLinecap="square" />
      </svg>
    </button>
  );
}
