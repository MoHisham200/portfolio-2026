import type { ReactNode, SVGProps } from "react";

/* Interface icons: one 16px grid, one 1.5px stroke, square caps. */

type Props = SVGProps<SVGSVGElement>;

function Icon({ children, className = "", ...rest }: Props & { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      className={`shrink-0 ${className}`}
      {...rest}
    >
      {children}
    </svg>
  );
}

export const ArrowRight = (p: Props) => (
  <Icon {...p}>
    <path d="M3 8h10M9 4l4 4-4 4" />
  </Icon>
);
export const ArrowLeft = (p: Props) => (
  <Icon {...p}>
    <path d="M13 8H3M7 4 3 8l4 4" />
  </Icon>
);
export const ArrowUp = (p: Props) => (
  <Icon {...p}>
    <path d="M8 13V3M4 7l4-4 4 4" />
  </Icon>
);
export const External = (p: Props) => (
  <Icon {...p}>
    <path d="M5 11l6-6M6 5h5v5" />
  </Icon>
);
export const Copy = (p: Props) => (
  <Icon {...p}>
    <path d="M6 6h7v7H6zM3 10V3h7" />
  </Icon>
);
export const Check = (p: Props) => (
  <Icon {...p}>
    <path d="M3 8.5 6.5 12 13 4.5" />
  </Icon>
);
export const Menu = (p: Props) => (
  <Icon {...p}>
    <path d="M2 5h12M2 11h12" />
  </Icon>
);
export const Close = (p: Props) => (
  <Icon {...p}>
    <path d="m4 4 8 8M12 4l-8 8" />
  </Icon>
);
export const Command = (p: Props) => (
  <Icon {...p}>
    <path d="M6 6h4v4H6zM6 6H4.5A1.5 1.5 0 1 1 6 4.5V6ZM10 6V4.5A1.5 1.5 0 1 1 11.5 6H10ZM10 10h1.5a1.5 1.5 0 1 1-1.5 1.5V10ZM6 10v1.5A1.5 1.5 0 1 1 4.5 10H6Z" />
  </Icon>
);
export const Search = (p: Props) => (
  <Icon {...p}>
    <circle cx="7" cy="7" r="4" />
    <path d="m10 10 3.5 3.5" />
  </Icon>
);
export const Pause = (p: Props) => (
  <Icon {...p}>
    <path d="M5.5 3.5v9M10.5 3.5v9" />
  </Icon>
);
export const Play = (p: Props) => (
  <Icon {...p}>
    <path d="M5 3.5v9l7-4.5z" />
  </Icon>
);
export const Desktop = (p: Props) => (
  <Icon {...p}>
    <path d="M2 3.5h12v8H2zM6 14h4M8 11.5V14" />
  </Icon>
);
export const Phone = (p: Props) => (
  <Icon {...p}>
    <path d="M4.5 1.5h7v13h-7zM7 12.5h2" />
  </Icon>
);
export const Code = (p: Props) => (
  <Icon {...p}>
    <path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5" />
  </Icon>
);
