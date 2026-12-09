"use client";

import { useRef } from "react";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import Magnetic from "@/components/ui/Magnetic";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { site } from "@/lib/site";

const LINE = "Have a store to launch, a site to fix or an idea to build? Tell me about it.";

/**
 * Closing statement. The words light up from dim to full as you scroll through
 * (scrubbed, so it reads at your own pace). Reduced motion: shown at full strength.
 */
export default function FinalCta() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = text.current;
        if (!el) return;
        const split = SplitText.create(el, { type: "words", wordsClass: "will-change-[opacity]" });
        gsap.fromTo(
          split.words,
          { opacity: 0.18 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
          },
        );
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="cta-title" className="py-(--section-y)">
      <Container className="flex flex-col gap-12">
        <h2 id="cta-title" ref={text} className="max-w-[18ch] text-[clamp(2.75rem,1.6rem+4.6vw,6rem)] leading-[0.98]">
          {LINE}
        </h2>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <Button href="/contact" size="lg" arrow>
                Let&apos;s talk
              </Button>
            </Magnetic>
            <Button href={`mailto:${site.email}`} variant="ghost" size="lg">
              {site.email}
            </Button>
          </div>
          <p className="font-mono text-xs text-subtle">Replies from Cairo, GMT+2</p>
        </div>
      </Container>
    </section>
  );
}
