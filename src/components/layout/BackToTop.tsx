"use client";

import { ArrowUp } from "@/components/icons/ui";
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
      <ArrowUp />
    </button>
  );
}
