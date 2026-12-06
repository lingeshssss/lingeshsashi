import Link from "next/link";
import Image from "next/image";
import { projects, profile } from "@/lib/content";
import { navLinks } from "@/lib/site";
type Project = (typeof projects)[number];

export function pad(n: number) {
  return String(n).padStart(2, "0");
}

// A thin arrow. `out` points up-right for links that leave the site.
export function Arrow({
  direction = "right",
}: {
  direction?: "right" | "out" | "down" | "left";
}) {
  const paths = {
    right: "M3 12h17M14 6l6 6-6 6",
    left: "M21 12H4M10 6l-6 6 6 6",
    down: "M12 3v17M6 14l6 6 6-6",
    out: "M6 18 18 6M8 6h10v10",
  };
  return (
    <svg
      className="arrow-icon"
      aria-hidden="true"
      focusable="false"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d={paths[direction]} />
    </svg>
  );
}

// Small uppercase technical label.
export function Label({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <p className={`label ${className}`}>{children}</p>;
}

// Numbered section header: "02 — SELECTED WORK" above the heading.
export function SectionHead({
  index,
  label,
  id,
  children,
  aside,
}: {
  index: string;
  label: string;
  id?: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <header className="section-head" data-reveal-stagger>
      <p className="section-marker">
        <span className="section-index">{index}</span>
        <span>{label}</span>
      </p>
      <h2 id={id}>{children}</h2>
      {aside && <div className="section-aside">{aside}</div>}
    </header>
  );
}

export function PageIntro({
  number,
  title,
  label,
  statement,
  children,
}: {
  number: string;
  title: string;
  label?: string;
  statement?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="page-intro">
      <div className="page-intro-meta">
        <span>
          <span className="page-index">{number}</span>
          {label ?? title}
        </span>
        <span aria-hidden="true">Lingesh Sashi Kumar</span>
      </div>
      <h1>
        <span className="mask-line">
          <span>{title}</span>
        </span>
      </h1>
      <div className="intro-copy">
        {statement && <p className="intro-statement">{statement}</p>}
        {children}
      </div>
    </section>
  );
}

// A project's visual: its public screenshot, or a typographic plate set like
// a product label when no public screenshot exists.
export function ProjectVisual({
  project = projects[0],
  sizes = "(max-width: 700px) 100vw, 50vw",
  decorative = false,
  priority = false,
}: {
  project?: Project;
  sizes?: string;
  decorative?: boolean;
  priority?: boolean;
}) {
  if (project.screenshot)
    return (
      <div className="project-visual has-screenshot">
        <Image
          src={project.screenshot}
          alt={decorative ? "" : (project.screenshotAlt ?? "")}
          width={1440}
          height={1000}
          sizes={sizes}
          priority={priority}
        />
      </div>
    );
  return (
    <div
      className="project-visual is-plate"
      {...(decorative
        ? { "aria-hidden": true }
        : {
            role: "img",
            "aria-label": `${project.title} typographic plate; no public screenshot is available`,
          })}
    >
      <span className="plate-top">
        <span>{project.category}</span>
        <span>{project.year}</span>
      </span>
      <span className="plate-title">{project.title}</span>
      <span className="plate-band" />
      <span className="plate-bottom">{project.technologies.join(" + ")}</span>
    </div>
  );
}

// A catalog entry: number, visual, and the project's documented facts.
export function ProjectCard({
  project = projects[0],
  index = 0,
  headingLevel = 3,
}: {
  project?: Project;
  index?: number;
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <Link href={"/projects/" + project.slug} className="project-card">
      <div className="project-card-head">
        <span className="project-number">No. {pad(index + 1)}</span>
        <span>{project.category}</span>
        <span>{project.year}</span>
      </div>
      <ProjectVisual
        project={project}
        decorative
        sizes="(max-width: 800px) 100vw, 45vw"
      />
      <div className="project-meta">
        <Heading className="project-title">{project.title}</Heading>
        <p className="project-description">{project.description}</p>
        <dl className="project-facts">
          <div>
            <dt>Technologies</dt>
            <dd>{project.technologies.join(", ")}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{project.label}</dd>
          </div>
        </dl>
        <span className="project-more">
          Documentation <Arrow />
        </span>
      </div>
    </Link>
  );
}

export function Connect() {
  return (
    <section className="connect" data-reveal-stagger>
      <p className="section-marker">
        <span className="section-index">→</span>
        <span>Correspondence</span>
      </p>
      <h2>
        Let’s build something <span className="muted">worth making.</span>
      </h2>
      <div className="actions">
        <Link className="button primary" href="/contact">
          Get in touch <Arrow />
        </Link>
        <a className="text-link" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
      </div>
    </section>
  );
}

export function Footer() {
  const elsewhere = [
    ["LinkedIn", profile.linkedin],
    ["GitHub", profile.github],
    ["YouTube", profile.youtube],
  ] as const;
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-id">
          <Link href="/" className="wordmark">
            Lingesh Sashi Kumar<span aria-hidden="true">.</span>
          </Link>
          <p>Curiosity. Craft. Forward motion.</p>
          <span className="band" aria-hidden="true" />
        </div>
        <nav aria-label="Footer">
          <p className="label">Index</p>
          <ul>
            {navLinks.map(([href, label]) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="label">Elsewhere</p>
          <ul>
            <li>
              <a href={`mailto:${profile.email}`}>Email</a>
            </li>
            {elsewhere.map(([label, href]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {label} <Arrow direction="out" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label">Colophon</p>
          <p>
            Set in Inter Tight. Built with Next.js and statically rendered.
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Lingesh Sashi Kumar</span>
        <span>
          Independent personal site. Not affiliated with any vehicle
          manufacturer.
        </span>
      </div>
    </footer>
  );
}
