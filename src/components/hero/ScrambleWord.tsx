import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { onPageReady } from "@/lib/page-events";
import { prefersReducedMotion } from "@/lib/motion";
import { isScrolling } from "@/lib/scroll";

const WORDS = ["WordPress", "Salla", "Zid", "Shopify", "custom"];
const GLYPHS = "<>/{}[]=+*#_$01";
const STEPS = 18;

/**
 * The lime platform word: every 2.4s it dissolves into code glyphs and settles on the
 * next platform. Screen readers get the heading's own label instead.
 */
export default function ScrambleWord() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let next: gsap.core.Tween | undefined;
    let call: gsap.core.Tween | undefined;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(el.closest(".hero-source") ?? el);
    let index = 0;

    const scramble = (to: string) => {
      const from = el.textContent ?? "";
      const length = Math.max(from.length, to.length);
      let frame = 0;
      const step = () => {
        if (isScrolling()) return void (call = gsap.delayedCall(0.12, step));
        let out = "";
        for (let i = 0; i < length; i++) {
          if (frame >= STEPS * (i / length) + 4) out += to[i] ?? "";
          else out += `<span class="s">${GLYPHS[(Math.random() * GLYPHS.length) | 0]}</span>`;
        }
        el.innerHTML = out;
        frame++;
        if (frame <= STEPS + 4) call = gsap.delayedCall(1 / 40, step);
        else el.textContent = to;
      };
      step();
    };
    const cycle = (wait: number) => {
      next = gsap.delayedCall(wait, () => {
        if (isScrolling()) return cycle(0.12);
        if (visible) {
          index = (index + 1) % WORDS.length;
          scramble(WORDS[index]);
        }
        cycle(2.4);
      });
    };

    // Starts 2s into the hero's entrance, then one change every 2.4s.
    const off = onPageReady(() => {
      next?.kill();
      cycle(4.4);
    });
    return () => {
      off();
      io.disconnect();
      next?.kill();
      call?.kill();
      el.textContent = WORDS[0];
    };
  }, []);

  return (
    <span ref={ref} className="rot">
      {WORDS[0]}
    </span>
  );
}
