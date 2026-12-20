import { variantUrl } from "@/lib/image-rules";
import { PORTRAIT, PORTRAIT_BW, PORTRAIT_SIZES, portraitSet } from "./portrait";

function Picture({ src, alt, className }: { src: string; alt: string; className: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={portraitSet(src, "avif")} sizes={PORTRAIT_SIZES} />
      <img
        className={`fade ${className}`}
        src={variantUrl(src, 640, "webp")}
        srcSet={portraitSet(src, "webp")}
        sizes={PORTRAIT_SIZES}
        width={640}
        height={1185}
        alt={alt}
        aria-hidden={alt ? undefined : true}
        fetchPriority="high"
        draggable={false}
      />
    </picture>
  );
}

/**
 * The portrait as a darkroom print: the colour photo underneath, the black-and-white
 * print over it (clipped away from the top as the colour arrives), a second colour
 * copy clipped to the peek lens, and the lime line that rides the boundary.
 */
export default function PortraitPrint() {
  return (
    <div className="me">
      <div className="in">
        <Picture src={PORTRAIT} alt="Mohamed Hisham, arms crossed, smiling" className="colour" />
        {/* The wipe is two counter-moving boxes (transforms only), so the print itself never repaints. */}
        <div className="bw-layer">
          <div className="bw-clip">
            <div className="bw-un">
              <Picture src={PORTRAIT_BW} alt="" className="bw" />
            </div>
          </div>
        </div>
        <Picture src={PORTRAIT} alt="" className="lens" />
        <span className="edge" aria-hidden="true" />
      </div>
    </div>
  );
}
