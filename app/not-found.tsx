import Link from "next/link";
import { Arrow } from "@/components/ui";
export default function NotFound() {
  return (
    <section className="not-found">
      <p className="section-marker">
        <span className="section-index">404</span>
        <span>A small detour</span>
      </p>
      <h1>
        Off the map. <span className="muted">Back on track.</span>
      </h1>
      <p>This page doesn’t exist. Let’s get you somewhere useful.</p>
      <Link href="/" className="text-link">
        Back to home <Arrow />
      </Link>
    </section>
  );
}
