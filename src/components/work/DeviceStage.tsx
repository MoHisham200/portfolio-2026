import { useEffect, useRef, useState, type CSSProperties } from "react";
import Img, { imageSources } from "@/components/media/Img";

type Props = {
  accent: string;
  second: string;
  desktop: { src: string; alt: string; /** The whole page, tall: it scrolls by itself inside the laptop. */ full?: string };
  mobile: { src: string; alt: string; /** The whole page, tall: it scrolls by itself inside the phone. */ full?: string };
  sizes?: string;
};

/** The tall screenshot, from the build-time variants when it has them. */
function TallShot({ src, alt, sizes, className }: { src: string; alt: string; sizes: string; className: string }) {
  const { src: fallback, srcSet } = imageSources(src);
  return <img src={fallback} srcSet={srcSet} sizes={sizes} alt={alt} decoding="async" loading="lazy" className={className} />;
}

/**
 * A laptop with a phone in front of it, on a ground tinted with the site's colour.
 * With `full` images, each screen shows its whole page: it first shows the top, then
 * glides to the bottom and back, on the compositor (a transform in CSS), only while
 * the stage is on screen. Reduced motion: the top of the page, still.
 */
export default function DeviceStage({ accent, second, desktop, mobile, sizes = "(min-width: 768px) 44vw, 82vw" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || !(desktop.full || mobile.full)) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: "80px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [desktop.full, mobile.full]);

  return (
    <div ref={root} className="work-card" style={{ "--brand": accent, "--brand-2": second } as CSSProperties}>
      <div data-tilt data-live={live ? "" : undefined} className="work-card__media device-stage">
        <div className="device-laptop__lid">
          <div className="device-laptop__screen">
            <Img src={desktop.src} alt={desktop.alt} fill sizes={sizes} className="object-cover object-top" />
            {desktop.full && <TallShot src={desktop.full} alt="" sizes={sizes} className="shot-scroll shot-scroll--desktop" />}
          </div>
        </div>
        <div aria-hidden="true" className="device-laptop__base" />
        <div className="device-phone device-stage__phone z-[2]">
          <div className="device-phone__screen">
            <Img src={mobile.src} alt={mobile.alt} fill sizes="(min-width: 768px) 11vw, 22vw" className="object-cover object-top" />
            {mobile.full && <TallShot src={mobile.full} alt="" sizes="(min-width: 768px) 11vw, 22vw" className="shot-scroll shot-scroll--phone" />}
          </div>
        </div>
      </div>
    </div>
  );
}
