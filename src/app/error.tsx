import { useEffect } from "react";
import Button from "@/components/ui/Button";
import SystemPage from "@/components/system/SystemPage";

/** Rendered by the root ErrorBoundary (src/app/root.tsx) for anything but a 404. */
export default function ErrorPage({ error }: { error: unknown }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <SystemPage
      variant="error"
      title="Something broke on this page."
      lead="It is on my side, not yours. Try once more; if it keeps happening, the rest of the site still works."
      actions={
        <>
          <Button size="lg" onClick={() => window.location.reload()} arrow>
            Try again
          </Button>
          <Button href="/" variant="ghost" size="lg">
            Back home
          </Button>
        </>
      }
    />
  );
}
