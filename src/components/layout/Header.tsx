"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import Logo from "@/components/brand/Logo";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import Magnetic from "@/components/ui/Magnetic";
import TransitionLink from "@/components/transition/TransitionLink";
import { isActivePath, nav } from "@/lib/site";
import { onIdle } from "@/lib/idle";

// Not part of the first load: mounted once the browser is idle on small screens,
// or on the first tap of the menu button.
const MobileMenu = dynamic(() => import("./MobileMenu"), { ssr: false });

/**
 * Glass header bar. Slides away while scrolling down, comes back on any scroll up,
 * always visible near the top and while the mobile menu is open.
 */
export default function Header() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  // When the intro loader plays, the header logo draws itself right after it.
  const [logoDelay] = useState(() =>
    typeof document !== "undefined" && document.documentElement.dataset.intro === "play" ? 1.9 : 0.15,
  );
  const lastY = useRef(0);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY.current;
        if (y < 120) setHidden(false);
        else if (delta > 6) setHidden(true);
        else if (delta < -6) setHidden(false);
        lastY.current = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) return;
    return onIdle(() => setMenuMounted(true), 4000);
  }, []);

  const isHidden = hidden && !menuOpen;
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-(--z-header) pt-3 transition-transform duration-(--dur-slow) ease-out ${
          isHidden ? "-translate-y-[130%]" : "translate-y-0"
        }`}
        onFocusCapture={() => setHidden(false)}
      >
        <Container>
          <div className="glass flex h-16 items-center justify-between gap-4 rounded-2xl pl-4 pr-2 sm:pl-5">
            <TransitionLink
              href="/"
              aria-label="Mohamed Hisham, home"
              className="-m-2 flex min-h-11 items-center rounded-lg p-2"
            >
              <Logo className="h-7 w-auto md:h-8" delay={logoDelay} />
            </TransitionLink>

            <nav aria-label="Main" className="hidden md:block">
              <ul className="flex items-center gap-1">
                {nav.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <TransitionLink
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`group relative flex min-h-11 items-center gap-2 rounded-full px-4 text-sm transition-colors duration-200 ${
                          active ? "text-text" : "text-muted hover:text-text"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`size-1.5 bg-accent transition-[opacity,transform] duration-300 ease-out ${
                            active ? "scale-100 opacity-100" : "scale-0 opacity-0 group-hover:scale-75 group-hover:opacity-50"
                          }`}
                        />
                        {item.label}
                        {/* Path preview, same voice as the transition label (~/work) */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[calc(100%+0.625rem)] left-1/2 -translate-x-1/2 -translate-y-1 rounded-md bg-surface-1 px-2 py-1 font-mono text-xs whitespace-nowrap text-muted opacity-0 shadow-md transition-[opacity,transform] duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-150 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                        >
                          ~{item.href === "/" ? "/home" : item.href}
                        </span>
                      </TransitionLink>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <Magnetic strength={0.2}>
                <Button href="/contact" size="sm">
                  Let&apos;s talk
                </Button>
              </Magnetic>
              <button
                ref={toggleRef}
                type="button"
                className="relative flex size-11 items-center justify-center rounded-xl md:hidden"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => {
                  setMenuMounted(true);
                  setMenuOpen((o) => !o);
                }}
              >
                <span
                  aria-hidden="true"
                  className={`absolute h-px w-5 bg-text transition-transform duration-300 ease-out ${
                    menuOpen ? "rotate-45" : "-translate-y-1"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`absolute h-px w-5 bg-text transition-transform duration-300 ease-out ${
                    menuOpen ? "-rotate-45" : "translate-y-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </Container>
      </header>
      {menuMounted && <MobileMenu open={menuOpen} onClose={closeMenu} toggleRef={toggleRef} />}
    </>
  );
}
