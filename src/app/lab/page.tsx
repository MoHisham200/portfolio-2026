import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Lab from "@/components/lab/Lab";
import { toCard } from "@/lib/work-card";
import { featuredProjects } from "@/lib/work";
import dims from "../../../public/lab/photos.json";
import "./lab.css";

export const metadata: Metadata = {
  title: "Lab",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

/**
 * Dev-only picker for the redesign: cursor, page transition and photo treatment.
 * Not linked, not in the sitemap, and a 404 in production builds.
 * Delete this route, components/lab and public/lab once the picks are made.
 */
export default function LabPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Lab cards={featuredProjects.slice(0, 3).map(toCard)} dims={dims} />;
}
