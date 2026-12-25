import type { Metadata } from "next";
import { Connect, PageIntro } from "@/components/ui";
import { ProjectCollection } from "@/components/project-collection";
export const metadata: Metadata = {
  description:
    "Explore Scarlet, InternMatch AI, CampusOS, and MarketPilot AI: projects spanning serverless web apps, internship matching, full-stack development, and AI-assisted market analysis.",
  title: "Projects",
  ...(process.env.SITE_URL ? { alternates: { canonical: "/projects" } } : {}),
};
export default function Projects() {
  return (
    <>
      <PageIntro
        number="02"
        title="Work & explorations"
        label="Projects"
        statement="Practical ideas, thoughtfully explored."
      >
        <p>
          A growing collection of things I’m thinking about and building. Each
          entry is documented like a specification: purpose, implementation,
          technologies, and what can be verified.
        </p>
      </PageIntro>
      <section className="section projects-section" aria-label="Project list">
        <ProjectCollection />
        <p className="editorial-note">
          Implementation details come from my résumé and project documentation.
          Each project page identifies its sources and the scope of its public
          preview.
        </p>
      </section>
      <Connect />
    </>
  );
}
