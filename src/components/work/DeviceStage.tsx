import Img from "@/components/media/Img";
import type { CSSProperties } from "react";

type Props = {
  accent: string;
  second: string;
  desktop: { src: string; alt: string };
  mobile: { src: string; alt: string };
  sizes?: string;
};

/** A laptop with a phone in front of it, on a ground tinted with the site's colour. */
export default function DeviceStage({ accent, second, desktop, mobile, sizes = "(min-width: 768px) 44vw, 82vw" }: Props) {
  return (
    <div className="work-card" style={{ "--brand": accent, "--brand-2": second } as CSSProperties}>
      <div data-tilt className="work-card__media device-stage">
        <div className="device-laptop__lid">
          <div className="device-laptop__screen">
            <Img src={desktop.src} alt={desktop.alt} fill sizes={sizes} className="object-cover object-top" />
          </div>
        </div>
        <div aria-hidden="true" className="device-laptop__base" />
        <div className="device-phone device-stage__phone z-[2]">
          <div className="device-phone__screen">
            <Img src={mobile.src} alt={mobile.alt} fill sizes="(min-width: 768px) 11vw, 22vw" className="object-cover object-top" />
          </div>
        </div>
      </div>
    </div>
  );
}
