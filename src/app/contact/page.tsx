import Intro from "@/components/contact/Intro";
import ProjectForm from "@/components/contact/ProjectForm";
import Faq from "@/components/contact/Faq";
import { pageMeta } from "@/lib/metadata";

export const meta = () =>
  pageMeta({
  title: "Contact",
  description:
    "Tell Mohamed Hisham about the store you want. WhatsApp, email, or a short project form. Replies within 24h.",
  path: "/contact",
});

/** A tool, not a landing page: reach, fill, check, send. */
export default function ContactPage() {
  return (
    <>
      <Intro />
      <ProjectForm />
      <Faq />
    </>
  );
}
