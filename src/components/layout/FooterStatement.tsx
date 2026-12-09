"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import Button from "@/components/ui/Button";
import Magnetic from "@/components/ui/Magnetic";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { site } from "@/lib/site";
import { onIdle } from "@/lib/idle";

/**
 * The site's one closing call to action, at the top of the footer on every page.
 * Its words light from dim to full as you scroll into it (scrubbed, read at your
 * own pace). Hidden on /contact, where the whole page is already the action.
 * Reduced motion: shown at full strength.
 */
export default function FooterStatement() {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLHeadingElement>(null);
  const hidden = pathname === "/contact";

  useGSAP(
    () => {
      if (hidden) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = text.current;
        if (!el) return;
        // Far below the fold: split once the browser is idle, not during hydration.
        let split: SplitText | null = null;
        const cancel = onIdle(() => {
          split = SplitText.create(el, { type: "words" });
          gsap.fromTo(
            split.words,
            // 0.4 keeps the dim words above 3:1 (large-text contrast) on the footer ground
            { opacity: 0.4 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 55%", scrub: true },
            },
          );
        });
        return () => {
          cancel();
          split?.revert();
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [hidden], revertOnUpdate: true },
  );

  if (hidden) return null;

  return (
    <div
      ref={root}
      className="flex flex-col gap-10 border-b border-line pb-16 lg:flex-row lg:items-end lg:justify-between"
    >
      <h2 ref={text} className="max-w-[18ch] text-[clamp(2.5rem,1.6rem+3.8vw,5rem)] leading-[1]">
        Have a store to launch, a site to fix or an idea to build? Tell me about it.
      </h2>
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
        <Magnetic>
          <Button href="/contact" size="lg" arrow>
            Start a project
          </Button>
        </Magnetic>
        <Button href={site.whatsapp} variant="ghost" size="lg">
          WhatsApp me
        </Button>
      </div>
    </div>
  );
}
