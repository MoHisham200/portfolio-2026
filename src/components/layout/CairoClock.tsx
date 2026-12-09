"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site";

const fmt = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: site.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());

/** Live local time in Cairo. Renders "--:--" on the server, fills in on mount (fixed width, no shift). */
export default function CairoClock({ className = "" }: { className?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(fmt());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 15_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  return (
    <time className={`font-mono tabular-nums ${className}`} suppressHydrationWarning>
      {time ?? "--:--"}
    </time>
  );
}
