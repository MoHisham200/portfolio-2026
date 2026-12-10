"use client";

import { useRef, useState, type PointerEvent } from "react";
import Container from "@/components/ui/Container";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import { getMotion } from "@/lib/motion";
import ServiceFigure, { type FigureName } from "./ServiceFigure";

const services: { figure: FigureName; title: string; body: string; includes: string; marks: string[] }[] = [
  {
    figure: "store",
    title: "Online stores",
    body: "Setup, theme work, product structure and a checkout that keeps buyers moving. Arabic and English storefronts.",
    includes: "Theme setup, catalogue, payment and shipping wiring, handover",
    marks: ["Salla", "Zid", "Shopify", "EasyOrder", "Rekaz"],
  },
  {
    figure: "editor",
    title: "WordPress and WooCommerce",
    body: "Company sites and stores your team can edit without calling a developer for every change.",
    includes: "Custom page design, editable blocks, WooCommerce, Arabic right-to-left",
    marks: ["WordPress", "WooCommerce", "Elementor", "PHP"],
  },
  {
    figure: "code",
    title: "Custom code and vibe coding",
    body: "Platforms, dashboards and stores built from scratch when a store builder does not fit, shipped with Claude Code and a real review step.",
    includes: "Web apps with accounts and an admin, landing pages, dashboards",
    marks: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP", "Claude Code"],
  },
  {
    figure: "portfolio",
    title: "Portfolio websites",
    body: "One fast site that shows your work and gets you contacted, designed around your profession.",
    includes: "Design, build, publishing and a link you can send",
    marks: ["Next.js", "HTML", "CSS", "JavaScript"],
  },
];

/** Services as an expanding list: one row open at a time, by hover or click. */
export default function ServiceList() {
  const [open, setOpen] = useState(0);
  const intent = useRef(0);

  const onEnter = (i: number) => (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(intent.current);
    // A short pause, so sweeping the pointer past the list opens nothing.
    intent.current = window.setTimeout(() => setOpen(i), 140);
  };

  return (
    <section data-scene="blueprint" aria-labelledby="services-title" className="py-(--section-y)">
      <Container>
        <h2 id="services-title" className="mb-8 text-4xl md:mb-12">
          What I build
        </h2>
        <ul
          className="border-t border-line"
          onTransitionEnd={(e) => {
            // The page got taller or shorter: scroll triggers below need new positions.
            if (e.propertyName === "grid-template-rows") getMotion()?.ScrollTrigger.refresh();
          }}
        >
          {services.map((s, i) => {
            const on = open === i;
            return (
              <li key={s.title} className="svc" data-open={on ? "" : undefined} onPointerEnter={onEnter(i)} onPointerLeave={() => clearTimeout(intent.current)}>
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`svc-${i}`} onClick={() => setOpen(i)} className="svc__head">
                    <span>{s.title}</span>
                    <span aria-hidden="true" className="svc__plus" />
                  </button>
                </h3>
                <div id={`svc-${i}`} className="svc__body" inert={!on}>
                  <div>
                    <div className="grid gap-8 pb-8 md:grid-cols-12 md:pb-10">
                      <div className="flex flex-col gap-5 md:col-span-8">
                        <p className="max-w-[52ch] text-lg">{s.body}</p>
                        <p className="max-w-[60ch] text-sm text-muted">{s.includes}</p>
                        <ul aria-label="Built with" className="flex flex-wrap gap-x-5 gap-y-3">
                          {s.marks.map((m) => {
                            const brand = brandFor(m);
                            return (
                              <li key={m} className="group flex items-center gap-2 text-sm text-muted">
                                {brand && <BrandIcon name={brand} className="size-4" />}
                                {m}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                      <div className="max-md:hidden md:col-span-4 md:justify-self-end">
                        <ServiceFigure name={s.figure} />
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
