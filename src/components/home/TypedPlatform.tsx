"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { onPageReady } from "@/lib/page-events";

const WORDS = ["Salla", "Zid", "Shopify", "WordPress", "any stack"];
const LONGEST = "WordPress";

/**
 * The last word of the headline, typed by a small editor caret. It runs through
 * the platforms once and rests on "any stack". The box is sized by the longest
 * word, so nothing moves while it types. Reduced motion: the resting words.
 */
export default function TypedPlatform() {
  const text = useRef<HTMLSpanElement>(null);
  const caret = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = text.current;
    if (!el) return;
    const rest = WORDS[WORDS.length - 1];
    if (prefersReducedMotion()) {
      el.textContent = rest;
      return;
    }
    let timer = 0;
    let word = 0;
    let length = WORDS[0].length;
    let deleting = true;
    const step = () => {
      const current = WORDS[word];
      length += deleting ? -1 : 1;
      el.textContent = WORDS[word].slice(0, length);
      caret.current?.removeAttribute("data-rest");
      if (deleting && length === 0) {
        deleting = false;
        word += 1;
        timer = window.setTimeout(step, 220);
      } else if (!deleting && length === current.length) {
        caret.current?.setAttribute("data-rest", "");
        if (word === WORDS.length - 1) return;
        deleting = true;
        timer = window.setTimeout(step, 1300);
      } else timer = window.setTimeout(step, deleting ? 45 : 85);
    };
    const off = onPageReady(() => {
      timer = window.setTimeout(step, 1600);
    });
    return () => {
      off();
      clearTimeout(timer);
      el.textContent = WORDS[0];
    };
  }, []);

  return (
    <>
      <span className="sr-only">Salla, Zid, Shopify, WordPress or any stack.</span>
      <span aria-hidden="true" className="typed">
        <span className="typed__size">{LONGEST}</span>
        <span className="typed__live">
          <span ref={text}>{WORDS[0]}</span>
          <span ref={caret} data-rest="" className="typed__caret" />
        </span>
      </span>
    </>
  );
}
