import type { Metadata } from "next";
import { Arrow, PageIntro, pad } from "@/components/ui";
import { profile } from "@/lib/content";
export const metadata: Metadata = {
  description:
    "Connect with Lingesh Sashi Kumar for internships, freelance websites, and collaboration.",
  title: "Contact",
  ...(process.env.SITE_URL ? { alternates: { canonical: "/contact" } } : {}),
};
const channels = [
  {
    label: "Say hello",
    title: "Email",
    detail: profile.email,
    href: `mailto:${profile.email}`,
    external: false,
  },
  {
    label: "Start a conversation",
    title: "LinkedIn",
    detail: "Lingesh Sashi Kumar",
    href: profile.linkedin,
    external: true,
  },
  {
    label: "Code & projects",
    title: "GitHub",
    detail: "@lingeshssss",
    href: profile.github,
    external: true,
  },
  {
    label: "Off the screen",
    title: "YouTube",
    detail: "@2fast-m3 · Cars & technology",
    href: profile.youtube,
    external: true,
  },
];
export default function Contact() {
  return (
    <>
      <PageIntro
        number="06"
        title="Let’s connect"
        label="Contact"
        statement="A good conversation can lead to something great."
      >
        <p>I’d love to hear what you’re working on.</p>
      </PageIntro>
      <section className="section contact-grid">
        <div className="contact-copy-block" data-reveal-stagger>
          <p className="section-marker">
            <span className="section-index">01</span>
            <span>Open to possibilities</span>
          </p>
          <h2>
            Have an idea? <span className="muted">Let’s explore it.</span>
          </h2>
          <p>
            I’m interested in software engineering internships, freelance
            website work, and thoughtful collaborations across AI, cloud, and
            cybersecurity.
          </p>
          <p>
            Send me an email to start a conversation, connect on LinkedIn, or
            explore my public work on GitHub.
          </p>
          <div className="actions">
            <a
              className="button primary"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              Connect on LinkedIn <Arrow direction="out" />
            </a>
          </div>
          <p className="contact-location">
            <span className="label">Location</span>
            Studying at Rutgers University–New Brunswick
          </p>
        </div>
        <ol className="contact-links" data-reveal-stagger>
          {channels.map((c, i) => (
            <li key={c.title}>
              <a
                href={c.href}
                {...(c.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                <span className="contact-number">{pad(i + 1)}</span>
                <span className="contact-main">
                  <span className="label">{c.label}</span>
                  <span className="contact-title">{c.title}</span>
                  <span className="contact-detail">{c.detail}</span>
                </span>
                <Arrow direction={c.external ? "out" : "right"} />
              </a>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
