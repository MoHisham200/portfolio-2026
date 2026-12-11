import type { CSSProperties } from "react";
import {
  siClaude,
  siClaudecode,
  siCss,
  siCursor,
  siElementor,
  siFacebook,
  siFigma,
  siGooglechrome,
  siGit,
  siGithub,
  siGsap,
  siHtml5,
  siInstagram,
  siJavascript,
  siNextdotjs,
  siPhp,
  siReact,
  siSalla,
  siShopify,
  siTailwindcss,
  siTypescript,
  siVercel,
  siWhatsapp,
  siWoocommerce,
  siWordpress,
} from "simple-icons";
import { marks } from "./brand-marks";

type Mark = { title: string; hex: string; paths: readonly string[]; viewBox: string; rule?: "evenodd" };

const si = (icon: { title: string; hex: string; path: string }): Mark => ({
  title: icon.title,
  hex: icon.hex,
  paths: [icon.path],
  viewBox: "0 0 24 24",
});

const BRANDS = {
  salla: si(siSalla),
  zid: marks.zid as Mark,
  shopify: si(siShopify),
  wordpress: si(siWordpress),
  woocommerce: si(siWoocommerce),
  easyorder: marks.easyorder as Mark,
  rekaz: marks.rekaz as Mark,
  elementor: si(siElementor),
  nextjs: si(siNextdotjs),
  react: si(siReact),
  typescript: si(siTypescript),
  javascript: si(siJavascript),
  html5: si(siHtml5),
  css: si(siCss),
  tailwind: si(siTailwindcss),
  gsap: si(siGsap),
  php: si(siPhp),
  git: si(siGit),
  github: si(siGithub),
  figma: si(siFigma),
  vercel: si(siVercel),
  claude: si(siClaude),
  claudecode: si(siClaudecode),
  cursor: si(siCursor),
  chrome: si(siGooglechrome),
  whatsapp: si(siWhatsapp),
  instagram: si(siInstagram),
  facebook: si(siFacebook),
  linkedin: marks.linkedin as Mark,
};

export type BrandName = keyof typeof BRANDS;

/** Display names as they appear in copy, mapped to a mark. Anything else has none. */
const ALIASES: Record<string, BrandName> = {
  salla: "salla",
  zid: "zid",
  shopify: "shopify",
  wordpress: "wordpress",
  woocommerce: "woocommerce",
  easyorder: "easyorder",
  rekaz: "rekaz",
  elementor: "elementor",
  "next.js": "nextjs",
  react: "react",
  typescript: "typescript",
  javascript: "javascript",
  html: "html5",
  css: "css",
  "tailwind css": "tailwind",
  gsap: "gsap",
  php: "php",
  git: "git",
  github: "github",
  figma: "figma",
  vercel: "vercel",
  claude: "claude",
  "claude code": "claudecode",
  cursor: "cursor",
  whatsapp: "whatsapp",
  instagram: "instagram",
  facebook: "facebook",
  linkedin: "linkedin",
};

export const brandFor = (label: string): BrandName | undefined => ALIASES[label.toLowerCase()];

/** Near-black brand colours (GitHub, Next.js, Vercel…) would vanish on our ground. */
function onDark(hex: string): string {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (luma < 0.12) return "var(--text)";
  return luma < 0.3 ? `color-mix(in oklab, #${hex} 65%, var(--text))` : `#${hex}`;
}

/** The mark's own colour, lightened where it would vanish on the dark ground. */
export const brandColor = (name: BrandName) => onDark(BRANDS[name].hex);

type Props = {
  name: BrandName;
  className?: string;
  /** Set when the mark stands alone, without the brand's name beside it. */
  label?: string;
};

/**
 * A brand mark. Rests in --text-muted; its own colour fades in with a soft glow
 * when it, or the `group` around it, is hovered or focused (see hover.css).
 */
export default function BrandIcon({ name, className = "size-5", label }: Props) {
  const mark = BRANDS[name];
  return (
    <svg
      viewBox={mark.viewBox}
      className={`brand-icon shrink-0 ${className}`}
      style={{ "--brand-color": onDark(mark.hex) } as CSSProperties}
      fill="currentColor"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {mark.paths.map((d) => (
        <path key={d.slice(0, 24)} d={d} fillRule={mark.rule} />
      ))}
    </svg>
  );
}
