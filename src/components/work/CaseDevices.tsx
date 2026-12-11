import Image, { getImageProps } from "next/image";

type Shot = { fold: string; full: string };

type Props = { name: string; host: string; desktop: Shot; mobile: Shot };

/*
 * Resized by the image optimizer to the frame it is shown in. Only the source set is
 * used: the screenshots differ in height, so no width/height goes on the element
 * (the frames are fixed boxes, nothing shifts).
 */
function responsive(src: string, sizes: string) {
  const { props } = getImageProps({ src, alt: "", width: 1, height: 1, sizes });
  return { src: props.src, srcSet: props.srcSet, sizes };
}

/**
 * One screen of a device that scrolls by hand through the whole page. The first
 * screenful loads first and sits underneath until the full-length image arrives.
 */
type ScreenProps = { shot: Shot; label: string; alt: string; sizes: string; box: string; fold: string };

function Screen({ shot, label, alt, sizes, box, fold }: ScreenProps) {
  const full = responsive(shot.full, sizes);
  return (
    // A scrolling region has to be reachable by keyboard.
    <div role="region" aria-label={label} tabIndex={0} data-lenis-prevent className={`case-screen ${box}`}>
      <div className="relative">
        <div className={`absolute inset-x-0 top-0 ${fold}`}>
          <Image src={shot.fold} alt="" fill sizes={sizes} loading="eager" fetchPriority="high" className="object-cover object-top" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...full} alt={alt} decoding="async" fetchPriority="low" className="relative" />
      </div>
    </div>
  );
}

/**
 * The project's home page on a desktop and a phone, side by side, each scrollable.
 * The browser frame is where a project card's image lands ([data-shared-target]).
 */
export default function CaseDevices({ name, host, desktop, mobile }: Props) {
  return (
    <div className="grid items-end gap-8 md:grid-cols-[minmax(0,1fr)_23%] md:gap-6">
      <figure data-shared-target className="device-browser device-browser--static [container-type:inline-size]">
        <div className="device-browser__bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="ml-2 truncate font-mono text-xs leading-none text-subtle">{host}</span>
        </div>
        <Screen
          shot={desktop}
          box="aspect-[16/10]"
          fold="aspect-[16/10]"
          sizes="(min-width: 1440px) 1000px, (min-width: 768px) 70vw, 100vw"
          label={`${name} on desktop, scrollable`}
          alt={`${name}, desktop home page, full length`}
        />
      </figure>
      <figure className="device-phone !relative mx-auto w-[min(17rem,72%)] md:w-full">
        <div className="device-phone__screen">
          <Screen
            shot={mobile}
            box="h-full"
            fold="aspect-[390/844]"
            sizes="(min-width: 768px) 23vw, 72vw"
            label={`${name} on a phone, scrollable`}
            alt={`${name}, mobile home page, full length`}
          />
        </div>
      </figure>
    </div>
  );
}
