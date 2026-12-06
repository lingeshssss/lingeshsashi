"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  placeholderFrames,
  usedCategories,
  type Photograph,
} from "@/lib/photography";
import { Arrow, pad } from "@/components/ui";

// Column placements for the asymmetric grid (12 columns on wide screens).
// Featured frames alternate sides; supporting frames step across the grid so
// no two rows repeat the same composition. Portrait frames get narrower slots
// so a tall image never dominates the page. Order in the DOM never changes.
type Slot = readonly [start: number, span: number];
const slots: Record<
  "landscape" | "portrait",
  { featured: Slot[]; supporting: Slot[] }
> = {
  landscape: {
    featured: [
      [1, 8],
      [5, 8],
    ],
    supporting: [
      [1, 5],
      [7, 5],
      [3, 4],
      [8, 5],
      [1, 4],
      [6, 5],
    ],
  },
  portrait: {
    featured: [
      [1, 6],
      [7, 6],
    ],
    supporting: [
      [2, 4],
      [8, 4],
      [1, 4],
      [6, 4],
      [9, 4],
      [3, 4],
    ],
  },
};
type Placeable = { featured?: boolean; portrait: boolean };
function placements(items: Placeable[]) {
  const count = { landscape: { f: 0, s: 0 }, portrait: { f: 0, s: 0 } };
  return items.map((item) => {
    const shape = item.portrait ? "portrait" : "landscape";
    const set = slots[shape];
    const n = count[shape];
    const [start, span] = item.featured
      ? set.featured[n.f++ % set.featured.length]
      : set.supporting[n.s++ % set.supporting.length];
    return {
      "--start": start,
      "--span": span,
      "--tablet-span": item.featured ? (item.portrait ? 8 : 12) : 6,
    } as CSSProperties;
  });
}
const isPortrait = (photo: Photograph) =>
  photo.image.height > photo.image.width;
const sizes = ({ featured, portrait }: Placeable) => {
  const desktop = featured ? (portrait ? 48 : 66) : portrait ? 32 : 42;
  const tablet = featured ? (portrait ? 66 : 100) : 50;
  return `(max-width: 700px) 100vw, (max-width: 1000px) ${tablet}vw, ${desktop}vw`;
};

// Two frames can share a title (the same place by day and night), so the
// accessible name adds the time of day.
const label = (photo: Photograph) =>
  photo.title
    ? [photo.title, photo.time].filter(Boolean).join(", ")
    : photo.alt;

function Caption({ photo }: { photo: Photograph }) {
  const meta = [photo.location, photo.time, photo.date, photo.camera].filter(
    Boolean,
  );
  if (!photo.title && !meta.length && !photo.category) return null;
  return (
    <>
      {photo.title && <span className="photo-title">{photo.title}</span>}
      {meta.length > 0 && (
        <span className="photo-meta">{meta.join(" · ")}</span>
      )}
      {photo.category && (
        <span className="photo-category">{photo.category}</span>
      )}
    </>
  );
}

export function Gallery({ photographs }: { photographs: Photograph[] }) {
  const categories = usedCategories(photographs);
  const [filter, setFilter] = useState<string>("All");
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = photographs.filter(
    (photo) => filter === "All" || photo.category === filter,
  );
  const open = active !== null;
  const count = shown.length;
  function step(delta: number) {
    setActive((i) => (i === null ? i : (i + delta + count) % count));
  }
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (delta)
        setActive((i) => (i === null ? i : (i + delta + count) % count));
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, count]);

  if (!photographs.length) return <GalleryPlaceholder />;

  const current = active === null ? null : shown[active];
  const layout = placements(
    shown.map((photo) => ({
      featured: photo.featured,
      portrait: isPortrait(photo),
    })),
  );
  return (
    <>
      {categories.length > 0 && (
        <div className="filters" role="group" aria-label="Filter photographs">
          {["All", ...categories].map((label) => (
            <button
              key={label}
              aria-pressed={filter === label}
              onClick={() => setFilter(label)}
            >
              {label}{" "}
              <span>
                {pad(
                  photographs.filter(
                    (p) => label === "All" || p.category === label,
                  ).length,
                )}
              </span>
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "photograph" : "photographs"} shown
      </p>
      <ol className="gallery" key={filter}>
        {shown.map((photo, i) => (
          <li
            key={photo.id}
            className={photo.featured ? "is-featured" : undefined}
            style={layout[i]}
          >
            <figure data-reveal="image">
              <button
                type="button"
                className="gallery-open"
                onClick={() => setActive(i)}
                aria-label={`View full screen: ${label(photo)}`}
              >
                <Image
                  src={photo.image}
                  alt={photo.alt}
                  sizes={sizes({
                    featured: photo.featured,
                    portrait: isPortrait(photo),
                  })}
                  quality={90}
                  placeholder="blur"
                />
              </button>
              <figcaption>
                <span className="photo-number">{pad(i + 1)}</span>
                <Caption photo={photo} />
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photograph viewer"
        onClose={() => setActive(null)}
        onClick={(e) => {
          // A click on the backdrop (the dialog itself) closes the viewer.
          if (e.target === e.currentTarget) setActive(null);
        }}
      >
        {current && active !== null && (
          <div className="lightbox-inner">
            <div className="lightbox-bar">
              <span className="label">
                {pad(active + 1)} / {pad(shown.length)}
              </span>
              <button
                type="button"
                className="text-button"
                onClick={() => setActive(null)}
                autoFocus
              >
                Close <span aria-hidden="true">(Esc)</span>
              </button>
            </div>
            <figure className="lightbox-figure" key={current.id}>
              <Image
                src={current.image}
                alt={current.alt}
                sizes="100vw"
                quality={90}
                placeholder="blur"
                priority
              />
              <figcaption>
                <Caption photo={current} />
              </figcaption>
            </figure>
            {shown.length > 1 && (
              <div className="lightbox-nav">
                <button
                  type="button"
                  className="text-button"
                  onClick={() => step(-1)}
                >
                  <Arrow direction="left" /> Previous
                </button>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => step(1)}
                >
                  Next <Arrow />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}

// Shown while the collection is empty: empty frames in the gallery's own
// rhythm, clearly marked as placeholders.
function GalleryPlaceholder() {
  const layout = placements(
    placeholderFrames.map((f) => {
      const [w, h] = f.ratio.split("/").map(Number);
      return { featured: f.featured, portrait: h > w };
    }),
  );
  return (
    <>
      <p className="gallery-note">
        <span className="label">Status</span>
        The first photographs are being selected and will be published here. The
        frames below mark their places.
      </p>
      <ol className="gallery is-placeholder" aria-hidden="true">
        {placeholderFrames.map((frame, i) => (
          <li
            key={i}
            className={frame.featured ? "is-featured" : undefined}
            style={layout[i]}
          >
            <figure data-reveal="image">
              <div
                className="photo-placeholder"
                style={{ aspectRatio: frame.ratio }}
              >
                <span>Plate {pad(i + 1)}</span>
                <span>{frame.ratio.replace(/ /g, "")}</span>
              </div>
              <figcaption>
                <span className="photo-number">{pad(i + 1)}</span>
                <span className="photo-meta">Photograph forthcoming</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </>
  );
}
