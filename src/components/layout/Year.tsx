"use client";

import { useEffect, useState } from "react";

/** Current year, set on the client (no request-time data in the prerendered shell). */
export default function Year() {
  const [year, setYear] = useState(2026);
  useEffect(() => {
    const id = setTimeout(() => setYear(new Date().getFullYear()), 0);
    return () => clearTimeout(id);
  }, []);
  return <span suppressHydrationWarning>{year}</span>;
}
