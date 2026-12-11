"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import Button from "@/components/ui/Button";
import CopyEmail from "@/components/ui/CopyEmail";
import { Copy } from "@/components/icons/ui";
import Container from "@/components/ui/Container";
import { inView, useMotion } from "@/lib/motion";
import { site } from "@/lib/site";

/**
 * The closing statement: where the last section hands over to the footer. It sits
 * on the wave scene, and its words light up as you scroll into it. Not on
 * /contact or /about, which end on their own action. On screen already when
 * the motion runtime arrives, or reduced motion: shown at full strength.
 */
export default function FooterStatement() {
  const pathname = usePathname();
  const text = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const hidden = pathname === "/contact" || pathname === "/about";

  useMotion(
    ({ gsap, SplitText }) => {
      const el = text.current;
      if (hidden || !el || inView(el)) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(el, { type: "words" });
        gsap.fromTo(
          split.words,
          // 0.4 keeps the dim words above 3:1 (large-text contrast) on the page ground
          { opacity: 0.4 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 55%", scrub: true },
          },
        );
        return () => split.revert();
      });
      return () => mm.revert();
    },
    [hidden, pathname],
    root,
  );

  if (hidden) return null;

  return (
    <div ref={root} data-scene="wave">
      <Container className="flex flex-col items-start gap-10 py-(--section-y)">
        <h2 ref={text} className="max-w-[16ch] text-[clamp(2.75rem,1.4rem+5.4vw,6.5rem)] leading-[0.98] tracking-[-0.03em]">
          Have a store to launch or a site to fix?
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button href="/contact" size="lg" arrow>
            Start a project
          </Button>
          <Button href={site.whatsapp} variant="ghost" size="lg">
            WhatsApp me
          </Button>
          <CopyEmail className="group flex min-h-14 items-center gap-3 px-2 text-lg break-all">
            <span className="link-draw">{site.email}</span>
            <Copy className="size-4 text-subtle group-hover:text-accent" />
          </CopyEmail>
        </div>
      </Container>
    </div>
  );
}
