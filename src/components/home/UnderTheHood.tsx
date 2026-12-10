import Container from "@/components/ui/Container";
import { snippets } from "@/lib/snippets";
import Workbench from "./Workbench";

/** The programmer section: real code per platform beside what it renders. */
export default function UnderTheHood() {
  return (
    <section data-scene="field" data-pointer aria-labelledby="hood-title" className="py-(--section-y)">
      <Container>
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="hood-title" className="text-4xl">
            Under the hood
          </h2>
          <p className="max-w-[36ch] text-muted">Themes stop somewhere. This is the code I write past that point.</p>
        </div>
        <div className="mt-10 md:mt-14">
          <Workbench snippets={snippets} />
        </div>
      </Container>
    </section>
  );
}
