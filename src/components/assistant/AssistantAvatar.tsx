import { useEffect, useRef } from "react";
import avatar from "@/generated/avatar.json";
import { onSettled } from "@/lib/idle";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";

/*
 * The part of the 40x40 grid that is shown: head and collar, face centred.
 * (scripts/assistant-avatar.mts writes the grid from the hero cut-out.)
 */
const VIEW = { x: 2, y: 3, n: 36 };
const { eyes, mouth } = avatar;

/** "#b9f26b" -> "rgba(185,242,107,a)": resolved once, so a frame never parses colour functions. */
function rgba(hex: string, a: number) {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex.trim());
  const [r, g, b] = m ? m.slice(1).map((h) => parseInt(h, 16)) : [242, 244, 240];
  return `rgba(${r},${g},${b},${a})`;
}

type Props = {
  /** CSS pixels, square. */
  size: number;
  /** A reply is typing: the mouth moves and a few pixels shimmer. */
  talking?: boolean;
  className?: string;
};

/**
 * Mini Mohamed: Mohamed's portrait as a pixel field (the site's background
 * language), lime and white on dark. Idle it breathes (the shoulders rise a little)
 * and blinks every few seconds; talking, the mouth opens and closes; pointed at,
 * the pixels under the pointer swell and the eyes follow it. About 30 frames a
 * second, and only while on screen. Reduced motion: one still frame.
 */
export default function AssistantAvatar({ size, talking = false, className = "" }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const talkingRef = useRef(talking);
  const draw = useRef<(() => void) | null>(null);

  useEffect(() => {
    talkingRef.current = talking;
    draw.current?.();
  }, [talking]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    const css = getComputedStyle(document.documentElement);
    const lime = css.getPropertyValue("--accent").trim() || "#b9f26b";
    const white = css.getPropertyValue("--text").trim() || "#f2f4f0";
    // Level 0 (hair, shirt) faint; 1 dim lime; 2 lime (skin); 3 white (highlights).
    const fills = [rgba(white, 0.16), rgba(lime, 0.42), rgba(lime, 1), rgba(white, 1)];

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    el.width = Math.round(size * dpr);
    el.height = Math.round(size * dpr);
    const cell = (size * dpr) / VIEW.n;
    const dot = cell * 0.78;

    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    const pointer = { x: -1, y: -1, on: false };
    let blinkAt = 0;
    let blinkUntil = 0;
    let mouthOpen = 0;
    let mouthNext = 0;
    let shimmer: number[] = [];

    const frame = (now: number) => {
      const still = reduced.matches;
      const t = now / 1000;
      ctx.clearRect(0, 0, el.width, el.height);

      // Blink: every 2.5-6s, for 140ms.
      if (!still && now > blinkAt) {
        blinkUntil = now + 140;
        blinkAt = now + 2500 + Math.random() * 3500;
      }
      const blinking = !still && now < blinkUntil;

      // Talking: the mouth row opens and closes, a few face pixels shimmer.
      const speaking = talkingRef.current && !still;
      if (speaking && now > mouthNext) {
        mouthOpen = Math.random() < 0.7 ? 1 + Math.floor(Math.random() * 2) : 0;
        mouthNext = now + 70 + Math.random() * 90;
        shimmer = Array.from({ length: 6 }, () => Math.floor(Math.random() * VIEW.n * VIEW.n));
      } else if (!speaking) {
        mouthOpen = 0;
        shimmer = [];
      }

      // The eyes follow the pointer by one cell.
      const look = pointer.on ? Math.sign(Math.round((pointer.x / el.width - 0.5) * 3)) : 0;
      const breathe = still ? 0 : Math.sin(t * 1.5) * 0.45 * cell;

      for (let gy = 0; gy < VIEW.n; gy++) {
        const y = gy + VIEW.y;
        const row = avatar.rows[y];
        if (!row) continue;
        // The shoulders rise more than the head.
        const lift = breathe * (gy / VIEW.n);
        for (let gx = 0; gx < VIEW.n; gx++) {
          const x = gx + VIEW.x;
          const ch = row[x];
          if (!ch || ch === ".") continue;
          let level = Number(ch);

          const eyeRow = y === eyes.y;
          const onEye = eyeRow && eyes.x.some((ex) => x === ex - 1 + look || x === ex + look);
          const wasEye = eyeRow && eyes.x.some((ex) => x === ex - 1 || x === ex);
          if (wasEye && !onEye) level = 2;
          if (onEye) level = blinking ? 2 : 0;
          if (speaking && mouthOpen && y >= mouth.y && y < mouth.y + mouthOpen && x > mouth.x[0] && x < mouth.x[1])
            level = y === mouth.y ? 3 : 0;
          if (shimmer.includes(gy * VIEW.n + gx) && level >= 1) level = 3;

          let s = dot;
          const cx = gx * cell + cell / 2;
          const cy = gy * cell + cell / 2 - lift;
          if (pointer.on && !still) {
            const d = Math.hypot(cx - pointer.x, cy - pointer.y) / (cell * 5);
            if (d < 1) {
              s = dot * (1 + 0.45 * (1 - d));
              if (level === 1) level = 2;
            }
          }
          ctx.fillStyle = fills[level];
          ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
        }
      }
    };

    let raf = 0;
    let last = 0;
    let visible = true;
    // Until the page has loaded and gone idle: one still frame (the loop would
    // compete with hydration and the hero reveal).
    let settled = false;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // 20fps at rest (breathing is slow), 30fps while talking or pointed at.
      if (now - last < (talkingRef.current || pointer.on ? 33 : 50)) return;
      last = now;
      frame(now);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (!settled || reduced.matches || !visible || document.hidden) frame(performance.now());
      else raf = requestAnimationFrame(loop);
    };
    draw.current = () => {
      if (reduced.matches) frame(performance.now());
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(el);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * el.width;
      pointer.y = ((e.clientY - r.top) / r.height) * el.height;
      pointer.on = true;
    };
    const leave = () => {
      pointer.on = false;
    };
    // The pointer is read from the closest interactive parent (the bubble), so the
    // face reacts as soon as the pointer is over the button, not only the canvas.
    const host = el.closest<HTMLElement>("button, [data-avatar-host]") ?? el;
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    reduced.addEventListener("change", start);
    document.addEventListener("visibilitychange", start);
    start();
    const offSettled = onSettled(() => {
      settled = true;
      start();
    }, 4000);
    return () => {
      offSettled();
      cancelAnimationFrame(raf);
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", start);
      draw.current = null;
    };
  }, [size]);

  return <canvas ref={canvas} aria-hidden="true" className={className} style={{ width: size, height: size }} />;
}
