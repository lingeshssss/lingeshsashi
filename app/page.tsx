import Link from "next/link";
import { Arrow, Connect, ProjectCard, SectionHead, pad } from "@/components/ui";
import { certifications, experience, profile, projects } from "@/lib/content";
export default function Home() {
  const work = experience.filter((e) => e.section === "work" && e.dates);
  const activeCredentials = certifications.filter(
    (c) => c.status === "Active",
  ).length;
  return (
    <>
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-meta" aria-hidden="true">
          <span>
            <span className="page-index">00</span>Index
          </span>
          <span>Portfolio</span>
          <span>Student &amp; Developer</span>
          <span>New Brunswick, NJ</span>
        </div>
        <h1 id="hero-heading" className="hero-name">
          <span className="mask-line">
            <span>Lingesh</span>
          </span>{" "}
          <span className="mask-line">
            <span>Sashi Kumar</span>
          </span>
        </h1>
        {/* A specification label: verified facts, set like a product label. */}
        <aside className="spec-label" aria-label="Profile summary">
          <div className="spec-label-head">
            <span>Profile</span>
            <span>Ref. LSK–001</span>
          </div>
          <p className="spec-label-title">
            Computer Science
            <br />+ Data Science
          </p>
          <p className="spec-label-sub">
            B.S. candidate, {profile.university}
          </p>
          <span className="band" aria-hidden="true" />
          <dl>
            <div>
              <dt>Expected</dt>
              <dd>{profile.graduation}</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>Software · AI · Cloud · Security</dd>
            </div>
            <div>
              <dt>Internships</dt>
              <dd>NJCCIC · Codestax</dd>
            </div>
            <div>
              <dt>Certified</dt>
              <dd>Microsoft · {activeCredentials} active</dd>
            </div>
          </dl>
        </aside>
        <div className="hero-body">
          <p className="hero-statement">
            Building useful software.{" "}
            <span className="muted">Exploring what’s next.</span>
          </p>
          <div className="hero-lede">
            <p className="hero-description">
              I’m a Computer Science and Data Science student at{" "}
              {profile.university}, interested in software engineering, AI,
              cloud computing, and cybersecurity. This portfolio is about the
              software I build and the interests that shape me.
            </p>
            <div className="actions">
              <Link href="/projects" className="text-link">
                View Projects <Arrow />
              </Link>
              <Link href="/resume" className="text-link">
                View Résumé <Arrow />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="work-heading">
        <SectionHead
          index="01"
          label="Selected work"
          id="work-heading"
          aside={
            <Link className="text-link" href="/projects">
              All projects <Arrow />
            </Link>
          }
        >
          Ideas with a purpose.
        </SectionHead>
        <div className="project-catalog" data-reveal-stagger>
          {projects.map((project, i) => (
            <ProjectCard key={project.slug} project={project} index={i} />
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="overview-heading">
        <SectionHead
          index="02"
          label="Experience & toolkit"
          id="overview-heading"
        >
          Curious by nature. <span className="muted">Hands-on by choice.</span>
        </SectionHead>
        <div className="overview-grid">
          <div>
            <h3 className="column-label">Experience</h3>
            <ol className="index-list" data-reveal-stagger>
              {work.map((e, i) => (
                <li key={e.organization}>
                  <span className="index-number">{pad(i + 1)}</span>
                  <span className="index-main">
                    <strong>{e.title}</strong>
                    <span>{e.organization}</span>
                  </span>
                  <span className="index-aside">{e.dates}</span>
                </li>
              ))}
            </ol>
            <Link href="/experience" className="text-link">
              Full experience <Arrow />
            </Link>
          </div>
          <div>
            <h3 className="column-label">Technical skills</h3>
            <dl className="skill-groups" data-reveal-stagger>
              {profile.skillGroups.map((group) => (
                <div key={group.title}>
                  <dt>{group.title}</dt>
                  <dd>{group.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="photo-heading">
        <SectionHead
          index="03"
          label="Photography"
          id="photo-heading"
          aside={
            <Link className="text-link" href="/photography">
              View the collection <Arrow />
            </Link>
          }
        >
          An observation <span className="muted">of the ordinary.</span>
        </SectionHead>
        <p className="section-lede" data-reveal>
          A personal collection of moments, perspectives, and details captured
          through my lens. An exploration of composition, atmosphere, and the
          beauty found in everyday environments.
        </p>
      </section>

      <Connect />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: profile.name,
            sameAs: [profile.github, profile.youtube, profile.linkedin],
            affiliation: {
              "@type": "CollegeOrUniversity",
              name: profile.university,
            },
          }),
        }}
      />
    </>
  );
}
