import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { projects } from "@/lib/content";
import { Arrow, Connect, ProjectVisual, pad } from "@/components/ui";
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  return {
    title: p?.title ?? "Project not found",
    description: p?.summary,
    ...(process.env.SITE_URL
      ? { alternates: { canonical: `/projects/${slug}` } }
      : {}),
  };
}
export default async function Project({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  if (!p) notFound();
  const index = projects.indexOf(p);
  const number = pad(index + 1);
  const next = projects[(index + 1) % projects.length];
  const list = (items: string[]) => (
    <ol className="feature-list">
      {items.map((s, j) => (
        <li key={s}>
          <span>{pad(j + 1)}</span>
          {s}
        </li>
      ))}
    </ol>
  );
  const sections: [label: string, heading: string, body: React.ReactNode][] = [
    ["Purpose", "The problem", <p key="p">{p.problem}</p>],
    ["Implementation", "What I built", <p key="p">{p.built}</p>],
    ["Scope", "Key features", list(p.scope)],
    ["Method", "Technical approach", <p key="p">{p.approach}</p>],
  ];
  if (p.engineering)
    sections.push([
      "Engineering",
      "Engineering highlights",
      <div className="engineering" key="e">
        {p.engineering.map((item) => (
          <div key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
            {item.points && list(item.points)}
          </div>
        ))}
      </div>,
    ]);
  sections.push([
    "Evidence",
    "Outcomes & evidence",
    <>
      <p>{p.outcome}</p>
      {p.results && list(p.results)}
    </>,
  ]);
  return (
    <>
      <section className="page-intro detail-intro">
        <div className="page-intro-meta">
          <Link href="/projects" className="text-link back-link">
            <Arrow direction="left" /> All projects
          </Link>
          <span>
            <span className="page-index">No. {number}</span>
            {p.category}
          </span>
        </div>
        <h1>
          <span className="mask-line">
            <span>{p.title}</span>
          </span>
        </h1>
        <div className="intro-copy">
          <p className="intro-statement">{p.description}</p>
          <p>{p.summary}</p>
          {p.demo && (
            <div className="actions">
              <a
                className="button primary project-demo"
                href={p.demo}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit {p.title} <Arrow direction="out" />
              </a>
            </div>
          )}
        </div>
      </section>
      <figure className="project-figure" data-reveal="image">
        {p.screens ? (
          <ol className="project-screens">
            {p.screens.map((screen, i) => (
              <li key={screen.src}>
                <div className="project-visual has-screenshot">
                  <Image
                    src={screen.src}
                    alt={screen.alt}
                    width={1380}
                    height={1436}
                    sizes="(max-width: 1000px) 50vw, 25vw"
                    priority={i === 0}
                  />
                </div>
                <span className="label">
                  {String.fromCharCode(65 + i)} — {screen.label}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <ProjectVisual
            project={p}
            sizes="(max-width: 700px) 100vw, 1200px"
            priority
          />
        )}
        <figcaption>
          <span className="label">Fig. {number}</span>
          {p.caption ??
            (p.screenshot
              ? `${p.title} public screenshot.`
              : "Typographic plate. No public screenshot is available.")}
        </figcaption>
      </figure>
      <section className="section detail-body">
        <aside>
          <dl className="spec-table" data-reveal-stagger>
            <div>
              <dt>Identifier</dt>
              <dd>No. {number}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{p.role}</dd>
            </div>
            <div>
              <dt>Year</dt>
              <dd>{p.year}</dd>
            </div>
            <div>
              <dt>Technologies</dt>
              <dd>{p.technologies.join(", ")}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{p.label}</dd>
            </div>
            <div>
              <dt>Links</dt>
              <dd>
                {p.demo ? (
                  <a
                    className="text-link"
                    href={p.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {new URL(p.demo).hostname.replace(/^www\./, "")}
                    <Arrow direction="out" />
                  </a>
                ) : (
                  "No public link"
                )}
              </dd>
            </div>
          </dl>
          <span className="band" aria-hidden="true" />
        </aside>
        <div className="case-study">
          {sections.map(([label, heading, body], i) => (
            <section key={heading} data-reveal-stagger>
              <p className="section-marker">
                <span className="section-index">{pad(i + 1)}</span>
                <span>{label}</span>
              </p>
              <h2>{heading}</h2>
              {body}
            </section>
          ))}
          <p className="project-evidence">
            <span className="label">Source note</span>
            {p.note}
          </p>
        </div>
      </section>
      <nav className="next-project" aria-label="Next project">
        <Link href={`/projects/${next.slug}`}>
          <span className="label">
            Next — No. {pad(projects.indexOf(next) + 1)}
          </span>
          <span className="next-title">
            {next.title} <Arrow />
          </span>
        </Link>
      </nav>
      <Connect />
    </>
  );
}
