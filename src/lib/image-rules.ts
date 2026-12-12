/**
 * Rules shared by the build-time image script (scripts/build-images.mts) and <Img>,
 * so the client only needs each image's size to know which variants exist.
 */

/** Candidate widths; each image gets the ones below its own width, plus its own width. */
export const WIDTHS = [256, 384, 640, 828, 1080, 1440, 1920];

export type ImageFormat = "avif" | "webp";

/** [width, height] or [width, height, blur data URL]. */
export type ImageEntry = [number, number] | [number, number, string];

export const variantWidths = (width: number) => [...WIDTHS.filter((w) => w < width), width];

/*
 * Full-length page screenshots (up to 14000px tall) are scrolled by hand inside the
 * case-study devices. AVIF at that height is very slow to encode and barely smaller
 * than WebP for flat UI, so they get WebP only. Everything else gets AVIF + WebP.
 */
export const formatsFor = (src: string): ImageFormat[] => (/-full\.webp$/.test(src) ? ["webp"] : ["avif", "webp"]);

/** /projects/x/desktop.webp -> /_img/projects/x/desktop/<width>.<format> */
export const variantUrl = (src: string, width: number, format: ImageFormat) =>
  `/_img${src.replace(/\.webp$/, "")}/${width}.${format}`;
