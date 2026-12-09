"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Container from "@/components/ui/Container";
import CairoClock from "./CairoClock";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { lockScroll } from "@/lib/lenis";
import { usePageTransition } from "@/components/transition/TransitionProvider";
import { isActivePath, nav, site, socials } from "@/lib/site";

type Props = { open: boolean; onClose: () => void };

/**
 * Full-screen mobile menu under the header bar. Opens with a curtain wipe and
 * staggered link rise; closes on Esc, on a link, or on the menu button.
 */
export default function MobileMenu({ open, onClose }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { navigate } = usePageTransition();
  const tl = useRef<gsap.core.Timeline | null>(null);

  // Build the timeline once.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      tl.current = gsap
        .timeline({ paused: true })
        .set(el, { visibility: "visible" })
        .fromTo(
          el,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "mh-in-out" },
        )
        .fromTo(
          "[data-menu-link]",
          { yPercent: 110 },
          { yPercent: 0, duration: 0.8, stagger: 0.07, ease: "mh-out" },
          0.25,
        )
        .fromTo(
          "[data-menu-meta]",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "mh-out" },
          0.45,
        );
      tl.current.eventCallback("onReverseComplete", () => {
        gsap.set(el, { visibility: "hidden" });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (open) {
      lockScroll(true);
      if (prefersReducedMotion()) t.progress(1).pause();
      else t.timeScale(1).play();
      const first = root.current?.querySelector<HTMLElement>("a");
      first?.focus({ preventScroll: true });
    } else {
      lockScroll(false);
      if (prefersReducedMotion()) t.progress(0).pause();
      else t.timeScale(1.6).reverse();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Close if the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && onClose();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [onClose]);

  const go = (href: string) => {
    onClose();
    // Let the menu start closing before the page curtain rises.
    window.setTimeout(() => navigate(href), 180);
  };

  return (
    <div
      ref={root}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!open}
      inert={!open}
      className="invisible fixed inset-0 z-(--z-menu) flex flex-col bg-bg/97 pt-28 pb-8 backdrop-blur-xl md:hidden"
      style={{ clipPath: "inset(0% 0% 100% 0%)" }}
      data-lenis-prevent
    >
      <Container className="flex flex-1 flex-col justify-between gap-10 overflow-y-auto">
        <nav aria-label="Mobile">
          <ul className="flex flex-col gap-1">
            {nav.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href} className="overflow-hidden">
                  <a
                    href={item.href}
                    data-menu-link
                    aria-current={active ? "page" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item.href);
                    }}
                    className={`flex items-center gap-4 py-1 font-display text-4xl font-bold tracking-[-0.02em] ${
                      active ? "text-text" : "text-muted"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`size-2.5 bg-accent ${active ? "opacity-100" : "opacity-0"}`}
                    />
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex flex-col gap-6 border-t border-line pt-6">
          <a
            data-menu-meta
            href={`mailto:${site.email}`}
            className="min-h-11 break-all font-mono text-base text-text"
          >
            {site.email}
          </a>
          <ul data-menu-meta className="flex flex-wrap gap-x-5 gap-y-1">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center text-sm text-muted"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p data-menu-meta className="text-sm text-subtle">
            Cairo <CairoClock className="text-muted" />
          </p>
        </div>
      </Container>
    </div>
  );
}
