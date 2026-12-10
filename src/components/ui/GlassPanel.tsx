import type { ComponentPropsWithoutRef, ElementType } from "react";

type GlassPanelProps<T extends ElementType> = {
  as?: T;
  /** Denser fill for text-heavy panels. */
  strong?: boolean;
  /** Live backdrop blur (default true). Turn off for large panels over moving content. */
  blur?: boolean;
} & ComponentPropsWithoutRef<T>;

/**
 * Liquid-glass surface: translucent tint, backdrop blur and a rim lit from above.
 * Styling lives in .glass (styles/base.css); add data-tilt for the pointer light.
 */
export default function GlassPanel<T extends ElementType = "div">({
  as,
  strong = false,
  blur = true,
  className = "",
  ...rest
}: GlassPanelProps<T>) {
  const Tag: ElementType = as ?? "div";
  return <Tag className={`glass ${strong ? "glass--strong" : ""} ${blur ? "" : "glass--flat"} ${className}`} {...rest} />;
}
