import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { Close } from "@/components/icons/ui";
import { store } from "@/lib/storage";
import MiniMohamed from "./MiniMohamed";
import { useWalker } from "./useWalker";

const Panel = lazy(() => import("./AssistantPanel"));
const loadPanel = () => void import("./AssistantPanel");

const MINIMISED = "mh:mini-minimised";
const PANEL_ID = "mini-mohamed";

/**
 * Mini Mohamed: a drawn character who strolls under the header (along the foot of
 * the screen on small ones), looks at the pointer, waves, and says a line about
 * where the visitor is. Click him for the assistant. He can be put away, and that
 * choice is remembered. Only he himself takes clicks. Reduced motion: he stands
 * still. The chat panel's code loads on the first hover, focus or tap, and stays
 * mounted once opened so the conversation survives closing it.
 */
export default function Assistant() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [talking, setTalking] = useState(false);
  // Read after mount: the prerendered page cannot know the choice.
  const [small, setSmall] = useState<boolean | null>(null);
  const man = useRef<HTMLButtonElement>(null);
  const walker = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setSmall(store.get(MINIMISED) === "1"), 0);
    return () => window.clearTimeout(t);
  }, []);

  const line = useWalker(walker, pathname, small === false, open);

  const show = useCallback(() => {
    setMounted(true);
    setOpen(true);
  }, []);

  const close = useCallback((refocus = true) => {
    setOpen(false);
    setTalking(false);
    if (refocus) man.current?.focus({ preventScroll: true });
  }, []);

  const putAway = (away: boolean) => {
    setSmall(away);
    store.set(MINIMISED, away ? "1" : "0");
    // Focus follows him to wherever he went.
    window.setTimeout(() => (away ? chip : man).current?.focus({ preventScroll: true }), 30);
  };

  return (
    <div className="mm" data-open={open ? "" : undefined}>
      {mounted && (
        <Suspense fallback={null}>
          <Panel id={PANEL_ID} open={open} onClose={close} onTalking={setTalking} talking={talking} />
        </Suspense>
      )}

      {small === false && (
        <div ref={walker} className="mm-walker" data-talk={talking || line ? "" : undefined}>
          <button
            ref={man}
            type="button"
            className="mm-man"
            aria-label={open ? "Close Mohamed's assistant" : "Open Mohamed's assistant"}
            aria-expanded={open}
            aria-controls={mounted ? PANEL_ID : undefined}
            data-cursor="link"
            onPointerEnter={loadPanel}
            onFocus={loadPanel}
            onClick={() => (open ? close() : show())}
          >
            <MiniMohamed />
          </button>
          <button type="button" className="mm-hide" aria-label="Minimise Mini Mohamed" onClick={() => putAway(true)}>
            <Close className="size-3" />
          </button>
          {/* Passing remarks: not announced, so they never talk over a screen reader. */}
          <p className="mm-say" aria-hidden="true" data-on={line && !open ? "" : undefined}>
            {line}
          </p>
        </div>
      )}

      {small && (
        <button
          ref={chip}
          type="button"
          className="mm-chipback"
          aria-label="Bring Mini Mohamed back"
          data-cursor="link"
          onClick={() => putAway(false)}
        >
          <MiniMohamed head />
        </button>
      )}
    </div>
  );
}
