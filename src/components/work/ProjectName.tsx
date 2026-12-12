import { arabic } from "@/lib/arabic-font";

type Props = {
  name: string;
  nameAr?: string;
  className?: string;
  arClassName?: string;
  /** On a phone, put the two names on their own lines (tight columns). */
  stacked?: boolean;
};

/**
 * "طاب عودك / Tab Oudak": the brand's own Arabic name (Readex Pro, RTL, marked
 * as Arabic for screen readers) next to its English name.
 */
export default function ProjectName({ name, nameAr, className = "", arClassName = "", stacked = false }: Props) {
  if (!nameAr) return <span className={className}>{name}</span>;
  return (
    <span className={className}>
      <span lang="ar" dir="rtl" className={`${arabic.className} ${arClassName} ${stacked ? "max-md:block max-md:w-fit" : ""}`}>
        {nameAr}
      </span>
      <span aria-hidden="true" className={`mx-[0.35em] text-subtle ${stacked ? "max-md:hidden" : ""}`}>
        /
      </span>
      <span>{name}</span>
    </span>
  );
}
