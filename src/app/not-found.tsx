import Button from "@/components/ui/Button";
import SystemPage from "@/components/system/SystemPage";
import { pageMeta } from "@/lib/metadata";

/** No canonical, not indexed. Prerendered at /404 and copied to /404.html. */
export const meta = () => pageMeta({ title: "Page not found", noindex: true });

export default function NotFound() {
  return (
    <SystemPage
      variant="not-found"
      title="This page does not exist."
      lead="The link may be old or mistyped. The terminal knows where everything is, or take the short way home."
      actions={
        <>
          <Button href="/" size="lg" arrow>
            Back home
          </Button>
          <Button href="/work" variant="ghost" size="lg">
            See the work
          </Button>
        </>
      }
    />
  );
}
