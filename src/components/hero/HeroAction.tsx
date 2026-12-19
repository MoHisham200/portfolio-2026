import type { CSSProperties, PointerEvent } from "react";
import TransitionLink from "@/components/transition/TransitionLink";

/** The fill grows from where the pointer came in, and shrinks to where it left. */
const setXY = (e: PointerEvent<HTMLAnchorElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--x", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
  el.style.setProperty("--y", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
};

const Arrow = () => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.5 13.5l9-9M6 4.5h7.5V12" />
  </svg>
);

/** "Roll + Fill", the hero's two actions (styles: hero-source.css). */
export default function HeroAction({ to, label, variant }: { to: string; label: string; variant: "primary" | "secondary" }) {
  return (
    <TransitionLink
      href={to}
      className={`b ${variant === "primary" ? "p" : "s"}`}
      aria-label={label}
      onPointerEnter={setXY}
      onPointerLeave={setXY}
    >
      <span className="fx" />
      <span className="w" aria-hidden="true">
        {[...label].map((c, i) => {
          const char = c === " " ? "\u00a0" : c;
          return (
            <span key={i} style={{ "--i": i } as CSSProperties} data-c={char}>
              {char}
            </span>
          );
        })}
      </span>
      {variant === "primary" && (
        <span className="ic">
          <Arrow />
          <Arrow />
        </span>
      )}
    </TransitionLink>
  );
}
