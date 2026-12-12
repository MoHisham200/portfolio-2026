import Img from "@/components/media/Img";
import { useRef } from "react";
import { Close } from "@/components/icons/ui";

const graphic = "/images/me/top-achiever.webp";

const alt =
  "Moharb Corporation's “Top Achiever” announcement with a portrait of Mohamed Hisham, Programming, thanking him for his dedication and performance";

/*
 * TODO(Mohamed): add the month or year of the award, and confirm Moharb Marketing
 * Agency is happy for their graphic to appear here.
 */
/**
 * The award in a frame: the announcement large enough to read its title, the
 * award named beside it in our type, and a button that opens it full size.
 */
export default function Award() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <div className="award">
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        data-cursor="open"
        className="award__frame"
      >
        <Img src={graphic} alt="" sizes="(min-width: 1024px) 288px, 70vw" className="award__img" />
        <span className="sr-only">View the Top Achiever announcement full size</span>
      </button>
      <div className="award__text">
        <h3 className="award__name">Top Achiever</h3>
        <p className="text-muted">An award from Moharb Marketing Agency</p>
      </div>

      {/* A click on the backdrop closes; Esc is native to a modal dialog. */}
      <dialog
        ref={dialog}
        aria-label="Top Achiever announcement"
        className="about-lightbox"
        data-lenis-prevent
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <Img src={graphic} alt={alt} sizes="(min-width: 640px) 560px, 92vw" className="about-lightbox__img" />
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
