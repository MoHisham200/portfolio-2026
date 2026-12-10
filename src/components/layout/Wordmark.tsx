"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { inView, useMotion } from "@/lib/motion";
import { site } from "@/lib/site";

/**
 * The name, as wide as the page. Its letters rise out of a mask when it scrolls
 * into view. Already on screen, or reduced motion: simply there.
 */
export default function Wordmark() {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useMotion(
    ({ gsap, SplitText }) => {
      const el = root.current?.querySelector("p");
      if (!el || inView(el)) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(el, { type: "words,chars", mask: "chars" });
        gsap.from(split.chars, {
          yPercent: 105,
          duration: 0.9,
          ease: "mh-out",
          stagger: 0.035,
          scrollTrigger: { trigger: el, start: "top 95%", once: true },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    [pathname],
    root,
  );

  return (
    <div ref={root} className="@container select-none" aria-hidden="true">
      <p className="wordmark">
        {site.name.split(" ").map((word) => (
          <span key={word} className="inline-block">
            {word}
          </span>
        ))}
      </p>
    </div>
  );
}
