"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const REEL = "01234567890123456789";

/**
 * A figure whose digits roll into place the first time it is seen. The server
 * renders it already settled, so without JavaScript, under reduced motion, or
 * when it is on screen at load, it simply reads right. Tabular figures and fixed
 * one-line boxes: nothing shifts.
 */
export default function Odometer({ value, className = "" }: { value: string; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return;
    el.dataset.state = "wound";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.state = "rolling";
        io.disconnect();
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.state;
    };
  }, []);

  return (
    <span ref={root} className={`odo ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="odo__row">
        {[...value].map((char, i) =>
          /\d/.test(char) ? (
            <span key={i} className="odo__digit">
              <span className="odo__reel" style={{ "--d": 10 + Number(char), "--i": i } as CSSProperties}>
                {[...REEL].map((d, j) => (
                  <span key={j}>{d}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={i} className="odo__char">
              {char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
