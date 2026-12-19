/**
 * The motion runtime chunk. NEVER import this file statically: it is loaded on
 * demand by `loadMotion()` in `@/lib/motion` (use `useMotion` / `onMotion`), so
 * GSAP stays out of the first-load bundle.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
// Refreshes come from ONE place (`refreshAll` in @/lib/motion). The tab coming back to
// the front is left out of the automatic ones (a re-measure there is a jump), and a
// touch device's URL bar resizing the viewport must not re-measure every trigger.
// The Home hero imports this module statically, so the prerender runs it too: no window there.
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: "DOMContentLoaded,load,resize" });
// Same curves as the CSS tokens (--ease-out, --ease-in-out), so CSS and GSAP motion match.
CustomEase.create("mh-out", "0.16, 1, 0.3, 1");
CustomEase.create("mh-in-out", "0.65, 0, 0.35, 1");
gsap.defaults({ ease: "mh-out", duration: 0.65 });

export { gsap, ScrollTrigger, SplitText, CustomEase };
