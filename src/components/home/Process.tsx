"use client";

import { useRef } from "react";
import Container from "@/components/ui/Container";
import { useMotion } from "@/lib/motion";
import { isCovered } from "@/lib/page-events";

const steps = [
  {
    n: "01",
    title: "Discover",
    body: "We talk about what you sell, who buys it and what is in the way today. You get a written scope and a timeline before any work starts.",
    out: "Scope, timeline, platform choice",
  },
  {
    n: "02",
    title: "Design",
    body: "Layouts for the pages that carry the money: home, category, product, checkout. You see them on a phone and a laptop before a line of code.",
    out: "Page layouts, mobile first",
  },
  {
    n: "03",
    title: "Build",
    body: "Clean, fast code on the platform we chose. A staging link from the first week, so you watch it take shape instead of waiting for a reveal.",
    out: "Staging link, weekly progress",
  },
  {
    n: "04",
    title: "Launch",
    body: "Domain, payments, shipping and analytics wired up, then a last pass on real phones. After launch I stay on for fixes and small changes.",
    out: "Live store, handover, support",
  },
];

/**
 * Process. Desktop with motion: the section pins (sticky) and the four steps slide
 * past horizontally, scrubbed to the scroll, with a lime progress rule.
 * Mobile and reduced motion: the steps stack as cards that layer over each other.
 * The switch changes the section's height, so it is only made while the section is
 * still below the screen (or the page is covered): never a shift under the reader.
 */
export default function Process() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useMotion(
    ({ gsap }) => {
      const el = root.current;
      const list = track.current;
      if (!el || !list) return;
      if (!isCovered() && el.getBoundingClientRect().top < window.innerHeight) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const distance = () => Math.max(0, list.scrollWidth - window.innerWidth);
        const size = () => {
          el.style.height = `${window.innerHeight + distance()}px`;
        };
        size();
        el.dataset.horizontal = "";
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
            onRefreshInit: size,
          },
        });
        tl.to(list, { x: () => -distance(), ease: "none" }, 0).fromTo(
          bar.current,
          { scaleX: 0 },
          { scaleX: 1, ease: "none" },
          0,
        );
        return () => {
          el.style.height = "";
          delete el.dataset.horizontal;
        };
      });
      return () => mm.revert();
    },
    [],
    root,
  );

  return (
    <section ref={root} data-scene="wave" aria-labelledby="process-title" className="group/process">
      <div className="lg:group-data-horizontal/process:sticky lg:group-data-horizontal/process:top-0 lg:group-data-horizontal/process:flex lg:group-data-horizontal/process:h-svh lg:group-data-horizontal/process:flex-col lg:group-data-horizontal/process:justify-center lg:group-data-horizontal/process:overflow-hidden">
        <Container className="pt-(--section-y) lg:group-data-horizontal/process:pt-24">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 id="process-title" className="max-w-[16ch] text-4xl">
              Four steps from first call to launch.
            </h2>
            <p className="max-w-[40ch] text-muted">
              The same order on every project, so you always know what happens next and what you get at
              the end of it.
            </p>
          </div>
          <div className="relative mt-10 hidden h-px bg-line lg:group-data-horizontal/process:block">
            <span ref={bar} className="absolute inset-0 origin-left bg-accent" />
          </div>
        </Container>

        <ol
          ref={track}
          className="mx-auto mt-12 flex max-w-(--container) flex-col gap-4 px-(--gutter) pb-(--section-y) lg:group-data-horizontal/process:mx-0 lg:group-data-horizontal/process:mt-12 lg:group-data-horizontal/process:w-max lg:group-data-horizontal/process:max-w-none lg:group-data-horizontal/process:flex-row lg:group-data-horizontal/process:gap-5 lg:group-data-horizontal/process:pb-16 lg:group-data-horizontal/process:pl-[max(var(--gutter),calc((100vw-var(--container))/2+var(--gutter)))]"
        >
          {steps.map((s, i) => (
            <li
              key={s.n}
              className="sticky rounded-lg bg-surface-2 p-6 shadow-md md:p-8 lg:group-data-horizontal/process:static lg:group-data-horizontal/process:w-[min(36rem,42vw)]"
              style={{ top: `calc(var(--header-h) + 1.5rem + ${i * 1.25}rem)` }}
            >
              <div className="flex items-start justify-between gap-6">
                <span className="font-mono text-sm text-accent">{s.n}</span>
                <span className="font-mono text-xs text-subtle">{s.out}</span>
              </div>
              <h3 className="mt-16 text-[clamp(2.5rem,1.8rem+3vw,4.5rem)] leading-none md:mt-24">{s.title}</h3>
              <p className="mt-5 max-w-[46ch] text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
