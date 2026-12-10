"use client";

import { useEffect, useRef, type RefObject } from "react";
import { usePathname } from "next/navigation";
import Container from "@/components/ui/Container";
import CairoClock from "./CairoClock";
import Button from "@/components/ui/Button";
import CopyEmail from "@/components/ui/CopyEmail";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import { Copy, Search } from "@/components/icons/ui";
import { loadMotion, onMotion, prefersReducedMotion } from "@/lib/motion";
import { lockScroll } from "@/lib/lenis";
import { usePageTransition } from "@/components/transition/TransitionProvider";
import { isActivePath, nav, site, socials } from "@/lib/site";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Opens the command palette (closing this first). */
  onSearch: () => void;
  /** The header's menu button: part of the focus loop, and where focus returns on close. */
  toggleRef: RefObject<HTMLButtonElement | null>;
};

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Full-screen mobile menu under the header bar. Opens with a wipe and a staggered
 * rise of the links; closes on Esc, on a link, or on the menu button.
 * While open: focus is trapped in [menu button + menu], the page behind is inert,
 * and on close focus goes back to the menu button.
 * Before the motion runtime has arrived it simply opens and closes, unanimated.
 */
export default function MobileMenu({ open, onClose, onSearch, toggleRef }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { navigate } = usePageTransition();
  const tl = useRef<gsap.core.Timeline | null>(null);
  const isOpen = useRef(false);

  // Build the timeline once the motion runtime is there.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let ctx: { revert: () => void } | null = null;
    const cancel = onMotion(({ gsap }) => {
      ctx = gsap.context(() => {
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
        // Opened before the runtime arrived: pick up from the open state.
        if (isOpen.current) tl.current.progress(1).pause();
      }, el);
    });
    return () => {
      cancel();
      ctx?.revert();
      tl.current = null;
    };
  }, []);

  useEffect(() => {
    isOpen.current = open;
    const t = tl.current;
    const el = root.current;
    if (open) {
      lockScroll(true);
      if (!t) {
        if (el) {
          el.style.visibility = "visible";
          el.style.clipPath = "inset(0% 0% 0% 0%)";
        }
        loadMotion();
      } else if (prefersReducedMotion()) t.progress(1).pause();
      else t.timeScale(1).play();
      // The timeline only turns the menu visible on its first tick, and a hidden
      // link cannot take focus: show it now.
      if (el) el.style.visibility = "visible";
      el?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    } else {
      lockScroll(false);
      if (!t) {
        if (el) {
          el.style.visibility = "";
          el.style.clipPath = "inset(0% 0% 100% 0%)";
        }
      } else if (prefersReducedMotion()) t.progress(0).pause();
      else t.timeScale(1.6).reverse();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const behind = [document.getElementById("main"), document.querySelector("footer")].filter(
      (el): el is HTMLElement => !!el,
    );
    behind.forEach((el) => (el.inert = true));
    const toggle = toggleRef.current;
    const menu = root.current;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !menu) return;
      const items = [
        ...(toggle ? [toggle] : []),
        ...menu.querySelectorAll<HTMLElement>(FOCUSABLE),
      ];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = !!active && items.includes(active);
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      behind.forEach((el) => (el.inert = false));
      // Back to the button that opened it (unless focus already moved on, e.g. a link).
      const active = document.activeElement;
      if (!active || active === document.body || menu?.contains(active)) {
        toggle?.focus({ preventScroll: true });
      }
    };
  }, [open, onClose, toggleRef]);

  // Close if the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && onClose();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [onClose]);

  const go = (href: string) => {
    onClose();
    // Let the menu start closing before the next page slides in.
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
      className="invisible fixed inset-0 z-(--z-menu) flex flex-col bg-bg pt-24 pb-8 md:hidden"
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
                    className={`flex items-baseline justify-between gap-4 border-b border-line py-3 font-display text-5xl font-bold tracking-[-0.025em] ${
                      active ? "text-text" : "text-muted"
                    }`}
                  >
                    {item.label}
                    <span aria-hidden="true" className={`font-mono text-xs font-normal tracking-normal ${active ? "text-accent" : "text-subtle"}`}>
                      {item.href === "/" ? "~" : `~${item.href}`}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex flex-col gap-5">
          <div data-menu-meta className="flex flex-wrap gap-3">
            <Button
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                go("/contact");
              }}
            >
              Start a project
            </Button>
            <Button variant="ghost" onClick={onSearch}>
              <Search className="mr-2 inline size-4" />
              Find a project
            </Button>
          </div>
          <ul data-menu-meta className="flex gap-1">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex size-11 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--line-strong)]"
                >
                  <BrandIcon name={brandFor(s.label)!} label={s.label} />
                </a>
              </li>
            ))}
          </ul>
          <CopyEmail className="flex min-h-11 items-center gap-3 text-left font-mono text-base break-all text-text">
            {site.email}
            <Copy className="size-4 text-subtle" />
          </CopyEmail>
          <p data-menu-meta className="text-sm text-subtle">
            Cairo <CairoClock className="text-muted" />, replies within 24h
          </p>
        </div>
      </Container>
    </div>
  );
}
