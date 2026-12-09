import type { ComponentPropsWithoutRef, ElementType } from "react";

type ContainerProps<T extends ElementType> = {
  as?: T;
} & ComponentPropsWithoutRef<T>;

/** Max 1440px content column with fluid side gutters. Every block sits on these two edges. */
export default function Container<T extends ElementType = "div">({
  as,
  className = "",
  ...rest
}: ContainerProps<T>) {
  const Tag = as ?? "div";
  return <Tag className={`mx-auto w-full max-w-(--container) px-(--gutter) ${className}`} {...rest} />;
}
