import { useEffect, useRef, useState } from "react";
import { loadMotion } from "@/lib/motion";
import { lockScroll } from "@/lib/lenis";
import { markIntroDone } from "@/lib/page-events";

export const INTRO_KEY = "mh-intro-seen";

/**
 * Inline head script: runs before first paint.
 * - data-lite: touch / small screens, Save-Data or a 2G connection. These get no
 *   smooth-scroll library and animation code loaded late.
 *   Not "3g": Chrome's effectiveType is an RTT estimate and reports "3g" on ordinary
 *   desktop broadband with a high round trip.
 * - data-intro="play": first visit this session on a desktop-class device, no
 *   reduced motion. The full preloader (about 2.6s, skippable).
 * - data-intro="short": first visit with reduced motion, or on a lite device
 *   (phones: the full version held the page's first paint behind GSAP loading,
 *   Lighthouse mobile LCP ~5s). A calm CSS-only version: everything shown at
 *   once, the panel fades after ~0.75s. No movement.
 * - data-intro="skip": every later visit this session, or if this script throws.
 * - data-fonts once the web fonts are ready (used by .await-fonts).
 */
export const introHeadScript = `try{var d=document.documentElement;d.dataset.js="";addEventListener("DOMContentLoaded",function(){requestAnimationFrame(function(){document.fonts?document.fonts.ready.then(function(){d.dataset.fonts=""}):d.dataset.fonts=""})});var c=navigator.connection,slow=!!(c&&(c.saveData||/2g/.test(c.effectiveType||"")));var lite=slow||matchMedia("(pointer: coarse)").matches||innerWidth<768;if(lite)d.dataset.lite="";if(sessionStorage.getItem("${INTRO_KEY}")){d.dataset.intro="skip"}else if(lite||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="short"}else{d.dataset.intro="play"}}catch(e){document.documentElement.dataset.intro="skip"}`;

/** Short version: the CSS fade in base.css ends at ~0.75s; unmount just after it. */
const SHORT_MS = 900;
/** Where the mark has set itself and the timeline waits for the page; a skip jumps here. */
const HOLD = 1.1;
/** A picture that never decodes must not keep the page covered. */
const MAX_WAIT_MS = 4000;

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

function remember() {
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // Storage blocked (private mode): the intro simply plays again next visit.
  }
}

/**
 * The preloader, "Mark", first visit only. The <MH/> mark sets itself over a
 * hairline that fills while the page gets ready; the line becomes a lime seam and
 * two halves open the way the page transition does. A click or key skips to the
 * opening. Reduced motion and lite devices: the mark shown still, then a fade.
 */
export default function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const [mode] = useState(() => (typeof document === "undefined" ? "play" : document.documentElement.dataset.intro));

  useEffect(() => {
    // Later visits: CSS keeps the loader hidden (display: none); nothing to run.
    if (mode === "skip") return;
    remember();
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
      if (!alive || !el) return;
      // The script is running: the no-script failsafe must not cut the sequence.
      el.style.animation = "none";
      const q = gsap.utils.selector(el);
      const ready = pageAssets();
      const release = () => {
        lockScroll(false);
        markIntroDone();
      };
      const tl = gsap.timeline({ paused: true });
      const resume = () =>
        void ready.then(() => {
          if (alive) tl.play();
        });

      gsap.set(q(".lt"), { opacity: 0, y: 60 });
      gsap.set(q(".bl"), { x: 520, opacity: 0 });
      gsap.set(q(".brr"), { x: -520, opacity: 0 });
      gsap.set(q(".sl"), { opacity: 0 });
      gsap.set(q(".rule i"), { scaleX: 0 });
      tl.to(q(".lt"), { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.07 }, 0.1)
        .to(q(".bl, .brr"), { x: 0, opacity: 1, duration: 0.75, ease: "power4.out" }, 0.28)
        .to(q(".sl"), { opacity: 1, duration: 0.3, ease: "none" }, 0.6)
        .to(q(".rule i"), { scaleX: 0.7, duration: 0.9, ease: "power2.inOut" }, 0.2)
        .addPause(HOLD, resume)
        .to(q(".rule i"), { scaleX: 1, duration: 0.25, ease: "power2.out" }, HOLD)
        .to(q(".mark"), { y: -14, opacity: 0, duration: 0.35, ease: "power2.in" }, 1.32)
        .to(q(".rule"), { opacity: 0, duration: 0.2, ease: "none" }, 1.42)
        .fromTo(el, { "--seam": 0 }, { "--seam": 1, duration: 0.42, ease: "power3.inOut" }, 1.38)
        // 40ms into the opening: the hero's entrance starts.
        .call(release, [], 1.86)
        .to(q(".bar.t"), { yPercent: -101, duration: 0.78, ease: "power4.inOut" }, 1.82)
        .to(q(".bar.b"), { yPercent: 101, duration: 0.78, ease: "power4.inOut" }, 1.82)
        .to(el, { "--seam": 0, duration: 0.3, ease: "none" }, 2.3);

      const skip = () => {
        if (tl.time() >= HOLD) return;
        tl.pause(HOLD);
        resume();
      };
      window.addEventListener("pointerdown", skip);
      window.addEventListener("keydown", skip);
      kill = () => {
        window.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
        tl.kill();
      };
      tl.eventCallback("onComplete", () => {
        kill();
        setGone(true);
      });
      tl.play();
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
      <div className="bar t" />
      <div className="bar b" />
      <div className="stage">
        {/* The mark of public/brand/logo.svg, drawn here so each part can move on its own. */}
        <svg className="mark" viewBox="-10 -63 3714 875">
          <path className="br bl" d="M328 26 L82 375 L328 724" />
          <path className="sl" d="M2956 764 L3182 -14" />
          <path className="br brr" d="M3366 26 L3612 375 L3366 724" />
          <path className="lt" d="M1716 0V750H1519V74L1563 79L1273 750H1063L772 81L817 76V750H620V0H940L1209 644H1129L1396 0Z" />
          <path className="lt" d="M1866 0H2073V750H1866ZM2456 0H2664V750H2456ZM1982 277H2542V461H1982Z" />
        </svg>
      </div>
      <div className="rule">
        <i />
      </div>
    </div>
  );
}
