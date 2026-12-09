import type { ComponentPropsWithoutRef } from "react";

type TagProps = ComponentPropsWithoutRef<"span"> & {
  /** "accent" marks the one current/selected chip; everything else stays neutral. */
  tone?: "neutral" | "accent";
};

/** Small label chip in mono: platform names, stack items, tags on projects. */
export default function Tag({ tone = "neutral", className = "", ...rest }: TagProps) {
  const tones = {
    neutral: "text-muted shadow-[inset_0_0_0_1px_var(--line-strong)]",
    accent: "bg-accent-soft text-accent shadow-[inset_0_0_0_1px_rgb(185_242_107/0.3)]",
  };
  return (
    <span
      className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 font-mono text-xs tracking-tight ${tones[tone]} ${className}`}
      {...rest}
    />
  );
}
