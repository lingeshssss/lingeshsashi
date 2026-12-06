import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";
import { Gallery } from "@/components/gallery";
import { photographs } from "@/lib/photography";
export const metadata: Metadata = {
  description:
    "Photography by Lingesh Sashi Kumar: moments, perspectives, and details from everyday environments.",
  title: "Photography",
  ...(process.env.SITE_URL
    ? { alternates: { canonical: "/photography" } }
    : {}),
};
export default function Photography() {
  return (
    <>
      <PageIntro
        number="04"
        title="Photography"
        statement="An observation of the ordinary."
      >
        <p>
          A personal collection of moments, perspectives, and details captured
          through my lens. An exploration of composition, atmosphere, and the
          beauty found in everyday environments.
        </p>
      </PageIntro>
      <section className="section photography" aria-label="Photographs">
        <Gallery photographs={photographs} />
      </section>
    </>
  );
}
