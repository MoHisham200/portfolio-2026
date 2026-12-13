import { useEffect, useRef, useState } from "react";
import Logo from "@/components/brand/Logo";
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
 *   reduced motion. The full preloader (about 1.8s, skippable).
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
/** Where the split starts: a skip jumps here. */
const SPLIT = 1.2;
const SLATS = 7;

/** Three short lines, typed. Facts only: what the site is and what it holds. */
const LOG = ["$ boot ~/mohamed-hisham", "> load work: salla, zid, shopify, wordpress", "> ready"];

function remember() {
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // Storage blocked (private mode): the intro simply plays again next visit.
  }
}

/**
 * The preloader, first visit only. The <MH/> mark draws itself, a boot log types
 * three lines and a counter runs to 100; then the panel splits into slats that lift
 * from the centre outward and hand over to the hero's entrance. Any click or key
 * skips straight to the split. Reduced motion: the same frame, shown still, fades.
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
      const q = gsap.utils.selector(el);
      const counter = q(".intro-count")[0] as HTMLElement;
      const n = { v: 0 };
      const release = () => {
        lockScroll(false);
        markIntroDone();
      };
      const tl = gsap
        .timeline()
        .to(n, {
          v: 100,
          duration: 1.15,
          ease: "power2.inOut",
          onUpdate: () => {
            counter.textContent = String(Math.round(n.v)).padStart(3, "0");
          },
        }, 0.1)
        .addLabel("split", SPLIT)
        .to(q(".intro-frame"), { opacity: 0, duration: 0.18, ease: "none" }, SPLIT - 0.05)
        .to(q(".intro-slat"), { yPercent: -101, duration: 0.45, ease: "mh-in-out", stagger: { each: 0.03, from: "center" } }, SPLIT)
        // The hero's entrance starts while the slats are still lifting.
        .call(release, [], SPLIT + 0.1);
      // Each line types itself (a stepped clip, one step per character).
      q(".intro-line").forEach((line, i) => {
        tl.fromTo(
          line,
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 0.22, ease: `steps(${LOG[i].length})` },
          [0.15, 0.42, 0.68][i],
        );
      });

      const skip = () => {
        if (tl.time() < SPLIT - 0.05) tl.time(SPLIT - 0.05);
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
      <div className="intro-slats">
        {Array.from({ length: SLATS }, (_, i) => (
          <span key={i} className="intro-slat" />
        ))}
      </div>
      <div className="intro-frame">
        <Logo className="h-auto w-[min(64vw,22rem)]" animate={mode === "play"} replayOnHover={false} delay={0.05} speed={1.5} />
        <div className="intro-boot">
          <ol className="intro-log">
            {LOG.map((line) => (
              <li key={line} className="intro-line">
                {line}
              </li>
            ))}
          </ol>
          <span className="intro-count">000</span>
        </div>
        <p className="intro-skip">Click or press any key to skip</p>
      </div>
    </div>
  );
}
