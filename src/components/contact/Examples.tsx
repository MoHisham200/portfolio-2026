import { useId, useState, type KeyboardEvent } from "react";
import Img from "@/components/media/Img";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { getProject, showcase, platformLabel } from "@/lib/work";

type Example = {
  id: string;
  label: string;
  what: string;
  name: string;
  on: string;
  desktop: string;
  mobile: string;
  href: string;
};

function fromProject(id: string, label: string, what: string, slug: string): Example | null {
  const p = getProject(slug);
  if (!p) return null;
  return {
    id,
    label,
    what,
    name: p.name,
    on: platformLabel(p),
    desktop: p.thumbs.desktop,
    mobile: p.thumbs.mobile,
    href: `/work/${p.slug}`,
  };
}

const folio = showcase[0];

const examples = [
  fromProject("store", "Online store", "Catalogue, product pages and a checkout that works on a phone.", "mujaddid"),
  fromProject("landing", "Landing page", "One page with one job: here, helping a visitor find the right routine.", "elovyn"),
  fromProject("company", "Company site", "Services, trust and a way to get in touch, edited by the team itself.", "alansaf"),
  folio
    ? {
        id: "portfolio",
        label: "Portfolio",
        what: "A site of your own with your work and a link you can send.",
        name: folio.name,
        on: "Custom code",
        desktop: folio.thumbs.desktop,
        mobile: folio.thumbs.mobile,
        href: folio.url ?? "/",
      }
    : null,
].filter((x): x is Example => x !== null);

/**
 * What you might need, shown with something I already built of each kind: the
 * desktop and the phone view side by side, one line on what it includes, and a
 * link to the real project. Tabs, with arrow keys.
 */
export default function Examples() {
  const id = useId();
  const [active, setActive] = useState(0);
  const ex = examples[active];

  const onKey = (e: KeyboardEvent) => {
    const n = examples.length;
    const to =
      e.key === "ArrowRight" ? (active + 1) % n : e.key === "ArrowLeft" ? (active - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    setActive(to);
    document.getElementById(`${id}-tab-${to}`)?.focus();
  };

  return (
    <section aria-labelledby="examples-title" className="examples">
      <Container>
        <div className="examples__head">
          <h2 id="examples-title" className="text-4xl">
            What you might need
          </h2>
          <div role="tablist" aria-label="Kinds of project" className="examples__tabs" onKeyDown={onKey}>
            {examples.map((x, i) => (
              <button
                key={x.id}
                id={`${id}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={`${id}-panel`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className="examples__tab"
              >
                {x.label}
              </button>
            ))}
          </div>
        </div>

        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} className="examples__panel" key={ex.id}>
          <div className="examples__media" aria-hidden="true">
            <span className="examples__desk">
              <Img src={ex.desktop} alt="" fill sizes="(min-width: 1024px) 640px, 80vw" className="object-cover object-top" />
            </span>
            <span className="examples__phone">
              <Img src={ex.mobile} alt="" fill sizes="160px" className="object-cover object-top" />
            </span>
          </div>
          <div className="examples__text">
            <p className="examples__kind">{ex.label}</p>
            <p className="examples__what">{ex.what}</p>
            <p className="text-muted">
              Built for {ex.name}, on {ex.on}.
            </p>
            <Button href={ex.href} variant="ghost" arrow>
              See {ex.name}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
