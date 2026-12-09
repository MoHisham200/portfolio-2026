import type { ComponentPropsWithoutRef } from "react";
import Container from "./Container";

type SectionProps = ComponentPropsWithoutRef<"section"> & {
  /** Wrap children in a <Container> (default true). */
  contained?: boolean;
  /** Fill at least one screen (default false). */
  screen?: boolean;
};

/**
 * Page section. Sections carry a solid ground so later ones can layer over earlier
 * ones on scroll (the layering motion is added per section later).
 */
export default function Section({
  contained = true,
  screen = false,
  className = "",
  children,
  ...rest
}: SectionProps) {
  return (
    <section
      className={`relative py-(--section-y) ${screen ? "min-h-svh" : ""} ${className}`}
      {...rest}
    >
      {contained ? <Container>{children}</Container> : children}
    </section>
  );
}
