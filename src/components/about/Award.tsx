"use client";

import Image from "next/image";
import { useRef } from "react";
import { Close } from "@/components/icons/ui";
import graphic from "../../../public/images/me/top-achiever.webp";

const alt = "Moharb Corporation's “Top Achiever” announcement with a portrait of Mohamed Hisham, Programming";

/*
 * TODO(Mohamed): add the month or year of the award, and confirm Moharb is happy for
 * their graphic to appear here. To drop the picture, keep the line and remove the button.
 */
export default function Award() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <div className="about-award">
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        data-cursor="open"
        className="about-award__thumb"
      >
        <Image src={graphic} alt="" sizes="80px" className="h-auto w-20 rounded-sm" />
        <span className="sr-only">View the Top Achiever announcement full size</span>
      </button>
      <div>
        <h3 className="font-sans text-sm font-semibold tracking-normal text-subtle">Awards</h3>
        <p className="text-lg">Top Achiever, Moharb Corporation</p>
      </div>

      {/* A click on the backdrop closes; Esc is native to a modal dialog. */}
      <dialog
        ref={dialog}
        aria-label="Top Achiever announcement"
        className="about-lightbox"
        data-lenis-prevent
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <Image src={graphic} alt={alt} sizes="(min-width: 640px) 560px, 92vw" quality={90} className="about-lightbox__img" />
        <form method="dialog">
          <button className="about-lightbox__close">
            <Close className="size-4" />
            <span className="sr-only">Close</span>
          </button>
        </form>
      </dialog>
    </div>
  );
}
