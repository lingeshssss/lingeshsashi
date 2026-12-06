import type { StaticImageData } from "next/image";

// The photography collection. Everything on /photography is generated from
// the `photographs` array below: add, remove, reorder, or recategorize entries
// here and the gallery, category filters, and lightbox follow.
//
// To add a photograph:
//   1. Put the original file in `content/photography/` (JPEG or WebP; keep the
//      full-resolution export, since Next.js generates responsive sizes).
//   2. Import it at the top of this file:
//        import harbor from "@/content/photography/harbor.jpg";
//      A static import gives the gallery the image's real width and height,
//      so every frame keeps its original aspect ratio with no layout shift.
//   3. Add an entry to `photographs`. Only `id`, `image`, and `alt` are
//      required; every other field is optional and is shown only when set.
//
// Never fill in a title, location, date, or camera you don't know. Leave the
// field out instead.

export const photoCategories = [
  "Architecture",
  "Automotive",
  "Street",
  "Landscape",
  "Everyday observations",
] as const;

export type PhotoCategory = (typeof photoCategories)[number];

export type Photograph = {
  /** Stable, URL-safe identifier, e.g. "harbor-dusk". */
  id: string;
  /** Statically imported image file. */
  image: StaticImageData;
  /** Describes what is in the frame, for screen readers. */
  alt: string;
  title?: string;
  location?: string;
  /** Free text, e.g. "March 2026" or "2025". */
  date?: string;
  /** e.g. "Sony A7 IV · 35mm · f/2.8 · 1/250s". */
  camera?: string;
  category?: PhotoCategory;
  /** Featured frames span more of the grid. */
  featured?: boolean;
};

export const photographs: Photograph[] = [];

// Categories with at least one photograph, in the order of `photoCategories`.
export function usedCategories(list: Photograph[] = photographs) {
  return photoCategories.filter((category) =>
    list.some((photo) => photo.category === category),
  );
}

// Shapes for the temporary placeholder frames shown while `photographs` is
// empty. They demonstrate the rhythm of the grid; they are not photographs.
export const placeholderFrames = [
  { ratio: "3 / 2", featured: true },
  { ratio: "4 / 5", featured: false },
  { ratio: "1 / 1", featured: false },
  { ratio: "2 / 3", featured: false },
  { ratio: "16 / 9", featured: true },
  { ratio: "4 / 5", featured: false },
] as const;
