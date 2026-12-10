import type { Metadata } from "next";
import Button from "@/components/ui/Button";
import Magnetic from "@/components/ui/Magnetic";
import SystemPage from "@/components/system/SystemPage";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
  // Otherwise the root layout's canonical (the home page) is inherited.
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <SystemPage
      variant="not-found"
      title="This page does not exist."
      lead="The link may be old or mistyped. The terminal knows where everything is, or take the short way home."
      actions={
        <>
          <Magnetic>
            <Button href="/" size="lg" arrow>
              Back home
            </Button>
          </Magnetic>
          <Button href="/work" variant="ghost" size="lg">
            See the work
          </Button>
        </>
      }
    />
  );
}
