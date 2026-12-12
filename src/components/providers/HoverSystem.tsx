import { useEffect } from "react";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY } from "@/lib/motion";

/*
 * The pointer half of the hover system (docs/DESIGN.md, "Hover"). One set of
 * delegated listeners for the whole site, so a component only has to carry an
 * attribute. The look lives in styles/hover.css, including the keyboard states.
 *
 *   [data-btn]       magnetic, and the fill wipe starts where the pointer entered
 *   [data-tilt]      tilt up to 4deg, specular and border light follow the pointer
 *   [data-scramble]  the label resolves out of code characters
 *
 * Mouse and trackpad only; nothing here runs on touch or under reduced motion.
 */

const MAX_TILT = 4;
const PULL = 0.18;
const MAX_PULL = 7;
const CHARS = "<>/{}[]=+*_;:#";
const SCRAMBLE_MS = 280;

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));
const running = new WeakSet<HTMLElement>();

/** Resolve a label out of code characters, once (a second call while running is ignored). */
export function scramble(el: HTMLElement) {
  const text = el.textContent ?? "";
  if (running.has(el) || !text.trim() || el.children.length) return;
  running.add(el);
  const width = el.getBoundingClientRect().width;
  Object.assign(el.style, { display: "inline-block", width: `${width}px`, whiteSpace: "nowrap" });
  el.setAttribute("aria-label", text);
  const node = el.firstChild as Text;
  const start = performance.now();
  const frame = (now: number) => {
    const done = Math.floor(((now - start) / SCRAMBLE_MS) * text.length);
    node.nodeValue = text
      .split("")
      .map((c, i) => (i < done || c === " " ? c : CHARS[Math.floor(Math.random() * CHARS.length)]))
      .join("");
    if (done < text.length) requestAnimationFrame(frame);
    else {
      node.nodeValue = text;
      el.removeAttribute("aria-label");
      Object.assign(el.style, { display: "", width: "", whiteSpace: "" });
      running.delete(el);
    }
  };
  requestAnimationFrame(frame);
}

export default function HoverSystem() {
  useEffect(() => {
    const fine = window.matchMedia(FINE_POINTER_QUERY);
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    let button: HTMLElement | null = null;
    let card: HTMLElement | null = null;

    const local = (el: HTMLElement, e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      return r;
    };
    const releaseButton = () => {
      button?.style.removeProperty("translate");
      button = null;
    };
    const releaseCard = () => {
      card?.style.removeProperty("--rx");
      card?.style.removeProperty("--ry");
      card = null;
    };

    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fine.matches) return;
      const target = e.target as Element;
      const btn = target.closest<HTMLElement>("[data-btn]");
      if (btn && !btn.contains(e.relatedTarget as Node | null)) local(btn, e);
      if (reduced.matches) return;
      const host = target.closest("a, button");
      if (host && !host.contains(e.relatedTarget as Node | null)) {
        const label = host.matches("[data-scramble]") ? host : host.querySelector("[data-scramble]");
        if (label) scramble(label as HTMLElement);
      }
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fine.matches) return;
      const target = e.target as Element;

      const btn = target.closest<HTMLElement>("[data-btn]");
      if (btn !== button) releaseButton();
      if (btn && !reduced.matches) {
        button = btn;
        const r = btn.getBoundingClientRect();
        const x = clamp((e.clientX - (r.left + r.width / 2)) * PULL, MAX_PULL);
        const y = clamp((e.clientY - (r.top + r.height / 2)) * PULL, MAX_PULL);
        btn.style.setProperty("translate", `${x.toFixed(1)}px ${y.toFixed(1)}px`);
      }

      const tilt = target.closest<HTMLElement>("[data-tilt]");
      if (tilt !== card) releaseCard();
      if (tilt) {
        card = tilt;
        const r = local(tilt, e);
        if (!reduced.matches) {
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          // Wide cards tilt less: the same angle moves their edges much further.
          const k = Math.min(1, 520 / r.width);
          tilt.style.setProperty("--rx", `${(-y * 2 * MAX_TILT * k).toFixed(2)}deg`);
          tilt.style.setProperty("--ry", `${(x * 2 * MAX_TILT * k).toFixed(2)}deg`);
        }
      }
    };

    const leave = () => {
      releaseButton();
      releaseCard();
    };
    const focus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (reduced.matches || !target.matches(":focus-visible")) return;
      const label = target.matches("[data-scramble]") ? target : target.querySelector<HTMLElement>("[data-scramble]");
      if (label) scramble(label);
    };

    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("focusin", focus);
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("focusin", focus);
    };
  }, []);

  return null;
}
