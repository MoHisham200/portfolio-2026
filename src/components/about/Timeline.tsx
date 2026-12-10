"use client";

import { useRef } from "react";
import Container from "@/components/ui/Container";
import { inView, useMotion } from "@/lib/motion";

// Oldest first: the lime rule draws down through the years and ends on "Present".
const entries = [
  {
    when: "Before Sep 2024",
    role: "Freelance store developer",
    where: "Clients in KSA, Egypt and the Gulf",
    body: "Salla, Zid, Shopify, EasyOrder, Rekaz and WordPress stores, started while I was still at university.",
  },
  {
    when: "Sep 2024 – Jun 2025",
    role: "WordPress Developer",
    where: "On Air Marketing Agency",
    body: "WordPress sites and landing pages for the agency's clients, from the design hand-off to launch day.",
  },
  {
    when: "Aug 2025 – Present",
    role: "WordPress Developer",
    where: "Moharb Company",
    body: "Building and maintaining WordPress sites and online stores for the company and its clients. Introduced the team to vibe coding with Claude Code.",
    current: true,
  },
];

/**
 * Experience. A rule runs down the left; its lime fill draws with the scroll and
 * each entry's marker lights as the fill reaches it. Already on screen when the
 * motion runtime arrives, or reduced motion: drawn in full.
 */
export default function Timeline() {
  const root = useRef<HTMLElement>(null);

  useMotion(
    ({ gsap }) => {
      if (inView(root.current?.querySelector("[data-rail]") ?? null)) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-fill]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-rail]", start: "top 70%", end: "bottom 60%", scrub: true },
          },
        );
        gsap.utils.toArray<HTMLElement>("[data-marker]").forEach((m) => {
          gsap.fromTo(
            m,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.3,
              scrollTrigger: { trigger: m, start: "top 60%", toggleActions: "play none none reverse" },
            },
          );
        });
      });
      return () => mm.revert();
    },
    [],
    root,
  );

  return (
    <section ref={root} id="experience" data-scene="blueprint" aria-labelledby="xp-title" className="py-(--section-y)">
      <Container className="grid gap-12 md:grid-cols-12 md:gap-6">
        <h2 id="xp-title" className="max-w-[12ch] text-4xl md:col-span-4 md:self-start lg:sticky lg:top-28">
          Where I&apos;ve worked.
        </h2>
        <ol data-rail className="relative md:col-span-8">
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[3px] w-px bg-line-strong" />
          <span
            aria-hidden="true"
            data-fill
            className="absolute top-2 bottom-2 left-[3px] w-px origin-top bg-accent"
          />
          {entries.map((e) => (
            <li key={e.role + e.where} className="relative grid gap-3 pb-14 pl-10 last:pb-0 lg:grid-cols-[11rem_1fr] lg:gap-8">
              <span aria-hidden="true" className="absolute top-2 left-0 size-[7px] bg-surface-3">
                <span data-marker className="absolute inset-0 bg-accent" />
              </span>
              <p className="font-mono text-xs leading-6 text-subtle">{e.when}</p>
              <div className="flex flex-col gap-2">
                <h3 className="text-2xl">
                  {e.role}
                  {e.current && <span className="sr-only"> (current)</span>}
                </h3>
                <p className="text-text">{e.where}</p>
                <p className="mt-1 max-w-[52ch] text-muted">{e.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
