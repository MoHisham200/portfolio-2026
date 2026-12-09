"use client";

import { useEffect } from "react";
import Button from "@/components/ui/Button";
import SystemPage from "@/components/system/SystemPage";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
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
          <Button size="lg" onClick={() => retry()} arrow>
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
