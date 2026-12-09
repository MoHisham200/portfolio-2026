"use client";

import { useRef, type ComponentPropsWithoutRef, type ElementType, type PointerEvent } from "react";

type GlassPanelProps<T extends ElementType> = {
  as?: T;
  /** Denser fill for text-heavy panels (menus, the header over busy content). */
  strong?: boolean;
  /** Pointer-following specular highlight (default true; fine pointers only). */
  shine?: boolean;
  /** Live backdrop blur (default true). Turn off for large panels over moving content. */
  blur?: boolean;
} & ComponentPropsWithoutRef<T>;

/**
 * Liquid-glass surface: translucent tint + backdrop blur/saturate, a gradient rim
 * that is lit from above (reads as light refracting through the edge), and a soft
 * specular that follows the pointer. Styling lives in .glass (src/styles/base.css).
 */
export default function GlassPanel<T extends ElementType = "div">({
  as,
  strong = false,
  shine = true,
  blur = true,
  className = "",
  onPointerMove,
  onPointerLeave,
  ...rest
}: GlassPanelProps<T>) {
  const Tag: ElementType = as ?? "div";
  const ref = useRef<HTMLElement>(null);

  const move = (e: PointerEvent<HTMLElement>) => {
    onPointerMove?.(e);
    if (!shine || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
    ref.current.style.setProperty("--shine", "1");
  };
  const leave = (e: PointerEvent<HTMLElement>) => {
    onPointerLeave?.(e);
    ref.current?.style.setProperty("--shine", "0");
  };

  return (
    <Tag
      ref={ref}
      className={`glass ${strong ? "glass--strong" : ""} ${blur ? "" : "glass--flat"} ${className}`}
      onPointerMove={move}
      onPointerLeave={leave}
      {...rest}
    />
  );
}
