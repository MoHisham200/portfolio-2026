import type { ComponentPropsWithoutRef, ReactNode } from "react";
import TransitionLink from "@/components/transition/TransitionLink";

type Variant = "primary" | "ghost" | "glass";
type Size = "sm" | "md" | "lg";

type Common = {
  variant?: Variant;
  size?: Size;
  /** Show the trailing arrow (steps forward on hover). */
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

type ButtonAsLink = Common & { href: string; external?: boolean } & Omit<
    ComponentPropsWithoutRef<"a">,
    "href" | "className" | "children"
  >;
type ButtonAsButton = Common & { href?: undefined } & Omit<
    ComponentPropsWithoutRef<"button">,
    "className" | "children"
  >;

const base =
  "group/btn relative inline-flex select-none items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap " +
  "transition-[background-color,color,box-shadow,transform] duration-200 ease-out-soft active:scale-[0.97] active:duration-100 " +
  "disabled:pointer-events-none disabled:opacity-40";

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-7 text-lg",
};

const variants: Record<Variant, string> = {
  primary: "bg-accent text-accent-ink hover:bg-accent-strong shadow-sm",
  ghost: "text-text shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-surface-2 hover:shadow-[inset_0_0_0_1px_var(--text-subtle)]",
  glass: "glass text-text hover:[--shine:1]",
};

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4 transition-transform duration-300 ease-out group-hover/btn:translate-x-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="square" />
    </svg>
  );
}

/** Primary (lime fill, one per screen), ghost (outline), glass (liquid-glass surface). */
export default function Button(props: ButtonAsLink | ButtonAsButton) {
  const { variant = "primary", size = "md", arrow = false, className = "", children, ...rest } = props;
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  const content = (
    <>
      <span>{children}</span>
      {arrow && <Arrow />}
    </>
  );

  if (typeof rest.href === "string") {
    const { href, external, ...anchorProps } = rest as Omit<ButtonAsLink, keyof Common>;
    const isExternal = external ?? /^(https?:|mailto:|tel:)/.test(href);
    if (isExternal) {
      const newTab = /^https?:/.test(href);
      return (
        <a
          href={href}
          className={cls}
          {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...anchorProps}
        >
          {content}
        </a>
      );
    }
    return (
      <TransitionLink href={href} className={cls} {...anchorProps}>
        {content}
      </TransitionLink>
    );
  }

  const { type = "button", ...buttonProps } = rest as Omit<ButtonAsButton, keyof Common>;
  return (
    <button type={type} className={cls} {...buttonProps}>
      {content}
    </button>
  );
}
