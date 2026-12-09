Add my brand logo to the portfolio (Next.js App Router + TS + Tailwind). Do these steps exactly:

1. If `gsap` is not in package.json, run `npm i gsap`.
2. Create `src/components/brand/Logo.tsx` with EXACTLY this content (don't change the SVG paths):

```tsx
"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

type LogoProps = {
  /** Tailwind classes for size/position, e.g. "h-8 w-auto" */
  className?: string;
  /** Play the intro animation on mount (default: true) */
  animate?: boolean;
  /** Replay the animation when hovered (default: true) */
  replayOnHover?: boolean;
  /** Delay before the intro starts, in seconds */
  delay?: number;
};

const ACCENT = "#B9F26B";
const WHITE = "#F2F4F0";

/**
 * <MH/> brand logo. Pure SVG (no font needed), animated with GSAP.
 * Respects prefers-reduced-motion: shows the final logo with no motion.
 */
export default function Logo({
  className = "h-8 w-auto",
  animate = true,
  replayOnHover = true,
  delay = 0,
}: LogoProps) {
  const root = useRef<SVGSVGElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useLayoutEffect(() => {
    if (!root.current) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        tl.current = gsap
          .timeline({ paused: true, delay })
          .fromTo(
            q(".mh-l"),
            { opacity: 0, y: 180, fill: ACCENT },
            { opacity: 1, y: 0, fill: WHITE, duration: 0.6, ease: "power3.out", stagger: 0.16 }
          )
          .fromTo(q(".mh-bl"), { x: 360, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "back.out(2.2)" }, 0.45)
          .fromTo(q(".mh-br"), { x: -360, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "back.out(2.2)" }, 0.45)
          .fromTo(
            q(".mh-sl"),
            { strokeDashoffset: 1.05, opacity: 0 },
            { strokeDashoffset: 0, opacity: 1, duration: 0.45, ease: "power2.inOut" },
            0.9
          );
        if (animate) tl.current.play(0);
        else tl.current.progress(1);
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
      tl.current = null;
    };
  }, [animate, delay]);

  const replay = () => {
    if (replayOnHover && tl.current && !tl.current.isActive()) tl.current.restart(true);
  };

  return (
    <svg
      ref={root}
      viewBox="-10 -63 3714 875"
      className={className}
      role="img"
      aria-label="Mohamed Hisham"
      onMouseEnter={replay}
      onFocus={replay}
    >
      <title>Mohamed Hisham</title>
      <g fill="none" stroke={ACCENT} strokeWidth={92} strokeLinecap="square" strokeLinejoin="miter">
        <path className="mh-bl" d="M328 26 L82 375 L328 724" />
        <path className="mh-sl" d="M2956 764 L3182 -14" pathLength={1} strokeDasharray="1 3" />
        <path className="mh-br" d="M3366 26 L3612 375 L3366 724" />
      </g>
      <g fill={WHITE}>
        <path className="mh-l" d="M1716 0V750H1519V74L1563 79L1273 750H1063L772 81L817 76V750H620V0H940L1209 644H1129L1396 0Z" />
        <path className="mh-l" d="M1866 0H2073V750H1866ZM2456 0H2664V750H2456ZM1982 277H2542V461H1982Z" />
      </g>
    </svg>
  );
}
```

3. Create `public/brand/logo.svg` (static version, transparent background) with EXACTLY:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -63 3714 875" width="371" height="87" role="img" aria-label="Mohamed Hisham">
  <title>Mohamed Hisham</title>
  <g fill="none" stroke="#B9F26B" stroke-width="92" stroke-linecap="square" stroke-linejoin="miter">
    <path id="mh-bl" d="M328 26 L82 375 L328 724"/>
    <path id="mh-sl" d="M2956 764 L3182 -14"/>
    <path id="mh-br" d="M3366 26 L3612 375 L3366 724"/>
  </g>
  <g fill="#F2F4F0">
    <path id="mh-m" d="M1716 0V750H1519V74L1563 79L1273 750H1063L772 81L817 76V750H620V0H940L1209 644H1129L1396 0Z"/>
    <path id="mh-h" d="M1866 0H2073V750H1866ZM2456 0H2664V750H2456ZM1982 277H2542V461H1982Z"/>
  </g>
</svg>
```

4. Favicon: create `src/app/icon.svg` with EXACTLY the content below (Next.js picks it up automatically). If `src/app/favicon.ico` is the default Next.js favicon, delete it so it doesn't override this one.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">
  <rect width="1000" height="1000" rx="220" fill="#0B0C0B" stroke="#F2F4F0" stroke-opacity=".14" stroke-width="16"/>
  <g transform="scale(0.36)">
    <g transform="translate(0 1014)">
      <path fill="#F2F4F0" transform="translate(-378 0)" d="M1716 0V750H1519V74L1563 79L1273 750H1063L772 81L817 76V750H620V0H940L1209 644H1129L1396 0Z"/>
      <path fill="#F2F4F0" transform="translate(-128 0)" d="M1866 0H2073V750H1866ZM2456 0H2664V750H2456ZM1982 277H2542V461H1982Z"/>
      <path fill="none" stroke="#B9F26B" stroke-width="120" stroke-linecap="square" d="M1438 800 L1638 -50"/>
    </g>
  </g>
</svg>
```

5. If there is a site header component, put the logo at its start: `<Link href="/" aria-label="Home"><Logo className="h-8 md:h-9 w-auto" /></Link>`. If there is no header yet, don't create one; just tell me the logo is ready to import.
6. Run `npm run build` and fix any error related to these files. Then tell me what you created/changed.
