import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import Button from "@/components/ui/Button";
import CopyEmail from "@/components/ui/CopyEmail";
import { Copy } from "@/components/icons/ui";
import Container from "@/components/ui/Container";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY } from "@/lib/motion";
import { site } from "@/lib/site";
import { followPointer } from "@/lib/ticker";

const LINE = "Let's build your next store";

/**
 * The closing call, where every page hands over to the footer. Its words answer
 * the pointer: a lime light, with a thin electric rim, follows it across the
 * letters (the "text hover" idea, rebuilt as two masked layers of the same text,
 * so nothing reflows). Behind it a still grain and a slow lime glow; the one
 * section with a shader-like ground. Not on /contact or /about, which end on their
 * own action. Touch and reduced motion: the words simply stand.
 */
export default function FooterCta() {
  const pathname = useLocation().pathname;
  const head = useRef<HTMLHeadingElement>(null);
  const hidden = pathname === "/contact" || pathname === "/about";
  const box = useRef<HTMLElement>(null);

  // The glow only moves while the footer is on screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-onscreen", e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [hidden]);

  useEffect(() => {
    const el = head.current;
    if (hidden || !el || !window.matchMedia(FINE_POINTER_QUERY).matches || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    return followPointer(
      el,
      (x, y) => {
        el.style.setProperty("--lx", `${x}px`);
        el.style.setProperty("--ly", `${y}px`);
      },
      { onEnter: () => el.setAttribute("data-lit", ""), onLeave: () => el.removeAttribute("data-lit") },
    );
  }, [hidden]);

  if (hidden) return null;

  return (
    <section ref={box} aria-labelledby="footer-cta" className="footer-cta">
      <Container className="relative flex flex-col items-start gap-10 py-(--section-y)">
        <h2 ref={head} id="footer-cta" className="footer-cta__head">
          <span className="footer-cta__base">{LINE}</span>
          <span className="footer-cta__light" aria-hidden="true">
            {LINE}
          </span>
          <span className="footer-cta__rim" aria-hidden="true">
            {LINE}
          </span>
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button href="/contact" size="lg" arrow>
            Start a project
          </Button>
          <Button href={site.whatsapp} variant="ghost" size="lg">
            WhatsApp me
          </Button>
          <CopyEmail className="group flex min-h-14 items-center gap-3 px-2 text-lg break-all">
            <span className="link-draw">{site.email}</span>
            <Copy className="size-4 text-subtle group-hover:text-accent" />
          </CopyEmail>
        </div>
      </Container>
    </section>
  );
}
