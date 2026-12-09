"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

// Register once, globally. Always import gsap & plugins from "@/lib/gsap".
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);
  // Same curves as the CSS tokens (--ease-out, --ease-in-out), so CSS and GSAP motion match.
  CustomEase.create("mh-out", "0.16, 1, 0.3, 1");
  CustomEase.create("mh-in-out", "0.65, 0, 0.35, 1");
  gsap.defaults({ ease: "mh-out", duration: 0.65 });
}

export { gsap, ScrollTrigger, SplitText, CustomEase, useGSAP };

/** Media query string for users who prefer reduced motion. */
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Matches devices with a precise pointer that can hover (mouse / trackpad). */
export const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function hasFinePointer(): boolean {
  return typeof window !== "undefined" && window.matchMedia(FINE_POINTER_QUERY).matches;
}
