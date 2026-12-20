import { useEffect, useRef, useState } from "react";
import { loadMotion } from "@/lib/motion";
import { getLenis, lockScroll } from "@/lib/lenis";
import { markIntroDone } from "@/lib/page-events";

/**
 * Inline head script: runs before first paint.
 * - data-lite: touch / small screens, Save-Data or a 2G connection. These get no
 *   smooth-scroll library and animation code loaded late.
 *   Not "3g": Chrome's effectiveType is an RTT estimate and reports "3g" on ordinary
 *   desktop broadband with a high round trip.
 * - data-intro="play": every page load on a desktop-class device, no reduced
 *   motion. The full preloader (about 2.9s, skippable).
 * - data-intro="short": every load with reduced motion, or on a lite device
 *   (phones: the full version held the page's first paint behind GSAP loading,
 *   Lighthouse mobile LCP ~5s). A calm CSS-only version: everything shown at
 *   once, the panel fades after ~0.75s. No movement.
 * - data-intro="skip": only if this script throws.
 * - data-fonts once the web fonts are ready (used by .await-fonts).
 */
export const introHeadScript = `try{var d=document.documentElement;d.dataset.js="";addEventListener("DOMContentLoaded",function(){requestAnimationFrame(function(){document.fonts?document.fonts.ready.then(function(){d.dataset.fonts=""}):d.dataset.fonts=""})});var c=navigator.connection,slow=!!(c&&(c.saveData||/2g/.test(c.effectiveType||"")));var lite=slow||matchMedia("(pointer: coarse)").matches||innerWidth<768;if(lite)d.dataset.lite="";if(lite||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="short"}else{d.dataset.intro="play"}}catch(e){document.documentElement.dataset.intro="skip"}`;

/** Short version: the CSS fade in base.css ends at ~0.75s; unmount just after it. */
const SHORT_MS = 900;
/** Where the frame line waits for the page; a skip jumps here. */
const HOLD = 1.35;
/** A picture that never decodes must not keep the page covered. */
const MAX_WAIT_MS = 3500;
/** Threads: the hero's gap, and the points along each one. */
const SEG = 26;
const NAME = ["Mohamed", "Hisham"];

/** The faces and, on Home, both portrait prints: what the hero itself waits for. */
function pageAssets(): Promise<unknown> {
  const prints = [...document.querySelectorAll<HTMLImageElement>(".hero-source .me img")];
  return Promise.race([
    Promise.all([
      document.fonts.load('700 100px "BGStatic"').catch(() => []),
      document.fonts.ready,
      ...prints.map((img) => img.decode().catch(() => {})),
    ]),
    new Promise((done) => window.setTimeout(done, MAX_WAIT_MS)),
  ]);
}

/**
 * The page under the cover is still hydrating and measuring for its first moments
 * (tasks of 0.2 to 0.3s). Resolves once frames have run freely for 200ms, so the
 * sequence starts on a free main thread. A busy machine waits 1.5s at most.
 */
function pageQuiet(gsap: Awaited<ReturnType<typeof loadMotion>>["gsap"]): Promise<void> {
  return new Promise((done) => {
    const start = performance.now();
    let last = start;
    let free = start;
    const check = () => {
      const now = performance.now();
      if (now - last > 34) free = now;
      last = now;
      if (now - free < 200 && now - start < 1500) return;
      gsap.ticker.remove(check);
      done();
    };
    gsap.ticker.add(check);
  });
}

/**
 * The preloader, "Loom + Iris", on every page load (not on in-site navigation). Slack threads tighten while the
 * page gets ready, the <MH/> mark and the name set themselves, a lime line traces
 * the frame as the progress, and the screen opens as a circle from the ring that
 * follows the pointer. A click or key skips the wait. Reduced motion and lite
 * devices: the mark and name shown still, then a fade.
 */
export default function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const [mode] = useState(() => (typeof document === "undefined" ? "play" : document.documentElement.dataset.intro));

  useEffect(() => {
    // The head script failed: CSS keeps the loader hidden; nothing to run.
    if (mode === "skip") return;
    if (mode !== "play") {
      // The page under the fading panel is final: entrances need not wait for it.
      markIntroDone();
      const id = window.setTimeout(() => setGone(true), SHORT_MS);
      return () => window.clearTimeout(id);
    }
    lockScroll(true);
    let alive = true;
    let kill = () => {};
    // The page is covered, so the motion runtime is needed now, not at idle.
    loadMotion().then(({ gsap }) => {
      const el = root.current;
      const cv = el?.querySelector("canvas");
      const cx = cv?.getContext("2d");
      if (!alive || !el || !cv || !cx) return;
      // The script is running: the no-script failsafe must not cut the sequence.
      el.style.animation = "none";
      const q = gsap.utils.selector(el);
      const panel = q(".ld")[0] as HTMLElement;
      const ringSvg = q(".lring circle")[0] as unknown as SVGCircleElement;
      const run = q(".frame .run")[0] as unknown as SVGRectElement;
      const ready = pageAssets();

      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const css = getComputedStyle(document.documentElement);
      const rgb = (name: string) =>
        (css.getPropertyValue(name).trim().slice(1).match(/../g) ?? []).map((h) => parseInt(h, 16)).join(",");
      const INK = rgb("--text");
      const ACC = rgb("--accent");

      // The progress line: a rect 14px inside the viewport.
      const fw = W - 28;
      const fh = H - 28;
      const frameSvg = q(".frame")[0];
      frameSvg.setAttribute("width", String(fw));
      frameSvg.setAttribute("height", String(fh));
      frameSvg.setAttribute("viewBox", `0 0 ${fw} ${fh}`);
      q(".frame rect").forEach((r) => {
        r.setAttribute("x", "0.6");
        r.setAttribute("y", "0.6");
        r.setAttribute("width", String(fw - 1.2));
        r.setAttribute("height", String(fh - 1.2));
      });
      const total = run.getTotalLength();
      const prog = (v: number) => run.setAttribute("stroke-dasharray", `${(v * total).toFixed(1)} ${total.toFixed(1)}`);
      prog(0);

      const S = { p: 0, out: 0, ring: 0, hole: 0 };
      // The ring follows the pointer (or drifts without one) and is where the screen opens.
      const ring = { x: W / 2, y: H / 2 };
      const P = { x: -9999, y: -9999, px: -9999, vx: 0, on: false };
      const gap = W < 700 ? 22 : 18;
      const sh = H / SEG;
      const threads = Array.from({ length: Math.ceil(W / gap) + 1 }, (_, i) => ({
        ox: i * gap + 0.5,
        ph: i * 0.37,
        pts: Array.from({ length: SEG + 1 }, () => ({ x: 0, v: 0 })),
      }));

      const draw = (t: number) => {
        cx.clearRect(0, 0, W, H);
        const tx = P.on ? P.x : W * (0.5 + 0.22 * Math.sin(t * 0.55));
        const ty = P.on ? P.y : H * (0.5 + 0.2 * Math.sin(t * 0.41 + 1.2));
        ring.x += (tx - ring.x) * 0.12;
        ring.y += (ty - ring.y) * 0.12;
        const R = W < 700 ? 90 : 150;
        const slack = (1 - S.p) * (1 - S.p);
        cx.lineWidth = 1;
        threads.forEach((th, si) => {
          let near = 0;
          let prev = 0;
          cx.beginPath();
          for (let j = 0; j <= SEG; j++) {
            const p = th.pts[j];
            const y = j * sh;
            const env = Math.sin((Math.PI * j) / SEG);
            const rest = Math.sin(j * 0.38 + th.ph + t * 1.05) * 22 * slack * env;
            let f = 0;
            const dx = th.ox + p.x - ring.x;
            const d = Math.hypot(dx, y - ring.y);
            if (d < R) {
              const k = 1 - d / R;
              f = (dx >= 0 ? 1 : -1) * k * k * 26 * (P.on ? 1 : 0.55) + P.vx * k * 0.6;
              near = Math.max(near, k);
            }
            p.v += (rest + f - p.x) * 0.085;
            p.v *= 0.84;
            p.x += p.v;
            const x = th.ox + p.x;
            if (j === 0) cx.moveTo(x, 0);
            else cx.quadraticCurveTo(prev, (j - 1) * sh, (prev + x) / 2, (j - 0.5) * sh);
            prev = x;
          }
          cx.lineTo(prev, H);
          const base = si % 4 === 0 ? 0.08 : 0.048;
          cx.strokeStyle = near > 0.05 ? `rgba(${ACC},${(base + near * 0.36).toFixed(3)})` : `rgba(${INK},${base})`;
          cx.stroke();
        });
        const r = S.ring * (W < 700 ? 26 : 34) + S.hole;
        ringSvg.setAttribute("cx", ring.x.toFixed(1));
        ringSvg.setAttribute("cy", ring.y.toFixed(1));
        ringSvg.setAttribute("r", Math.max(0, r).toFixed(1));
        ringSvg.style.opacity = String(S.ring * (1 - S.out));
        // Until the screen opens the mask covers everything: leave it alone.
        if (S.hole > 0) {
          panel.style.setProperty("--mx", `${ring.x.toFixed(1)}px`);
          panel.style.setProperty("--my", `${ring.y.toFixed(1)}px`);
          panel.style.setProperty("--hole", `${S.hole.toFixed(1)}px`);
        }
      };

      const t0 = performance.now();
      const frame = () => {
        // A hitch must pause the sequence, not make it jump ahead. Set on every tick:
        // smooth scroll switches lag smoothing off when it arrives.
        gsap.ticker.lagSmoothing(50, 33);
        P.vx = P.px < -999 ? 0 : P.x - P.px;
        P.px = P.x;
        draw((performance.now() - t0) / 1000);
      };
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        P.x = e.clientX;
        P.y = e.clientY;
        P.on = true;
      };
      const leave = () => (P.on = false);

      gsap.set(q(".mark .lt"), { opacity: 0, y: 70 });
      gsap.set(q(".mark .bl"), { x: 560, opacity: 0 });
      gsap.set(q(".mark .brr"), { x: -560, opacity: 0 });
      gsap.set(q(".mark .sl"), { opacity: 0, y: 120 });
      gsap.set(q(".nm .wd > span"), { yPercent: 115, opacity: 1 });

      const release = () => {
        lockScroll(false);
        markIntroDone();
      };
      const tl = gsap.timeline({ paused: true });
      void pageQuiet(gsap).then(() => {
        if (alive) tl.play();
      });
      tl.to(S, { p: 0.8, duration: HOLD, ease: "power2.inOut", onUpdate: () => prog(S.p) }, 0)
        .to(S, { ring: 1, duration: 0.7, ease: "power3.out" }, 0.2)
        .to(q(".mark .lt"), { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.08 }, 0.12)
        .to(q(".mark .bl, .mark .brr"), { x: 0, opacity: 1, duration: 0.9, ease: "expo.out" }, 0.3)
        .to(q(".mark .sl"), { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, 0.55)
        .to(q(".nm .wd > span"), { yPercent: 0, duration: 0.75, ease: "expo.out", stagger: 0.028 }, 0.55)
        .addPause(HOLD, () => {
          void ready.then(() => {
            if (alive) tl.play();
          });
        })
        .to(S, { p: 1, duration: 0.4, ease: "power2.out", onUpdate: () => prog(S.p) }, HOLD)
        // The identity steps back, the frame line lets go, and the ring opens the screen from where it stands.
        .to(q(".nm .wd > span"), { yPercent: -115, duration: 0.45, ease: "power3.in", stagger: 0.012 }, 1.62)
        .to(q(".mark"), { y: -16, opacity: 0, duration: 0.45, ease: "power3.in" }, 1.66)
        .to(q(".frame"), { opacity: 0, duration: 0.4, ease: "none" }, 1.8)
        .to(S, { hole: Math.hypot(W, H) * 1.05, duration: 1.05, ease: "power3.inOut" }, 1.95)
        // 150ms into the opening: the hero's entrance starts.
        .call(release, [], 2.1)
        .to(S, { out: 1, duration: 0.35, ease: "none" }, 2.65);

      const skip = () => {
        void ready.then(() => {
          if (alive && tl.time() < HOLD) {
            tl.play();
            tl.time(HOLD);
          }
        });
      };
      window.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerleave", leave);
      window.addEventListener("pointerdown", skip, { once: true });
      window.addEventListener("keydown", skip, { once: true });
      gsap.ticker.add(frame);
      kill = () => {
        gsap.ticker.remove(frame);
        // Back to what the page runs with: none under smooth scroll, else GSAP's default.
        if (getLenis()) gsap.ticker.lagSmoothing(0);
        else gsap.ticker.lagSmoothing(500, 33);
        window.removeEventListener("pointermove", move);
        document.removeEventListener("pointerleave", leave);
        window.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
        tl.kill();
      };
      tl.eventCallback("onComplete", () => {
        kill();
        setGone(true);
      });
    });
    return () => {
      alive = false;
      kill();
      lockScroll(false);
    };
  }, [mode]);

  if (gone) return null;

  return (
    <div ref={root} className="intro-loader fixed inset-0 z-(--z-loader)" aria-hidden="true">
      <div className="ld">
        <canvas />
        <svg className="frame">
          <rect className="track" rx="18" />
          <rect className="run" rx="18" strokeDasharray="0 99999" />
        </svg>
        <div className="id">
          {/* The mark of public/brand/logo.svg, drawn here so each part can move on its own. */}
          <svg className="mark" viewBox="-10 -63 3714 875">
            <path className="br bl" d="M328 26 L82 375 L328 724" />
            <path className="sl" d="M2956 764 L3182 -14" />
            <path className="br brr" d="M3366 26 L3612 375 L3366 724" />
            <path className="lt" d="M1716 0V750H1519V74L1563 79L1273 750H1063L772 81L817 76V750H620V0H940L1209 644H1129L1396 0Z" />
            <path className="lt" d="M1866 0H2073V750H1866ZM2456 0H2664V750H2456ZM1982 277H2542V461H1982Z" />
          </svg>
          <div className="nm">
            {NAME.map((word) => (
              <span key={word} className="wd">
                {[...word].map((c, i) => (
                  <span key={i}>{c}</span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>
      {/* Outside the masked panel: the ring rides the edge of the opening. */}
      <svg className="lring">
        <circle cx="-99" cy="-99" r="0" />
      </svg>
    </div>
  );
}
