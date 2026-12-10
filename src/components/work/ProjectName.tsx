import { arabic } from "@/lib/arabic-font";

type Props = { name: string; nameAr?: string; className?: string; arClassName?: string };

/**
 * "طاب عودك · Tab Oudak": the brand's own Arabic name (Readex Pro, RTL, marked
 * as Arabic for screen readers) next to its English name.
 */
export default function ProjectName({ name, nameAr, className = "", arClassName = "" }: Props) {
  if (!nameAr) return <span className={className}>{name}</span>;
  return (
    <span className={className}>
      <span lang="ar" dir="rtl" className={`${arabic.className} ${arClassName}`}>
        {nameAr}
      </span>
      <span aria-hidden="true" className="mx-[0.35em] text-subtle">
        ·
      </span>
      <span>{name}</span>
    </span>
  );
}
