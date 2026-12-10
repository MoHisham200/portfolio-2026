import type { ComponentPropsWithoutRef, ReactNode } from "react";
import TransitionLink from "@/components/transition/TransitionLink";
import { ArrowRight } from "@/components/icons/ui";

type Variant = "primary" | "ghost";
type Size = "sm" | "md" | "lg";

type Common = {
  variant?: Variant;
  size?: Size;
  /** Show the trailing arrow (steps forward on hover). External links get none. */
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
  "group/btn inline-flex select-none items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap " +
  "disabled:pointer-events-none disabled:opacity-40";

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-7 text-lg",
};

const variants: Record<Variant, string> = {
  // --wipe: the colour that floods in from the pointer (styles/hover.css).
  primary: "bg-accent text-accent-ink shadow-sm [--wipe:var(--text)]",
  ghost: "text-text shadow-[inset_0_0_0_1px_var(--line-strong)] [--wipe:var(--surface-3)] hover:shadow-[inset_0_0_0_1px_var(--text-subtle)]",
};

/** Primary (lime fill, one per screen) or ghost (outline). */
export default function Button(props: ButtonAsLink | ButtonAsButton) {
  const { variant = "primary", size = "md", arrow = false, className = "", children, ...rest } = props;
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  const content = (
    <>
      <span>{children}</span>
      {arrow && <ArrowRight className="size-4 transition-transform duration-300 ease-out group-hover/btn:translate-x-0.5" />}
    </>
  );

  if (typeof rest.href === "string") {
    const { href, external, ...anchorProps } = rest as Omit<ButtonAsLink, keyof Common>;
    const isExternal = external ?? /^(https?:|mailto:|tel:)/.test(href);
    if (isExternal) {
      const newTab = /^https?:/.test(href);
      return (
        <a
          data-btn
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
      <TransitionLink data-btn href={href} className={cls} {...anchorProps}>
        {content}
      </TransitionLink>
    );
  }

  const { type = "button", ...buttonProps } = rest as Omit<ButtonAsButton, keyof Common>;
  return (
    <button data-btn type={type} className={cls} {...buttonProps}>
      {content}
    </button>
  );
}
