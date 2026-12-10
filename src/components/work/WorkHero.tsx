"use client";

import { useRef } from "react";
import Container from "@/components/ui/Container";
import SplitReveal from "@/components/ui/SplitReveal";
import { useMotion } from "@/lib/motion";
import { isCovered, onPageReady } from "@/lib/page-events";

type Counter = { value: number; label: string; suffix?: string };

const show = (n: number, suffix = "") => `${n.toLocaleString("en-US")}${suffix}`;

type Props = { counters: Counter[]; markets: string; lead: string };

/**
 * Work hero: the headline is the screen's one authored moment; the counters
 * count up as the cover (intro or page transition) lifts. When the page is
 * already showing, the numbers stay as rendered (no flash), and under reduced
 * motion they are simply the final values. Fixed-width tabular figures: no shift.
 */
export default function WorkHero({ counters, markets, lead }: Props) {
  const root = useRef<HTMLElement>(null);

  useMotion(
    ({ gsap }) => {
      if (!isCovered()) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const nums = gsap.utils.toArray<HTMLElement>("[data-count]", root.current);
        const tweens = nums.map((el) => {
          const end = Number(el.dataset.count);
          const suffix = el.dataset.suffix;
          const state = { v: 0 };
          el.textContent = "0";
          return gsap.to(state, {
            v: end,
            duration: 1.8,
            ease: "mh-out",
            paused: true,
            onUpdate: () => {
              el.textContent = show(Math.round(state.v), suffix);
            },
          });
        });
        const off = onPageReady(() => tweens.forEach((t, i) => t.delay(0.35 + i * 0.12).play()));
        return () => {
          off();
          nums.forEach((el) => (el.textContent = show(Number(el.dataset.count), el.dataset.suffix)));
        };
      });
      return () => mm.revert();
    },
    [],
    root,
  );

  return (
    <section ref={root} data-scene="field" className="flex min-h-svh items-end pt-32 pb-[clamp(3rem,8vh,6rem)]">
      <Container>
        <SplitReveal as="h1" className="max-w-[13ch] text-display">
          Stores and sites, live and selling.
        </SplitReveal>

        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:items-end">
          <p className="max-w-[48ch] text-lg text-muted md:col-span-5">{lead}</p>

          <dl className="flex justify-between gap-4 border-t border-line pt-6 md:col-span-7 md:justify-start md:gap-[clamp(1.5rem,5vw,5rem)]">
            {counters.map((c) => (
              <div key={c.label} className="flex flex-col gap-2">
                <dt className="order-2 text-sm text-muted">{c.label}</dt>
                <dd className="order-1 font-display text-[clamp(2.25rem,1.1rem+4.6vw,5.5rem)] leading-none font-bold tracking-[-0.03em] tabular-nums [font-variation-settings:'opsz'_96]">
                  <span
                    data-count={c.value}
                    data-suffix={c.suffix}
                    className="inline-block text-left"
                    style={{ minWidth: `${show(c.value, c.suffix).length}ch` }}
                  >
                    {show(c.value, c.suffix)}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-6 font-mono text-xs text-subtle md:text-right">{markets}</p>
      </Container>
    </section>
  );
}
