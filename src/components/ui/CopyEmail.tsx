"use client";

import type { ReactNode } from "react";
import { copyEmail } from "@/lib/toast";

export default function CopyEmail({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={copyEmail} data-cursor="copy" className={className}>
      {children}
    </button>
  );
}
