import type { ReactNode } from "react";
import Container from "@/components/ui/Container";
import Terminal from "./Terminal";

/** Shared layout for the 404 and error pages: statement on the left, a working terminal on the right. */
export default function SystemPage({
  title,
  lead,
  actions,
  variant,
}: {
  title: string;
  lead: string;
  actions: ReactNode;
  variant: "not-found" | "error";
}) {
  return (
    <section className="relative flex min-h-svh items-center pt-32 pb-(--section-y)">
      <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-6">
        <div className="flex flex-col gap-8 lg:col-span-6">
          <h1 className="max-w-[12ch] text-display">{title}</h1>
          <p className="max-w-[40ch] text-xl text-muted">{lead}</p>
          <div className="flex flex-wrap items-center gap-3">{actions}</div>
        </div>
        <div className="lg:col-span-6">
          <Terminal variant={variant} label={variant === "error" ? "Error terminal" : "Page not found terminal"} />
        </div>
      </Container>
    </section>
  );
}
