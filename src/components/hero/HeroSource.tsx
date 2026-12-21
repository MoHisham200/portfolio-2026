import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { FINE_POINTER_QUERY, prefersReducedMotion, refreshAll } from "@/lib/motion";
import { onPageReady } from "@/lib/page-events";
import { isRailMoving, isScrolling } from "@/lib/scroll";
import BigName, { fitName, NAME_BOX } from "./BigName";
import HeroAction from "./HeroAction";
import { rasteriseOutline } from "./name-outline";
import PortraitPrint from "./PortraitPrint";
import ScrambleWord from "./ScrambleWord";
import StringField, { startStringField } from "./StringField";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP);

const DESKTOP = "(min-width: 901px) and (prefers-reduced-motion: no-preference)";
const SMALL = "(max-width: 900px) and (prefers-reduced-motion: no-preference)";

const PATH_NAMES = [
  "WordPress", "WooCommerce", "Salla", "Zid", "Shopify", "Elementor", "EasyOrder", "Rekaz", "custom code",
  "WordPress", "WooCommerce", "Salla", "Zid", "Shopify", "Elementor",
];
/** How long the hero stays pinned, in screens of scroll. */
const PIN_SCREENS = 5.6;
const STEP_WORDS = ["Brief", "Design", "Build", "Launch"];

/** A line of the statement, letter by letter, so each can thicken near the pointer. */
function Letters({ text }: { text: string }) {
  return (
    <span className="w">
      {[...text].map((c, i) => (
        <span key={i} className="ch">
          {c === " " ? "\u00a0" : c}
        </span>
      ))}
    </span>
  );
}

function Actions() {
  return (
    <>
      <HeroAction to="/work" label="See the work" variant="secondary" />
      <HeroAction to="/contact" label="Start a project" variant="primary" />
    </>
  );
}

/**
 * Home hero, "Source": the portrait starts as a black-and-white print and takes its
 * colour as the page scrolls, through four chapters on desktop (pinned) and as plain
 * blocks on small screens. The reference is docs/hero-source-reference.html.
 */
export default function HeroSource() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const hero = root.current?.querySelector<HTMLElement>(".hero-source");
      if (!hero) return;
      const q = gsap.utils.selector(hero);
      const one = <T extends Element = HTMLElement>(s: string) => hero.querySelector(s) as unknown as T;
      const html = document.documentElement;
      const reduced = prefersReducedMotion();
      const fine = window.matchMedia(FINE_POINTER_QUERY).matches;

      const svg = one<SVGSVGElement>(".big");
      const radial = one<SVGRadialGradientElement>("radialGradient");
      const wipe = one<SVGRectElement>("clipPath rect");
      const print = one(".me .in");
      const bwClip = one(".bw-clip");
      const bwUn = one(".bw-un");
      const lens = one(".lens");
      const edge = one(".edge");
      const me = one(".me");

      /* The colour arrives from the top down: one value drives the print and its edge. */
      const tone = { v: 0 }; // 0 = black and white, 1 = full colour
      // Its height is kept here, so a scroll frame reads no layout.
      let printH = print.offsetHeight;
      let lastTone = "";
      const applyTone = () => {
        const p = (tone.v * 100).toFixed(2);
        const key = `${p}/${printH}`;
        if (key === lastTone) return;
        lastTone = key;
        // Whole device pixels: the box and its counter-move then cancel exactly.
        const dpr = window.devicePixelRatio || 1;
        const y = Math.round(tone.v * printH * dpr) / dpr;
        bwClip.style.transform = `translate3d(0,${y}px,0)`;
        bwUn.style.transform = `translate3d(0,${-y}px,0)`;
        edge.style.transform = `translateY(${p}%)`;
        edge.style.opacity = tone.v > 0.005 && tone.v < 0.995 ? "0.9" : "0";
        lens.style.visibility = tone.v > 0.995 ? "hidden" : "visible";
      };
      const printSize = new ResizeObserver(() => {
        printH = print.offsetHeight;
        if (tone.v) applyTone();
      });
      printSize.observe(print);
      applyTone();

      let alive = true;
      let visible = true; // the hero is on screen
      let covered = false; // the pin is over: the sheet hides the whole screen
      let offField = () => {};
      let stopField = () => {};
      let stopName = () => {};
      let wipeWidth = NAME_BOX.width;
      // Positions depend on the faces and the portrait: measure once both are in.
      void Promise.all([
        document.fonts.load('700 100px "BGStatic"').catch(() => []),
        document.fonts.ready,
        one<HTMLImageElement>(".colour").decode().catch(() => {}),
      ]).then(() => {
        if (!alive) return;
        wipeWidth = fitName(one(".name")) || wipeWidth;
        stopName = rasteriseOutline(svg);
        // Mid-entrance the wipe is already tweening towards the baked width.
        if (!intro || intro.progress() === 1) wipe.setAttribute("width", String(wipeWidth));
        refreshAll(0);
        // The threads join once the portrait is in and the page is showing.
        offField = onPageReady(() => (stopField = startStringField(one<HTMLCanvasElement>(".field canvas"), () => visible && !covered && !isRailMoving())));
      });

      /* ---------- Entrance: after the preloader or page change, never before ---------- */
      let intro: gsap.core.Timeline | undefined;
      let offReady = () => {};
      // If the head script gave up waiting, the hero is already showing: leave it.
      if (!reduced && !html.classList.contains("hs-late")) {
        intro = gsap
          .timeline({ paused: true, defaults: { ease: "power3.out" } })
          // y in SVG units (24% of the line): a percentage on an SVG group survives a refresh badly.
          .from(q(".l1"), { y: 29, opacity: 0, duration: 1.6, ease: "expo.out" }, 0)
          .fromTo(wipe, { attr: { width: 0 } }, { attr: { width: NAME_BOX.width + 4 }, duration: 2.2, ease: "power2.inOut" }, 0.2)
          // 0.01, not 0: the portrait counts as painted from the first frame (it is the LCP).
          .from(q(".in"), { opacity: 0.01, y: 60, duration: 1.8, ease: "expo.out" }, 0.35)
          .from(q(".me .colour, .me .lens, .me .bw-layer"), { scale: 1.06, duration: 2.4, ease: "power2.out", transformOrigin: "50% 100%" }, 0.35)
          .from(q(".lead"), { opacity: 0, y: 16, duration: 1, ease: "expo.out" }, 1.4)
          .from(q(".stage1 .acts"), { opacity: 0, y: 16, duration: 1, ease: "expo.out" }, 1.55);
        intro.eventCallback("onComplete", () => stale());
        offReady = onPageReady(() => intro?.play());
      }
      if (!reduced) html.classList.add("hs");
      html.classList.remove("hs-pre");

      /* ---------- Warm-up: after the preloader, while idle, so no layer is first drawn mid-scroll ---------- */
      let idle = 0;
      const unwarm = () => {
        delete hero.dataset.warm;
      };
      const warm = () => {
        hero.querySelectorAll<HTMLImageElement>(".me img").forEach((img) => void img.decode().catch(() => {}));
        if (window.scrollY > 4) return; // already scrolling: they are being drawn anyway
        hero.dataset.warm = "";
        // Long enough for a frame to be painted with everything on it, then it is put back.
        gsap.delayedCall(0.1, unwarm);
      };
      const offWarm = reduced
        ? () => {}
        : onPageReady(() => {
            // The entrance first; a busy browser still gets it within 4s.
            idle = window.setTimeout(() => {
              idle = 0;
              if ("requestIdleCallback" in window) window.requestIdleCallback(warm, { timeout: 1500 });
              else warm();
            }, 2600);
          });

      /* ---------- One ticker: pointer easing, both lenses, weight near the pointer ---------- */
      const chars = q(".say .ch") as HTMLElement[];
      const weights: number[] = [];
      const mouse = { x: -999, y: -999, tx: -999, ty: -999 };
      let nameOn = true;
      let inSay = false;
      let lensR = 0;
      let lensTo = 0;
      let lastCx = "";
      let lastCy = "";
      let lastClip = "";
      let lastProx = 0;

      const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
      io.observe(hero);
      const move = (e: PointerEvent) => {
        mouse.tx = e.clientX;
        mouse.ty = e.clientY;
        if (mouse.x < -900) {
          mouse.x = mouse.tx;
          mouse.y = mouse.ty;
        }
      };
      const enter = () => (lensTo = 1);
      const leave = () => (lensTo = 0);
      // Boxes are kept and read again only after the page, the timeline or the window moved.
      let svgBox: DOMRect | null = null;
      let lensBox: DOMRect | null = null;
      let charBoxes: DOMRect[] | null = null;
      let lastTx = 0;
      let lastTy = 0;
      const stale = () => {
        svgBox = lensBox = null;
        charBoxes = null;
      };
      const tick = () => {
        if (!visible || covered || isScrolling()) return;
        mouse.x += (mouse.tx - mouse.x) * 0.14;
        mouse.y += (mouse.ty - mouse.y) * 0.14;
        // The SVG is touched only when the pointer really moved, and only while the name is on screen.
        if (nameOn && mouse.x > -900) {
          const r = (svgBox ??= svg.getBoundingClientRect());
          if (!r.width || !r.height) return void (svgBox = null); // not laid out (mid page change)
          const vb = svg.viewBox.baseVal;
          const cx = (((mouse.x - r.left) / r.width) * vb.width + vb.x).toFixed(0);
          const cy = (((mouse.y - r.top) / r.height) * vb.height + vb.y).toFixed(0);
          if (cx !== lastCx || cy !== lastCy) {
            lastCx = cx;
            lastCy = cy;
            radial.setAttribute("cx", cx);
            radial.setAttribute("cy", cy);
          }
        }
        lensR += (lensTo - lensR) * 0.12;
        if (!lensTo && lensR <= 0.005) lensR = 0;
        if (lensR || lastClip) {
          const b = lensR ? (lensBox ??= lens.getBoundingClientRect()) : null;
          const clip = b
            ? `circle(${(b.width * 0.3 * lensR).toFixed(0)}px at ${(mouse.x - b.left).toFixed(0)}px ${(mouse.y - b.top).toFixed(0)}px)`
            : "";
          if (clip !== lastClip) {
            lastClip = clip;
            lens.style.clipPath = clip;
          }
        }
        const now = performance.now();
        if (inSay && now - lastProx > 50 && (!charBoxes || mouse.tx !== lastTx || mouse.ty !== lastTy)) {
          lastProx = now;
          lastTx = mouse.tx;
          lastTy = mouse.ty;
          const boxes = (charBoxes ??= chars.map((c) => c.getBoundingClientRect()));
          chars.forEach((c, i) => {
            const b = boxes[i];
            const d = Math.hypot(b.left + b.width / 2 - mouse.tx, b.top + b.height / 2 - mouse.ty);
            const w = Math.round(560 + 200 * Math.max(0, 1 - d / 240));
            if (weights[i] !== w) {
              weights[i] = w;
              c.style.fontVariationSettings = `"wght" ${w},"opsz" 96`;
            }
          });
        }
      };
      // No lens and no proximity on touch.
      if (fine) {
        window.addEventListener("pointermove", move, { passive: true });
        if (!reduced) {
          me.addEventListener("pointerenter", enter);
          me.addEventListener("pointerleave", leave);
        }
        // First in the tick: reads come before the frame's writes, so they force no layout.
        gsap.ticker.add(tick, false, true);
        window.addEventListener("scroll", stale, { passive: true });
        window.addEventListener("resize", stale);
      }

      /* ---------- Chapters ---------- */
      const nums = q(".nums .n") as HTMLElement[];
      const cnt = { v: 1 };
      const fmt = () => nums.forEach((n) => {
          const text = Math.round(Number(n.dataset.n) * cnt.v).toLocaleString("en-US");
          if (n.textContent !== text) n.textContent = text;
        });
      const mm = gsap.matchMedia(hero);

      mm.add(DESKTOP, () => {
        const heroActs = one(".stage1 .acts");
        const endActs = one(".end .acts");
        gsap.set(q(".say .mk>span, .end .mk>span, .how .mk>span"), { yPercent: 110 });
        gsap.set(q(".how .idx"), { opacity: 0 });
        gsap.set(q(".nums .row"), { opacity: 0, y: 30 });
        gsap.set(endActs, { opacity: 0, y: 16, pointerEvents: "none" });
        // Invisible links are not focusable either.
        endActs.inert = true;

        // Where the reference stands the portrait: its left edge, not its middle, is measured off the centre.
        const aside = (share: number) => me.offsetWidth / 2 - window.innerWidth * share;
        // In chapter 4 the whole portrait stands below the last line and the actions, 28px clear.
        const endScale = () => {
          const end = one(".end");
          const room = window.innerHeight - (end.offsetTop + end.offsetHeight + 28);
          return Math.max(0.38, Math.min(0.64, room / me.offsetHeight));
        };
        const idx = one(".how .idx b");
        let step = 0;
        let endOn = false;
        let heroOn = true;
        // Timeline positions are in seconds-like units; scroll progress is converted to them.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: () => {
            stale();
            const i = Math.max(0, Math.min(3, Math.floor((tl.time() - 0.681) / 0.06)));
            if (i !== step) {
              step = i;
              idx.textContent = `0${i + 1}`;
            }
          },
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: `+=${PIN_SCREENS * 100}%`,
            pin: true,
            scrub: 1, // the one smoothing kept over Lenis, for the pin
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 1, // it adds height above everything else on the page
            onToggle: (self) => hero.toggleAttribute("data-pin-active", self.isActive),
            onRefresh: (self) => (covered = self.progress >= 1),
            onUpdate: (self) => {
              covered = self.progress >= 1;
              // A scroll during the entrance finishes it, so the two never fight.
              if (self.progress > 0.002 && intro?.isActive()) intro.progress(1);
              const t = self.progress * tl.duration();
              inSay = t > 0.1 && t < 0.34;
              nameOn = t < 0.17;
              const on = t > 1.11;
              if (on !== endOn) {
                endOn = on;
                endActs.inert = !on;
                gsap.set(endActs, { pointerEvents: on ? "auto" : "none" });
              }
              const first = t < 0.07;
              if (first !== heroOn) {
                heroOn = first;
                heroActs.inert = !first;
              }
            },
          },
        });
        // 1 -> 2: the name parts slowly, the intro copy leaves, the portrait steps left
        tl.fromTo(q(".l1"), { x: 0, y: 0, opacity: 1 }, { x: -280, opacity: 0, duration: 0.14, ease: "power2.inOut", immediateRender: false }, 0)
          .fromTo(q(".l2"), { x: 0, opacity: 1 }, { x: 280, opacity: 0, duration: 0.14, ease: "power2.inOut", immediateRender: false }, 0.015)
          .fromTo(q(".lead"), { opacity: 1, y: 0 }, { opacity: 0, y: 24, duration: 0.07, ease: "power2.in", immediateRender: false }, 0)
          .fromTo(heroActs, { opacity: 1, y: 0 }, { opacity: 0, y: 24, duration: 0.07, ease: "power2.in", immediateRender: false }, 0.01)
          .to(me, { x: () => aside(0.27), scale: 0.9, duration: 0.18, ease: "power3.inOut" }, 0.03)
          // colour arrives from the top down across chapters 2 to 4, never in one jump
          .to(tone, { v: 1, duration: 0.6, ease: "power1.inOut", onUpdate: applyTone }, 0.08)
          // 2: the statement, line by line
          .to(q(".say .mk>span"), { yPercent: 0, duration: 0.1, stagger: 0.03, ease: "expo.out" }, 0.12)
          .to(q(".say .mk>span"), { yPercent: -110, duration: 0.08, stagger: 0.02, ease: "power3.in" }, 0.31)
          // 3: platforms along the path, numbers counting, the portrait drifts
          .to(q(".path"), { opacity: 1, duration: 0.06 }, 0.36)
          .fromTo(q("textPath"), { attr: { startOffset: "-80%" } }, { attr: { startOffset: "8%" }, duration: 0.38 }, 0.36)
          .to(me, { x: () => aside(0.29), scale: 0.92, duration: 0.24, ease: "sine.inOut" }, 0.36)
          .to(q(".nums .row"), { opacity: 1, y: 0, duration: 0.08, stagger: 0.04, ease: "expo.out" }, 0.42)
          .fromTo(cnt, { v: 0 }, { v: 1, duration: 0.14, ease: "power2.out", onUpdate: fmt }, 0.43)
          .to(q(".nums .row"), { opacity: 0, y: -30, duration: 0.07, stagger: 0.025, ease: "power3.in" }, 0.56)
          .to(q(".path"), { opacity: 0, duration: 0.06 }, 0.7)
          // 3b: how a project goes, one word at a time, while the portrait breathes
          .to(me, { x: () => aside(0.27), scale: 0.96, duration: 0.32, ease: "sine.inOut" }, 0.62);
        const words = q(".how .step>span");
        words.forEach((w, i) => {
          const t0 = 0.68 + i * 0.06;
          tl.fromTo(w, { yPercent: 110 }, { yPercent: 0, duration: 0.03, ease: "expo.out", immediateRender: false }, t0);
          if (i < words.length - 1) tl.to(w, { yPercent: -110, duration: 0.025, ease: "power3.in" }, t0 + 0.045);
          else tl.to(w, { yPercent: -110, duration: 0.04, ease: "power3.in" }, 0.94);
        });
        tl.fromTo(q(".how .idx"), { opacity: 0 }, { opacity: 1, duration: 0.03, immediateRender: false }, 0.68)
          .fromTo(q(".how .bar i"), { scaleX: 0 }, { scaleX: 1, duration: 0.24, ease: "none", immediateRender: false }, 0.68)
          .fromTo(q(".how .note2 .mk>span"), { yPercent: 110 }, { yPercent: 0, duration: 0.05, ease: "expo.out", immediateRender: false }, 0.7)
          .to(q(".how .meta, .how .note2"), { opacity: 0, duration: 0.04 }, 0.94)
          // 4: back to the centre, the last line and the action
          .to(me, { x: 0, scale: endScale, duration: 0.16, ease: "power3.inOut" }, 0.96)
          .to(q(".end .mk>span"), { yPercent: 0, duration: 0.1, stagger: 0.04, ease: "expo.out" }, 1.03)
          .to(endActs, { opacity: 1, y: 0, duration: 0.07, ease: "expo.out" }, 1.11)
          .to(me, { y: -14, duration: 0.14, ease: "sine.inOut" }, 1.11)
          .to({}, { duration: 0.08 }, 1.17); // a short rest before the sheet rises
        // The last screen of the pin: the hero steps back under the next section (HeroSheet).
        // The sheet takes exactly one viewport of scroll, so this part is sized from the pin's length.
        const last = 1.25 / (PIN_SCREENS - 1);
        tl.to(q(".veil"), { opacity: 0.6, duration: last, ease: "power1.in" }, 1.25)
          .to(me, { scale: () => endScale() * 0.9, y: -40, duration: last, ease: "power2.in" }, 1.25)
          .to(q(".end"), { y: -60, opacity: 0.4, duration: last, ease: "power2.in" }, 1.25)
          .fromTo(q(".field"), { opacity: 1 }, { opacity: 0.3, duration: last, immediateRender: false }, 1.25);
        return () => {
          tone.v = 0;
          applyTone();
          covered = false;
          inSay = false;
          nameOn = true;
          endActs.inert = false;
          heroActs.inert = false;
          hero.removeAttribute("data-pin-active");
        };
      });

      mm.add(SMALL, () => {
        const stage = one(".stage1");
        const scrub = (end = "bottom top") => ({ trigger: stage, start: "top top", end, scrub: true });
        gsap.to(me, { y: "6svh", ease: "none", scrollTrigger: scrub() });
        gsap.to(tone, { v: 1, ease: "none", onUpdate: applyTone, scrollTrigger: scrub("bottom 30%") });
        gsap.fromTo(q(".name svg"), { yPercent: 0, opacity: 1 }, { yPercent: -20, opacity: 0.3, ease: "none", immediateRender: false, scrollTrigger: scrub() });
        (q(".panel, .end") as HTMLElement[]).forEach((p) => {
          const masks = p.querySelectorAll(".mk>span");
          if (masks.length) gsap.from(masks, { yPercent: 110, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 75%" } });
          const rows = p.querySelectorAll(".row, .acts");
          if (rows.length) gsap.from(rows, { opacity: 0, y: 24, duration: 0.8, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 70%" } });
        });
        let count: gsap.core.Tween | undefined;
        ScrollTrigger.create({
          trigger: one(".nums"),
          start: "top 70%",
          once: true,
          onEnter: () => {
            count = gsap.fromTo(cnt, { v: 0 }, { v: 1, duration: 1.4, ease: "power2.out", onUpdate: fmt });
          },
        });
        return () => {
          count?.kill();
          cnt.v = 1;
          fmt();
          tone.v = 0;
          applyTone();
        };
      });

      return () => {
        alive = false;
        offReady();
        offWarm();
        window.clearTimeout(idle);
        unwarm();
        offField();
        stopField();
        stopName();
        io.disconnect();
        printSize.disconnect();
        gsap.ticker.remove(tick);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("scroll", stale);
        window.removeEventListener("resize", stale);
        me.removeEventListener("pointerenter", enter);
        me.removeEventListener("pointerleave", leave);
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    // The pin wraps the section in a spacer: this element keeps React's own child in place.
    <div ref={root}>
      <section className="hero-source" aria-label="Introduction">
        <StringField />
        <div className="stage1">
          <BigName />
          <svg className="path" viewBox="0 0 1400 300" preserveAspectRatio="none" aria-hidden="true">
            <path id="hs-curve" d="M0,210 C300,40 520,40 700,150 S1100,270 1400,90" fill="none" />
            <text>
              <textPath href="#hs-curve" startOffset="0">
                {PATH_NAMES.map((name, i) => (
                  <tspan key={i}>
                    {i > 0 && (
                      <>
                        {" "}
                        <tspan className="sl">/</tspan>{" "}
                      </>
                    )}
                    {name}
                  </tspan>
                ))}
              </textPath>
            </text>
          </svg>
          <PortraitPrint />
          <p className="lead">
            I build websites and online stores that sell, on WordPress, Salla, Zid and Shopify, and write custom code when a
            template is not enough.
          </p>
          <div className="acts">
            <Actions />
          </div>
        </div>

        <div className="panel say">
          <h2 aria-label="I build WordPress, Salla, Zid, Shopify and custom stores that sell">
            <span aria-hidden="true">
              <span className="mk">
                <Letters text="I build" />
              </span>
              <span className="mk">
                <ScrambleWord />
              </span>
              <span className="mk">
                <Letters text="stores that" />
              </span>
              <span className="mk">
                <Letters text="sell" />
              </span>
            </span>
          </h2>
          <p className="sub">
            <span className="mk">
              <span>Fast pages, clear checkout, built to be edited by the people who run them.</span>
            </span>
          </p>
        </div>

        <div className="panel nums">
          <div className="row">
            <b>
              <span className="n" data-n="5">5</span>+
            </b>
            <span>years building for the web</span>
          </div>
          <div className="row">
            <b>
              <span className="n" data-n="2000">2,000</span>+
            </b>
            <span>websites and stores delivered</span>
          </div>
        </div>

        <div className="panel how" role="group" aria-label="How a project goes: brief, design, build, launch">
          <div className="words" aria-hidden="true">
            {STEP_WORDS.map((word) => (
              <span key={word} className="mk step">
                <span>{word}</span>
              </span>
            ))}
          </div>
          <div className="meta" aria-hidden="true">
            <span className="idx">
              <b>01</b> of 04
            </span>
            <span className="bar">
              <i />
            </span>
          </div>
          <p className="note2">
            <span className="mk">
              <span>One person from the first call to the live site, so nothing gets lost between hand-offs.</span>
            </span>
          </p>
        </div>

        <div className="end">
          <h2>
            <span className="mk">
              <span>Let&apos;s build</span>
            </span>
            <span className="mk">
              <span>
                <em>yours</em>
              </span>
            </span>
          </h2>
          <div className="acts">
            <Actions />
          </div>
        </div>
        <div className="veil" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />
      </section>
    </div>
  );
}
