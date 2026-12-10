"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { usePageTransition, type TransitionKind } from "./TransitionProvider";

type Props = ComponentProps<typeof Link> & { href: string; kind?: TransitionKind };

/**
 * next/link that routes through the page transition. A link that contains a
 * [data-shared] image morphs it into the destination's [data-shared-target].
 * Modified clicks behave natively.
 */
export default function TransitionLink({ href, kind, onClick, target, ...rest }: Props) {
  const { navigate } = usePageTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      (target && target !== "_self")
    )
      return;
    e.preventDefault();
    const shared = kind ? null : e.currentTarget.querySelector("[data-shared]");
    navigate(href, { kind: shared ? "morph" : kind, shared });
  };

  return <Link href={href} target={target} onClick={handleClick} {...rest} />;
}
