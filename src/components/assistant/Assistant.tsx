import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Close } from "@/components/icons/ui";
import { onPageReady } from "@/lib/page-events";
import { store } from "@/lib/storage";
import AssistantAvatar from "./AssistantAvatar";
import Wave from "./Wave";

const Panel = lazy(() => import("./AssistantPanel"));
const loadPanel = () => void import("./AssistantPanel");

const GREETED = "mh:assistant-greeted";
const PANEL_ID = "mini-mohamed";

/**
 * Mini Mohamed, docked bottom-left: a round glass bubble with the pixel avatar.
 * The first visit gets one short greeting beside it (on phones, a dot instead, so
 * nothing covers the page). On phones the closed bubble rests half behind the
 * left edge (styles/assistant.css), clear of the content. The chat panel's code loads on
 * the first hover, focus or tap, and stays mounted once opened so the
 * conversation survives closing it.
 */
export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [talking, setTalking] = useState(false);
  const [greeting, setGreeting] = useState<"none" | "text" | "dot">("none");
  const bubble = useRef<HTMLButtonElement>(null);

  // The greeting, once per visitor, a few seconds after the page is ready.
  useEffect(() => {
    if (store.get(GREETED)) return;
    let timer = 0;
    let hide = 0;
    const off = onPageReady(() => {
      timer = window.setTimeout(() => {
        store.set(GREETED, "1");
        const small = window.matchMedia("(max-width: 39.99rem)").matches;
        setGreeting(small ? "dot" : "text");
        if (!small) hide = window.setTimeout(() => setGreeting("none"), 9000);
      }, 2500);
    });
    return () => {
      off();
      window.clearTimeout(timer);
      window.clearTimeout(hide);
    };
  }, []);


  const show = useCallback(() => {
    setMounted(true);
    setOpen(true);
    setGreeting("none");
  }, []);

  const close = useCallback((refocus = true) => {
    setOpen(false);
    setTalking(false);
    if (refocus) bubble.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="mm" data-open={open ? "" : undefined}>
      {mounted && (
        <Suspense fallback={null}>
          <Panel id={PANEL_ID} open={open} onClose={close} onTalking={setTalking} talking={talking} />
        </Suspense>
      )}

      {greeting === "text" && !open && (
        <div className="mm-greet" role="status">
          <button type="button" className="mm-greet__text" onClick={show}>
            Hi, I&rsquo;m Mohamed&rsquo;s assistant. Need a hand?
          </button>
          <button type="button" className="mm-greet__close" aria-label="Dismiss" onClick={() => setGreeting("none")}>
            <Close className="size-3.5" />
          </button>
        </div>
      )}

      <button
        ref={bubble}
        type="button"
        className="mm-bubble"
        aria-label={open ? "Close Mohamed's assistant" : "Open Mohamed's assistant"}
        aria-expanded={open}
        aria-controls={mounted ? PANEL_ID : undefined}
        data-cursor="link"
        onPointerEnter={loadPanel}
        onFocus={loadPanel}
        onClick={() => (open ? close() : show())}
      >
        <span className="mm-bubble__face">
          <AssistantAvatar size={60} talking={talking} />
        </span>
        <Wave on={talking} className="mm-bubble__wave" />
        {greeting === "dot" && <span className="mm-bubble__dot" aria-hidden="true" />}
      </button>
    </div>
  );
}
