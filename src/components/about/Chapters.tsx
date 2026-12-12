import { useEffect, useRef, useState, type ReactNode } from "react";
import Img from "@/components/media/Img";
import Container from "@/components/ui/Container";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import { getProject } from "@/lib/work";
import { totals } from "@/lib/stats";

/*
 * TODO(Mohamed): the chapters keep the story you confirmed. Still missing, a
 * sentence each: the year of your first store, what pulled you from freelancing
 * into agency work, one concrete problem you solved at On Air or Moharb.
 */

type Chapter = {
  id: string;
  label: string;
  when: string;
  title: string;
  body: ReactNode;
  visual: ReactNode;
};

const shot = (slug: string) => getProject(slug)?.thumbs.desktop ?? "";

/** Store screenshots fanned like prints on a desk. */
function Fan({ items }: { items: { slug: string; mark: BrandName }[] }) {
  return (
    <div className="chap-fan" aria-hidden="true">
      {items.map((it, i) => (
        <figure key={it.slug} className="chap-fan__card" data-i={i}>
          <Img src={shot(it.slug)} alt="" fill sizes="240px" className="object-cover object-top" />
          <span className="chap-fan__mark">
            <BrandIcon name={it.mark} className="size-4" />
          </span>
        </figure>
      ))}
    </div>
  );
}

/** A few lines of code, in the editor colours the rest of the site uses. */
function Code({ lines }: { lines: ReactNode[] }) {
  return (
    <pre className="chap-code" aria-hidden="true">
      {lines.map((l, i) => (
        <span key={i} className="chap-code__line">
          <span className="chap-code__n">{i + 1}</span>
          {l}
        </span>
      ))}
    </pre>
  );
}

const chapters: Chapter[] = [
  {
    id: "university",
    label: "Mansoura",
    when: "Class of 2025",
    title: "How I started",
    body: (
      <p>
        I studied Computers and Information at Mansoura University, and started building stores for clients
        while I was still there.
      </p>
    ),
    visual: (
      <Code
        lines={[
          <>
            <span className="tk-keyword">while</span> (studying) {"{"}
          </>,
          <>
            {"  "}
            <span className="tk-fn">build</span>(<span className="tk-string">&quot;a store&quot;</span>);
          </>,
          <>{"}"}</>,
        ]}
      />
    ),
  },
  {
    id: "freelance",
    label: "Freelance",
    when: "Before Sep 2024",
    title: "Stores with real orders",
    body: (
      <>
        <p>
          A shop with real orders shows you quickly what matters: the product page has to open, and paying has
          to be easy.
        </p>
        <p>
          So far that is {totals.sitesLabel} sites and stores. Each platform has its own limits, and knowing them
          early saves weeks.
        </p>
      </>
    ),
    visual: (
      <Fan
        items={[
          { slug: "mujaddid", mark: "salla" },
          { slug: "lamabed", mark: "zid" },
          { slug: "rainbowtoy-store", mark: "shopify" },
        ]}
      />
    ),
  },
  {
    id: "on-air",
    label: "On Air",
    when: "Sep 2024 to Jun 2025",
    title: "On Air Marketing Agency",
    body: <p>In September 2024 I joined On Air Marketing Agency as a WordPress developer, and stayed until June 2025.</p>,
    visual: <Fan items={[{ slug: "elovyn", mark: "wordpress" }]} />,
  },
  {
    id: "moharb",
    label: "Moharb",
    when: "Aug 2025 to now",
    title: "Moharb Marketing Agency",
    body: (
      <p>
        Since August 2025 I&apos;ve been at Moharb Marketing Agency as a WordPress developer, building sites for
        the agency&apos;s clients. The agency named me its Top Achiever.
      </p>
    ),
    visual: (
      <Fan
        items={[
          { slug: "alansaf", mark: "wordpress" },
          { slug: "smoucars", mark: "wordpress" },
        ]}
      />
    ),
  },
  {
    id: "vibe",
    label: "Vibe coding",
    when: "Now",
    title: "Building with AI",
    body: (
      <p>
        Now I also build with AI as a working partner. Claude Code takes an idea to a working site quickly; Git
        and a real review step keep it from turning into a mess.
      </p>
    ),
    visual: (
      <Code
        lines={[
          <>
            <span className="tk-comment">$</span> claude
          </>,
          <>
            <span className="tk-comment">&gt;</span> <span className="tk-string">plan the build, then write it</span>
          </>,
          <>
            <span className="tk-comment">$</span> git commit <span className="tk-keyword">-m</span>{" "}
            <span className="tk-string">&quot;feat: reviewed&quot;</span>
          </>,
        ]}
      />
    ),
  },
];

/**
 * The story as chapters. On wide screens the left column stays put and shows the
 * chapter you are reading, set big; it rolls to the next one as the text on the
 * right scrolls past. Each chapter carries a small picture of what it produced.
 * Phones: each chapter shows its own label. Reduced motion: the label swaps
 * without rolling.
 */
export default function Chapters() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const items = root.current?.querySelectorAll<HTMLElement>(".chap");
    if (!items?.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-seen", "");
          setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} id="story" aria-labelledby="story-title" className="chapters scroll-mt-24">
      <Container className="chapters__grid">
        <div className="chapters__rail">
          <div className="chapters__pin">
            <h2 id="story-title" className="chapters__title">
              Story
            </h2>
            <div className="chapters__now" aria-hidden="true">
              {chapters.map((c, i) => (
                <div
                  key={c.id}
                  className="chapters__label"
                  data-state={i === active ? "on" : i < active ? "past" : "next"}
                >
                  <span className="chapters__num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="chapters__name">{c.label}</span>
                  <span className="chapters__when">{c.when}</span>
                </div>
              ))}
            </div>
            <ol className="chapters__ticks" aria-hidden="true">
              {chapters.map((c, i) => (
                <li key={c.id} data-on={i <= active || undefined} />
              ))}
            </ol>
          </div>
        </div>

        <ol className="chapters__list">
          {chapters.map((c, i) => (
            <li key={c.id} className="chap" data-index={i} data-on={i === active || undefined}>
              <p className="chap__tag">
                <span>{String(i + 1).padStart(2, "0")}</span> {c.label}, {c.when}
              </p>
              <h3 className="chap__title">{c.title}</h3>
              <div className="chap__body">{c.body}</div>
              <div className="chap__visual">{c.visual}</div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
