import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { Close } from "@/components/icons/ui";
import type { Lang } from "@/data/assistant-says";
import { arabic } from "@/lib/arabic-font";
import { store } from "@/lib/storage";
import MiniMohamed from "./MiniMohamed";
import { useBubble } from "./useBubble";
import { useWalker } from "./useWalker";

const Panel = lazy(() => import("./AssistantPanel"));
const loadPanel = () => void import("./AssistantPanel");

const MINIMISED = "mh:mini-minimised";
const PANEL_ID = "mini-mohamed";
/** Shared with the panel's EN / عربي switch, which announces a change on window. */
export const LANG_KEY = "mh:assistant-lang";
export const LANG_EVENT = "mh:lang";

/**
 * Mini Mohamed: a drawn character who lives in the bottom-left corner, takes a short
 * walk along the foot of the screen now and then, looks at the pointer, waves, and
 * says a line about where the visitor is, in Arabic unless they switched to English
 * (the bubble types it and his mouth follows). Click him for the assistant. He can be put away, and that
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
  const [lang, setLang] = useState<Lang>("ar");
  const man = useRef<HTMLButtonElement>(null);
  const say = useRef<HTMLParagraphElement>(null);
  const waveOff = useRef(0);
  const walker = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setSmall(store.get(MINIMISED) === "1"), 0);
    const read = () => setLang(store.get(LANG_KEY) === "en" ? "en" : "ar");
    read();
    window.addEventListener(LANG_EVENT, read);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener(LANG_EVENT, read);
    };
  }, []);

  const line = useWalker(walker, pathname, small === false, open, lang);
  useBubble(say, walker, line, small === false);

  /** Hovering him is a greeting: he waves back. */
  const greet = () => {
    loadPanel();
    const el = walker.current;
    if (!el) return;
    el.dataset.wave = "";
    window.clearTimeout(waveOff.current);
    waveOff.current = window.setTimeout(() => el.removeAttribute("data-wave"), 1600);
  };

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
        <div ref={walker} className="mm-walker" data-talk={talking ? "" : undefined}>
          <button
            ref={man}
            type="button"
            className="mm-man"
            aria-label={open ? "Close Mohamed's assistant" : "Open Mohamed's assistant"}
            aria-expanded={open}
            aria-controls={mounted ? PANEL_ID : undefined}
            data-cursor="link"
            onPointerEnter={greet}
            onFocus={loadPanel}
            onClick={() => (open ? close() : show())}
          >
            <MiniMohamed />
          </button>
          <button type="button" className="mm-hide" aria-label="Minimise Mini Mohamed" onClick={() => putAway(true)}>
            <Close className="size-3" />
          </button>
          {/* Passing remarks: not announced, so they never talk over a screen reader. */}
          <p
            ref={say}
            className={`mm-say ${lang === "ar" ? arabic.className : ""}`}
            dir={lang === "ar" ? "rtl" : "ltr"}
            lang={lang}
            aria-hidden="true"
            data-on={line && !open ? "" : undefined}
          />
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
