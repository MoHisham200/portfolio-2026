import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Img from "@/components/media/Img";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import Logo from "@/components/brand/Logo";
import { isLite, onMotion, prefersReducedMotion, FINE_POINTER_QUERY } from "@/lib/motion";
import { isCovered, onPageReady } from "@/lib/page-events";

export type OrbitCard =
  | { kind: "brand"; key: string; brand: BrandName; label: string }
  | { kind: "shot"; key: string; src: string; name: string; platform: string }
  | { kind: "code"; key: string }
  | { kind: "vibe"; key: string };

const TILT = 22; // degrees: the ring leans toward the viewer, front half over the chest, back half behind the head
const TURN = 38; // seconds per turn at rest
const BADGE_TEXT = "WORDPRESS · E-COMMERCE · VIBE CODING · ";
/** Cards on a phone: the first six, spaced evenly (the CSS hides the rest). */
const NARROW = 6;
const WIDE_QUERY = "(min-width: 768px)";

/** Where card i rests before any motion: same formula as the CSS, so JS takes over without a jump. */
const restAngle = (i: number, n: number) => (i / n) * 360 + 12;

function Face({ card }: { card: OrbitCard }): ReactNode {
  switch (card.kind) {
    case "brand":
      return (
        <span className="orbit-card__brand">
          <BrandIcon name={card.brand} className="size-6" />
          <span>{card.label}</span>
        </span>
      );
    case "shot":
      return (
        <span className="orbit-card__shot">
          <span className="orbit-card__img">
            <Img src={card.src} alt="" fill sizes="160px" className="object-cover object-top" />
          </span>
          <span className="orbit-card__cap">
            {card.name}
            <span className="text-subtle"> on {card.platform}</span>
          </span>
        </span>
      );
    case "code":
      return (
        <span className="orbit-card__code" translate="no">
          <span>
            <b>{"{%"}</b> for p in products <b>{"%}"}</b>
          </span>
          <span className="pl-3">
            <i>{"<salla-product-card"}</i>
          </span>
          <span className="pl-3">
            &nbsp;&nbsp;product=<em>{'"{{ p }}"'}</em>
            <i>{">"}</i>
          </span>
          <span>
            <b>{"{%"}</b> endfor <b>{"%}"}</b>
          </span>
        </span>
      );
    case "vibe":
      return (
        <span className="orbit-card__brand">
          <BrandIcon name="claudecode" className="size-6" />
          <span>Vibe coding</span>
        </span>
      );
  }
}

/**
 * The hero stage: the cut-out portrait with a ring of glass cards orbiting the head
 * and shoulders. Back half of the ring behind him, front half in front (z-index
 * swaps at the sides, where the ring is clear of the figure). Turns slowly on its
 * own, faster and steeper with the scroll, leans toward the pointer; hovering a
 * card stops the ring and brings that card forward. Two side cards are tied to the
 * ring by lines that draw in. Touch: fewer cards, no pointer. Reduced motion: still.
 */
export default function Orbit({ cards, side }: { cards: OrbitCard[]; side: { left: ReactNode; right: ReactNode } }) {
  const stage = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const svg = useRef<SVGSVGElement>(null);
  const n = cards.length;

  // Lines from the side cards to the ring's ends: measured, redrawn on resize.
  useLayoutEffect(() => {
    const el = stage.current;
    const lines = svg.current;
    if (!el || !lines) return;
    const draw = () => {
      const box = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const r = parseFloat(cs.getPropertyValue("--r")) || 0;
      const ringY = parseFloat(cs.getPropertyValue("--ring-y")) || 0;
      const cx = box.width / 2;
      lines.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      const at = (sel: string) => el.querySelector<HTMLElement>(sel)?.getBoundingClientRect();
      const left = at("[data-side='left']");
      const right = at("[data-side='right']");
      const paths = lines.querySelectorAll<SVGPathElement>("path");
      const dots = lines.querySelectorAll<SVGCircleElement>("circle");
      const link = (i: number, from: DOMRect | undefined, toX: number, edge: "l" | "r") => {
        if (!from || !paths[i]) return;
        const x1 = (edge === "r" ? from.right : from.left) - box.left;
        const y1 = from.top + from.height / 2 - box.top;
        const y2 = ringY;
        const mid = (x1 + toX) / 2;
        paths[i].setAttribute("d", `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${toX} ${y2}`);
        dots[i]?.setAttribute("cx", String(toX));
        dots[i]?.setAttribute("cy", String(y2));
      };
      link(0, left, cx - r * 0.98, "r");
      link(1, right, cx + r * 0.98, "l");
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    const fine = window.matchMedia(FINE_POINTER_QUERY).matches && !isLite();
    const covered = isCovered();
    const count = window.matchMedia(WIDE_QUERY).matches ? n : Math.min(NARROW, n);

    const s = {
      angle: 0, // degrees added to every card's rest angle
      speed: 360 / TURN, // degrees per second, eased toward `target`
      target: 360 / TURN,
      boost: 0, // extra speed from scroll velocity, decays
      scrollTilt: 0,
      px: 0, // pointer, -1..1, smoothed
      py: 0,
      tx: 0,
      ty: 0,
      hover: -1,
      lift: cards.map((): number => 0), // per card 0..1, eased
      show: cards.map((): number => (covered && !reduced ? 0 : 1)), // per card entrance 0..1
      r: 0,
      ringY: 0,
      running: true,
    };

    const measure = () => {
      const cs = getComputedStyle(el);
      s.r = parseFloat(cs.getPropertyValue("--r")) || 0;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    const rad = Math.PI / 180;
    const paint = () => {
      const tilt = (TILT + s.scrollTilt + s.py * 5) * rad;
      const roll = s.px * 5 * rad;
      for (let i = 0; i < count; i++) {
        const node = items.current[i];
        if (!node) continue;
        const a = (restAngle(i, count) + s.angle) * rad;
        const lift = s.lift[i];
        const show = s.show[i];
        const radius = s.r * (1 + (1 - show) * 0.9);
        const x0 = Math.sin(a) * radius;
        const z0 = Math.cos(a) * radius;
        const y0 = z0 * Math.sin(tilt);
        const z = z0 * Math.cos(tilt) + lift * 60;
        const x = x0 * Math.cos(roll) - y0 * Math.sin(roll);
        const y = x0 * Math.sin(roll) + y0 * Math.cos(roll) - lift * 10;
        const yaw = Math.sin(a) * 30 * (1 - lift);
        const depth = (Math.cos(a) + 1) / 2; // 1 front, 0 back
        node.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${yaw.toFixed(2)}deg) scale(${(1 + lift * 0.14).toFixed(3)})`;
        node.style.opacity = ((0.5 + 0.5 * depth + lift) * show).toFixed(3);
        node.style.zIndex = lift > 0.05 ? "5" : z >= 0 ? "3" : "1";
      }
    };

    let off = () => {};
    let killTicker = () => {};
    let killScroll = () => {};
    let killIntro = () => {};

    const cancel = onMotion(({ gsap, ScrollTrigger }) => {
      if (reduced) {
        paint();
        return;
      }
      const tick = (_t: number, dt: number) => {
        if (!s.running) return;
        const sec = Math.min(dt, 64) / 1000;
        s.speed += (s.target - s.speed) * Math.min(1, sec * 3);
        s.boost *= Math.pow(0.04, sec);
        s.angle = (s.angle + (s.speed + s.boost) * sec) % 360;
        s.px += (s.tx - s.px) * Math.min(1, sec * 4);
        s.py += (s.ty - s.py) * Math.min(1, sec * 4);
        for (let i = 0; i < count; i++) {
          const goal = s.hover === i ? 1 : 0;
          s.lift[i] += (goal - s.lift[i]) * Math.min(1, sec * 9);
        }
        paint();
      };
      gsap.ticker.add(tick);
      killTicker = () => gsap.ticker.remove(tick);

      // The scroll steepens the ring and spins it a little faster.
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          s.scrollTilt = self.progress * 18;
          s.boost = Math.min(160, s.boost + Math.abs(self.getVelocity()) / 40);
        },
        onToggle: (self) => {
          s.running = self.isActive || self.progress === 0;
        },
      });
      killScroll = () => st.kill();

      if (covered) {
        const lines = svg.current?.querySelectorAll("path") ?? [];
        const dots = svg.current?.querySelectorAll("circle") ?? [];
        const sides = el.querySelectorAll("[data-side]");
        const badge = el.querySelector(".orbit-badge");
        const me = el.querySelector(".orbit__me");
        gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(dots, { opacity: 0 });
        gsap.set(sides, { opacity: 0, y: 16 });
        gsap.set(badge, { opacity: 0, scale: 0.86, rotate: -40 });
        gsap.set(me, { opacity: 0, y: 36 });
        const order = cards.map((_, i) => ({ i, v: 0 }));
        const tl = gsap.timeline({ paused: true });
        tl.to(me, { opacity: 1, y: 0, duration: 1.1, ease: "mh-out" }, 0)
          .to(
            order,
            {
              v: 1,
              duration: 1.2,
              ease: "mh-out",
              stagger: { each: 0.07, from: "start" },
              onUpdate() {
                order.forEach((o) => (s.show[o.i] = o.v));
              },
            },
            0.2,
          )
          .to(sides, { opacity: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0.55)
          .to(lines, { strokeDashoffset: 0, duration: 0.8, ease: "mh-in-out", stagger: 0.1 }, 0.75)
          .to(dots, { opacity: 1, duration: 0.3, stagger: 0.1 }, 1.35)
          .to(badge, { opacity: 1, scale: 1, rotate: 0, duration: 0.9 }, 0.7);
        // The order tween writes s.show through onUpdate; run it once more at the end.
        tl.eventCallback("onComplete", () => cards.forEach((_, i) => (s.show[i] = 1)));
        killIntro = onPageReady(() => tl.play());
      }
    });

    // Pointer: the ring leans toward it (fine pointers only).
    const onMove = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      s.tx = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width) * 2 - 1));
      s.ty = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height) * 2 - 1));
    };
    const onLeave = () => {
      s.tx = 0;
      s.ty = 0;
    };
    const section = el.closest("section") ?? el;
    if (fine && !reduced) {
      section.addEventListener("pointermove", onMove as EventListener, { passive: true });
      section.addEventListener("pointerleave", onLeave);
    }

    // Hover a card: the ring stops, the card comes forward.
    const enter = (i: number) => () => {
      s.hover = i;
      s.target = 0;
    };
    const leave = () => {
      s.hover = -1;
      s.target = 360 / TURN;
    };
    const handlers = items.current.map((node, i) => {
      const fn = enter(i);
      node?.addEventListener("pointerenter", fn);
      node?.addEventListener("pointerleave", leave);
      return fn;
    });

    off = () => {
      section.removeEventListener("pointermove", onMove as EventListener);
      section.removeEventListener("pointerleave", onLeave);
      items.current.forEach((node, i) => {
        node?.removeEventListener("pointerenter", handlers[i]);
        node?.removeEventListener("pointerleave", leave);
      });
    };

    return () => {
      cancel();
      off();
      killTicker();
      killScroll();
      killIntro();
      ro.disconnect();
    };
  }, [cards, n]);

  return (
    <div ref={stage} className="orbit" data-cards={n}>
      {cards.map((card, i) => {
        const a = restAngle(i, n);
        const a6 = restAngle(i, Math.min(NARROW, n));
        const front = Math.cos((a * Math.PI) / 180) >= 0;
        return (
          <div
            key={card.key}
            ref={(node) => {
              items.current[i] = node;
            }}
            className={`orbit-card orbit-card--${card.kind}`}
            style={{ "--a": `${a}deg`, "--a6": `${a6}deg`, zIndex: front ? 3 : 1 } as CSSProperties}
            aria-hidden="true"
          >
            <Face card={card} />
          </div>
        );
      })}

      <div className="orbit__me">
        <Img
          src="/images/me/hero-cutout.webp"
          alt="Mohamed Hisham, smiling, in a black T-shirt"
          fill
          priority
          sizes="(min-width: 1024px) 336px, 240px"
          className="object-contain object-bottom"
        />
      </div>

      <svg ref={svg} className="orbit__lines" aria-hidden="true" preserveAspectRatio="none">
        <path pathLength={1} />
        <path pathLength={1} />
        <circle r="3" />
        <circle r="3" />
      </svg>

      <div className="orbit-side orbit-side--left" data-side="left">
        {side.left}
      </div>
      <div className="orbit-side orbit-side--right" data-side="right">
        {side.right}
      </div>

      <div className="orbit-badge" aria-hidden="true">
        <svg viewBox="0 0 120 120" className="orbit-badge__ring">
          <defs>
            <path id="orbit-badge-path" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
          </defs>
          <text>
            <textPath href="#orbit-badge-path" textLength="288">
              {BADGE_TEXT}
            </textPath>
          </text>
        </svg>
        <Logo className="orbit-badge__mark" animate={false} replayOnHover={false} />
      </div>
    </div>
  );
}
