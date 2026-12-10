"use client";

import { useEffect, useState } from "react";
import { Check } from "@/components/icons/ui";
import { TOAST_EVENT } from "@/lib/toast";

export default function Toaster() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    let timer = 0;
    const show = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMessage(""), 2600);
    };
    window.addEventListener(TOAST_EVENT, show);
    return () => {
      window.removeEventListener(TOAST_EVENT, show);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-(--z-loader) flex justify-center px-4">
      <p className="toast" data-open={message ? "" : undefined}>
        {message && (
          <>
            <Check className="size-4 text-accent" />
            <span className="min-w-0 break-all">{message}</span>
          </>
        )}
      </p>
    </div>
  );
}
