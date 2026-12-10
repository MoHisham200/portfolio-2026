"use client";

import { useRef, useState, type CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { useMotion } from "@/lib/motion";

type Props = {
  host: string;
  desktop: { full: string; small: string };
  mobile: { full: string };
  accent: string;
  name: string;
};

type View = "desktop" | "mobile";

/**
 * The project's full pages in a browser and a phone. With motion, the stage is
 * sticky for a few screens and both pages scroll inside their frames, scrubbed to
 * the page scroll. Reduced motion: no scrub; each screen is its own scrollable
 * box. The Desktop / Mobile toggle swaps which device leads.
 */
export default function DeviceShowcase({ host, desktop, mobile, accent, name }: Props) {
  const root = useRef<HTMLElement>(null);
  const [view, setView] = useState<View>("desktop");

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const section = root.current;
        if (!section) return;
        const screens = gsap.utils.toArray<HTMLElement>("[data-screen]", section);
        screens.forEach((screen) => {
          const img = screen.querySelector("img");
          if (!img) return;
          gsap.to(img, {
            y: () => -Math.max(0, img.getBoundingClientRect().height - screen.clientHeight),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });
          // The scroll distance depends on the image height: re-measure once it loads.
          if (!img.complete) img.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
        });
      });
      return () => mm.revert();
    },
    [],
    root,
  );

  const tab = (v: View, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={view === v}
      aria-controls="device-stage"
      onClick={() => setView(v)}
      className={`min-h-10 rounded-full px-5 text-sm font-medium transition-colors duration-200 ${
        view === v ? "bg-text text-bg" : "text-muted hover:text-text"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section
      ref={root}
      aria-label={`${name}, full pages`}
      className="relative h-svh motion-safe:h-[300svh]"
      style={{ "--brand": accent } as CSSProperties}
    >
      <div className="sticky top-0 flex h-svh flex-col">
        <Container className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 pt-[calc(var(--header-h)+1.5rem)] pb-6">
            <p className="font-mono text-xs text-subtle">
              <span className="motion-reduce:hidden">Scroll to move through the pages</span>
              <span className="hidden motion-reduce:inline">Scroll inside the frames</span>
            </p>
            <div role="tablist" aria-label="Device" className="inline-flex rounded-full bg-surface-2 p-1 shadow-[inset_0_0_0_1px_var(--line)]">
              {tab("desktop", "Desktop")}
              {tab("mobile", "Mobile")}
            </div>
          </div>

          <div id="device-stage" role="tabpanel" className="relative min-h-0 flex-1 pb-[clamp(1.5rem,4vh,3rem)]">
            {/* Desktop: browser leads, phone at its side. */}
            <div
              className={`absolute inset-0 flex items-center justify-center gap-[3%] transition-opacity duration-500 ease-out-soft ${
                view === "desktop" ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
              aria-hidden={view !== "desktop"}
            >
              <figure className="device-browser !relative h-full max-h-[78svh] w-full max-w-[min(100%,calc(78svh*1.55))] md:w-[76%]">
                <div className="device-browser__bar" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <span className="ml-2 truncate font-mono text-[11px] leading-none text-subtle">{host}</span>
                </div>
                <div
                  data-screen
                  data-lenis-prevent
                  className="relative h-[calc(100%-1.75rem)] overflow-y-auto bg-surface-2 motion-safe:overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={desktop.full}
                    srcSet={`${desktop.small} 800w, ${desktop.full} 1440w`}
                    sizes="(min-width: 768px) 70vw, 100vw"
                    alt={`${name}, desktop home page, full length`}
                    loading="lazy"
                    decoding="async"
                    className="device-stage__img"
                  />
                </div>
              </figure>
              <figure className="device-phone !relative hidden h-[min(70svh,100%)] md:block">
                <div
                  data-screen
                  data-lenis-prevent
                  className="device-phone__screen overflow-y-auto motion-safe:overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mobile.full}
                    alt={`${name}, mobile home page, full length`}
                    loading="lazy"
                    decoding="async"
                    className="device-stage__img"
                  />
                </div>
              </figure>
            </div>

            {/* Mobile: the phone alone, larger. */}
            <div
              className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ease-out-soft ${
                view === "mobile" ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
              aria-hidden={view !== "mobile"}
            >
              <figure className="device-phone !relative h-full max-h-[80svh]">
                <div
                  data-screen
                  data-lenis-prevent
                  className="device-phone__screen overflow-y-auto motion-safe:overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mobile.full} alt="" loading="lazy" decoding="async" className="device-stage__img" />
                </div>
              </figure>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
