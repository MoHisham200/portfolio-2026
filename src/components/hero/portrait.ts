/** The hero portrait files, shared by the markup and the route's preload links. */
import { variantUrl, type ImageFormat } from "@/lib/image-rules";

/* Both carry their soft foot in the alpha (scripts/hero-portrait-fade.mts). */
export const PORTRAIT = "/images/me/hero-portrait-fade-cutout.webp";
/** The same picture as a black-and-white print (scripts/hero-portrait-bw.mts). */
export const PORTRAIT_BW = "/images/me/hero-portrait-bw-fade-cutout.webp";

/** Rendered width: 80vh tall on desktop, 66svh on a phone, ratio 640/1185. */
export const PORTRAIT_SIZES = "(min-width: 901px) 44vh, 36vh";

export const portraitSet = (src: string, format: ImageFormat) =>
  [640, 1020].map((w) => `${variantUrl(src, w, format)} ${w}w`).join(", ");
