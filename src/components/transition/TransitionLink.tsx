import type { ComponentProps, MouseEvent } from "react";
import { Link } from "react-router";
import { prefetchPage } from "@/lib/prefetch";
import { usePageTransition, type TransitionKind } from "./TransitionProvider";

type Props = Omit<ComponentProps<typeof Link>, "to"> & { href: string; kind?: TransitionKind };

/**
 * React Router <Link> that routes through the page transition. A link that contains
 * a [data-shared] image morphs it into the destination's [data-shared-target].
 * Modified clicks behave natively. The next route's code is fetched on hover or
 * focus (prefetch="intent"), so the transition rarely waits for it.
 */
export default function TransitionLink({ href, kind, onClick, onPointerEnter, onFocus, onTouchStart, target, ...rest }: Props) {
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

  // Intent (hover, focus, first touch): the next page's HTML and hero picture too.
  const warm = () => void prefetchPage(href);

  return (
    <Link
      to={href}
      prefetch="intent"
      target={target}
      onClick={handleClick}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        warm();
      }}
      onFocus={(e) => {
        onFocus?.(e);
        warm();
      }}
      onTouchStart={(e) => {
        onTouchStart?.(e);
        warm();
      }}
      {...rest}
    />
  );
}
