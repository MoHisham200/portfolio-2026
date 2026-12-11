"use client";

import { useRef, type CSSProperties } from "react";
import Container from "@/components/ui/Container";
import BrandIcon, { brandColor, type BrandName } from "@/components/icons/BrandIcon";
import { inView, useMotion } from "@/lib/motion";
import { deliveries, formatCount, totals, type DeliveryId } from "@/lib/stats";

const brandOf = (id: DeliveryId): BrandName => (id === "custom" ? "claudecode" : id);
const rows = [...deliveries].sort((a, b) => b.count - a.count);
const max = rows[0].count;

/**
 * The delivery split as a ranked bar chart. It is a real table, so every figure is
 * text; the bars only repeat it. They grow with the scroll when they start below
 * the fold, and are simply drawn otherwise (and under reduced motion).
 */
export default function Numbers() {
  const root = useRef<HTMLElement>(null);

  useMotion(
    ({ gsap }) => {
      const table = root.current?.querySelector("table");
      if (!table || inView(table)) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-bar]", {
          scaleX: 0,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: table, start: "top 90%", end: "center 55%", scrub: true },
        });
      });
      return () => mm.revert();
    },
    [],
    root,
  );

  return (
    <section ref={root} id="numbers" data-scene="blueprint" aria-labelledby="numbers-title" className="scroll-mt-24 py-(--section-y)">
      <Container>
        <h2 id="numbers-title" className="max-w-[18ch] text-4xl">
          {totals.sitesLabel} sites and stores in {totals.yearsLabel} years
        </h2>

        <table className="about-chart mt-12 md:mt-16">
          <caption>Sites delivered, by platform. WordPress includes WooCommerce and Elementor builds.</caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Platform</th>
              <th scope="col">Sites</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id} className="group" style={{ "--brand": brandColor(brandOf(d.id)) } as CSSProperties}>
                <th scope="row">
                  <span className="flex items-center gap-3">
                    <BrandIcon name={brandOf(d.id)} className="size-5" />
                    {d.label}
                  </span>
                </th>
                <td>
                  <span className="about-chart__track">
                    <span className="about-chart__scale" style={{ width: `${(d.count / max) * 100}%` }}>
                      <span data-bar aria-hidden="true" className="about-chart__bar" />
                    </span>
                    <span className="about-chart__value">{formatCount(d.count)}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Container>
    </section>
  );
}
