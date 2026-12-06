import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, Connect, PageIntro, SectionHead, pad } from "@/components/ui";
import { CarDrawing, CarGallery } from "@/components/car";
import {
  AlbumIndex,
  AlbumCovers,
  StepSequencer,
  Waveform,
} from "@/components/music";
import { biography, interests, music, profile } from "@/lib/content";
export const metadata: Metadata = {
  description:
    "Meet Lingesh Sashi Kumar, a Rutgers student interested in software, AI, cybersecurity, music production, cars, photography, and entrepreneurship.",
  title: "About",
  ...(process.env.SITE_URL ? { alternates: { canonical: "/about" } } : {}),
};
export default function About() {
  return (
    <>
      <PageIntro
        number="01"
        title="A little about me"
        label="About"
        statement="A student mindset. An engineer’s curiosity. An appetite for what comes next."
      />
      <section className="section story-grid" aria-labelledby="story-heading">
        <div className="nameplate" data-reveal>
          <p className="label">Specification</p>
          <dl>
            <div>
              <dt>Name</dt>
              <dd>{profile.name}</dd>
            </div>
            <div>
              <dt>Studying</dt>
              <dd>
                {profile.degree}, {profile.university}
              </dd>
            </div>
            <div>
              <dt>Expected</dt>
              <dd>{profile.graduation}</dd>
            </div>
            <div>
              <dt>Interests</dt>
              <dd>Software · AI · Cloud · Security</dd>
            </div>
          </dl>
          <span className="band" aria-hidden="true" />
        </div>
        <div className="prose" data-reveal-stagger>
          <p className="section-marker">
            <span className="section-index">01</span>
            <span>Biography</span>
          </p>
          <h2 id="story-heading">I like understanding how things work.</h2>
          {biography.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>
      <section
        className="section interests"
        aria-labelledby="interests-heading"
      >
        <SectionHead index="02" label="Interests" id="interests-heading">
          More than a browser tab.
        </SectionHead>
        <ol className="interest-index" data-reveal-stagger>
          {interests.map((interest, i) => (
            <li key={interest.id} id={`interest-${interest.id}`}>
              <span className="interest-number">{pad(i + 1)}</span>
              <h3>{interest.title}</h3>
              <div className="interest-body">
                <p className="interest-tagline">{interest.tagline}</p>
                <p>{interest.body}</p>
              </div>
              {interest.link ? (
                <Link className="text-link interest-link" href={interest.link.href}>
                  {interest.link.href.startsWith("#")
                    ? "See section"
                    : "View collection"}
                  <span className="sr-only">: {interest.link.label}</span>
                  <Arrow
                    direction={
                      interest.link.href.startsWith("#") ? "down" : "right"
                    }
                  />
                </Link>
              ) : (
                <span className="interest-link" aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>
      </section>
      <section
        className="section car-story"
        id="cars"
        aria-labelledby="car-heading"
      >
        <SectionHead index="03" label="Cars" id="car-heading">
          Engineering in motion.
        </SectionHead>
        <div className="car-story-grid">
          <figure className="car-figure">
            <CarDrawing model="m8" />
            <figcaption>
              Fig. 01 — BMW M8 Competition Gran Coupe, side-profile study.
            </figcaption>
          </figure>
          <div className="car-story-copy" data-reveal-stagger>
            <p className="car-favorite">
              <span className="label">Favorite car</span>
              <span>BMW M8 Competition Gran Coupe</span>
            </p>
            <p>
              Cars are one of my biggest interests. I founded and led an
              automotive engineering and design club, and I share the interest
              on my automotive YouTube channel.
            </p>
            <div className="actions">
              <a
                className="text-link"
                href={profile.youtube}
                target="_blank"
                rel="noopener noreferrer"
              >
                @2fast-m3 <Arrow direction="out" />
              </a>
            </div>
          </div>
        </div>
        <section className="garage" aria-labelledby="garage-heading">
          <header className="garage-head" data-reveal-stagger>
            <p className="section-marker">
              <span className="section-index">03.1</span>
              <span>The sketchbook</span>
            </p>
            <h3 id="garage-heading">Different shapes. Same obsession.</h3>
            <p className="garage-intro">
              From the unmistakable wing of a 911 GT3 RS to the long lines of an
              RS7, these are some of the cars that catch my eye.
            </p>
          </header>
          <CarGallery />
          <p className="garage-note">
            Original, simplified side-profile studies. Illustrations are
            interpretive, not manufacturer drawings or scale blueprints.
          </p>
        </section>
      </section>
      <section
        className="section music"
        id="music"
        aria-labelledby="music-heading"
      >
        <div className="music-heading" data-reveal>
          <p className="section-marker">
            <span className="section-index">04</span>
            <span>On repeat</span>
          </p>
          <h2 id="music-heading">
            A different kind <span className="muted">of rhythm.</span>
          </h2>
          <p>{music.intro}</p>
        </div>
        <div className="music-feature" data-reveal>
          <div className="music-artist">
            <p className="label">Favorite artist</p>
            <h3 className="artist-name">{music.favorite.artist}</h3>
            <Waveform />
            <p>{music.favorite.note}</p>
          </div>
          <AlbumIndex albums={music.favorite.albums} />
        </div>
        <p className="also-enjoy" data-reveal>
          <span className="label">Also in rotation</span>
          <span>
            I also enjoy{" "}
            {music.alsoEnjoy.map((name, i) => (
              <span key={name}>
                <strong>{name}</strong>
                {i < music.alsoEnjoy.length - 2
                  ? ", "
                  : i === music.alsoEnjoy.length - 2
                    ? ", and "
                    : "."}
              </span>
            ))}
          </span>
        </p>
        <div className="music-drake">
          <div className="music-artist" data-reveal>
            <p className="label">Favorite projects</p>
            <h3 className="artist-name">{music.drake.artist}</h3>
            <p>{music.drake.note}</p>
          </div>
          <AlbumCovers albums={music.drake.albums} />
        </div>
        <p className="artwork-credit">
          Album artwork © the respective artists and labels, shown to identify
          each release. For All the Dogs is pictured with its Scary Hours
          Edition cover.
        </p>
      </section>
      <section
        className="section production"
        aria-labelledby="production-heading"
      >
        <div data-reveal-stagger>
          <p className="section-marker">
            <span className="section-index">05</span>
            <span>Making beats</span>
          </p>
          <h2 id="production-heading">
            Same instinct, <span className="muted">different medium.</span>
          </h2>
          {music.production.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className="inspirations">
            <span className="label">Producers I learn from</span>
            <span>{music.production.inspirations.join(" · ")}</span>
          </p>
        </div>
        <div data-reveal>
          <StepSequencer />
        </div>
      </section>
      <Connect />
    </>
  );
}
