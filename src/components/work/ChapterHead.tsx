import type { ReactNode } from "react";

type Props = { id: string; mark: ReactNode; title: string; children: ReactNode };

/** A Work chapter's head: the platform mark on its tile, the name, one line of what I do there. */
export default function ChapterHead({ id, mark, title, children }: Props) {
  return (
    <header className="work-chapter__head">
      <span aria-hidden="true" className="work-chapter__mark">
        {mark}
      </span>
      <h2 id={`${id}-title`} className="work-chapter__title">
        {title}
      </h2>
      <p className="work-chapter__intro">{children}</p>
    </header>
  );
}
