import type { Metadata } from "next";
import { Connect, PageIntro, SectionHead, pad } from "@/components/ui";
import { experience } from "@/lib/content";
export const metadata: Metadata = {
  description:
    "An overview of Lingesh’s cybersecurity, client website, AI workshop, and leadership experience.",
  title: "Experience",
  ...(process.env.SITE_URL ? { alternates: { canonical: "/experience" } } : {}),
};
const groups = [
  ["work", "01", "Professional", "Professional work"],
  ["community", "02", "Volunteering", "Volunteering"],
  ["leadership", "03", "Leadership & activities", "Leadership & activities"],
] as const;
export default function Experience() {
  return (
    <>
      <PageIntro
        number="03"
        title="Learning by doing"
        label="Experience"
        statement="Across technology, entrepreneurship, and community."
      >
        <p>Experiences that shape how I approach the next challenge.</p>
      </PageIntro>
      {groups.map(([key, index, label, title]) => (
        <section
          key={key}
          className="section"
          aria-labelledby={`${key}-heading`}
        >
          <SectionHead index={index} label={label} id={`${key}-heading`}>
            {title}
          </SectionHead>
          <div className="timeline" data-reveal-stagger>
            {experience
              .filter((e) => e.section === key)
              .map((e) => (
                <article key={e.title}>
                  <span className="timeline-number">
                    {pad(experience.indexOf(e) + 1)}
                  </span>
                  <div className="timeline-head">
                    <h3>{e.title}</h3>
                    <p>{e.organization}</p>
                  </div>
                  <p className="timeline-body">{e.description}</p>
                  <dl className="timeline-meta">
                    <div>
                      <dt>Type</dt>
                      <dd>{e.type}</dd>
                    </div>
                    {e.dates && (
                      <div>
                        <dt>Dates</dt>
                        <dd className="experience-dates">{e.dates}</dd>
                      </div>
                    )}
                  </dl>
                </article>
              ))}
          </div>
        </section>
      ))}
      <Connect />
    </>
  );
}
