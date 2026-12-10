"use client";

import { useRef } from "react";
import Container from "@/components/ui/Container";
import { inView, useMotion } from "@/lib/motion";

const counters = [
  { value: 5, suffix: "+", label: "Years building stores and sites" },
  { value: 40, suffix: "+", label: "Projects shipped" },
];

const markets = ["KSA", "Egypt", "Gulf"];

/**
 * Three facts in one row. Numbers count up once when the row comes into view
 * (tabular figures, fixed width, so nothing shifts). Already on screen when the
 * motion runtime arrives: left at the final values. Reduced motion: final values.
 */
export default function Stats() {
  const root = useRef<HTMLElement>(null);

  useMotion(
    ({ gsap }) => {
      if (inView(root.current)) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const nums = gsap.utils.toArray<HTMLElement>("[data-count]", root.current);
        nums.forEach((el) => {
          const end = Number(el.dataset.count);
          const state = { v: 0 };
          el.textContent = "0";
          gsap.to(state, {
            v: end,
            duration: 1.6,
            ease: "mh-out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
            onUpdate: () => {
              el.textContent = String(Math.round(state.v));
            },
          });
        });
        const words = gsap.utils.toArray<HTMLElement>("[data-market]", root.current);
        gsap.from(words, {
          yPercent: 100,
          duration: 0.9,
          ease: "mh-out",
          stagger: 0.12,
          scrollTrigger: { trigger: words[0], start: "top 85%", once: true },
        });
        return () => {
          nums.forEach((el) => (el.textContent = el.dataset.count ?? ""));
        };
      });
      return () => mm.revert();
    },
    [],
    root,
  );

  return (
    <section ref={root} data-scene="wave" aria-label="In numbers" className="py-(--section-y)">
      <Container>
        <h2 className="max-w-[24ch] text-4xl">
          Stores for brands in Saudi Arabia, Egypt and across the Gulf.
        </h2>
        <dl className="mt-14 grid gap-y-10 border-t border-line pt-10 md:mt-20 md:grid-cols-3 md:gap-x-6">
          {counters.map((c) => (
            <div key={c.label} className="flex flex-col gap-3 md:border-r md:border-line md:pr-6">
              <dt className="order-2 text-muted">{c.label}</dt>
              <dd className="order-1 font-display text-[clamp(4rem,2.5rem+6vw,7.5rem)] leading-none font-bold tracking-[-0.03em] tabular-nums [font-variation-settings:'opsz'_96]">
                <span
                  data-count={c.value}
                  className="inline-block text-right"
                  style={{ minWidth: `${String(c.value).length}ch` }}
                >
                  {c.value}
                </span>
                <span className="text-accent">{c.suffix}</span>
              </dd>
            </div>
          ))}
          <div className="flex flex-col gap-3">
            <dt className="order-2 text-muted">Markets I build for</dt>
            <dd className="order-1 flex min-h-[clamp(4rem,2.5rem+6vw,7.5rem)] flex-col justify-end font-display text-3xl leading-[1.05] font-bold">
              {markets.map((m) => (
                <span key={m} className="block overflow-hidden">
                  <span data-market className="block">
                    {m}
                  </span>
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </Container>
    </section>
  );
}
