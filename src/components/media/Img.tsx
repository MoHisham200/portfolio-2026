import type { CSSProperties, ImgHTMLAttributes } from "react";
import { preload } from "react-dom";
import manifest from "@/generated/images.json";
import { formatsFor, variantUrl, variantWidths, type ImageEntry } from "@/lib/image-rules";

const images = manifest as unknown as Record<string, ImageEntry>;

/** The width the plain `src` falls back to (no srcset support, or the preload hint). */
const FALLBACK_WIDTH = 1080;

export type ImageSources = {
  /** AVIF srcset, when the image has one. */
  avif?: string;
  /** WebP srcset (or the bare path, for an image the pipeline does not know). */
  srcSet?: string;
  src: string;
  width?: number;
  height?: number;
  blur?: string;
};

/**
 * Responsive sources for an image under /public, from the build-time variants
 * (scripts/build-images.mts). An unknown path (an SVG, a file added since the last
 * `npm run images`) is passed through unchanged.
 */
export function imageSources(src: string): ImageSources {
  const entry = images[src];
  if (!entry) return { src };
  const [width, height, blur] = entry;
  const widths = variantWidths(width);
  const formats = formatsFor(src);
  const set = (format: "avif" | "webp") => widths.map((w) => `${variantUrl(src, w, format)} ${w}w`).join(", ");
  const fallback = widths.find((w) => w >= FALLBACK_WIDTH) ?? widths[widths.length - 1];
  return {
    avif: formats.includes("avif") ? set("avif") : undefined,
    srcSet: set("webp"),
    src: variantUrl(src, fallback, "webp"),
    width,
    height,
    blur,
  };
}

type ImgProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height" | "placeholder"> & {
  /** A path under /public, e.g. /projects/x/desktop.webp. */
  src: string;
  alt: string;
  /** Fill the nearest positioned parent (no width/height on the element). */
  fill?: boolean;
  /** Above the fold: preload, load eagerly, high fetch priority. */
  priority?: boolean;
  /** Show the blurred placeholder until the picture arrives (photographs only). */
  placeholder?: "blur";
};

const fillStyle: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

/**
 * <picture> with AVIF + WebP srcsets, intrinsic width/height (no layout shift) and an
 * optional blur placeholder. Replaces next/image: `fill`, `sizes`, `priority`,
 * `placeholder="blur"` behave the same. Lazy and async by default.
 */
export default function Img({
  src,
  alt,
  sizes = "100vw",
  fill = false,
  priority = false,
  placeholder,
  loading,
  fetchPriority,
  decoding = "async",
  style,
  ...rest
}: ImgProps) {
  const s = imageSources(src);

  if (priority) {
    // React hoists this into <head>, in the prerendered HTML too.
    preload(s.src, {
      as: "image",
      fetchPriority: "high",
      ...(s.avif ? { imageSrcSet: s.avif, type: "image/avif" } : s.srcSet ? { imageSrcSet: s.srcSet, type: "image/webp" } : {}),
      imageSizes: sizes,
    });
  }

  const blur: CSSProperties | undefined =
    placeholder === "blur" && s.blur
      ? {
          backgroundImage: `url("${s.blur}")`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: (style?.objectPosition as string | undefined) ?? "50% 50%",
        }
      : undefined;

  const img = (
    <img
      src={s.src}
      srcSet={s.srcSet}
      sizes={s.srcSet ? sizes : undefined}
      alt={alt}
      width={fill ? undefined : s.width}
      height={fill ? undefined : s.height}
      loading={loading ?? (priority ? "eager" : "lazy")}
      fetchPriority={fetchPriority ?? (priority ? "high" : undefined)}
      decoding={decoding}
      style={{ color: "transparent", ...(fill ? fillStyle : null), ...blur, ...style }}
      {...rest}
    />
  );

  if (!s.avif) return img;
  return (
    <picture style={{ display: "contents" }}>
      <source type="image/avif" srcSet={s.avif} sizes={sizes} />
      {img}
    </picture>
  );
}
