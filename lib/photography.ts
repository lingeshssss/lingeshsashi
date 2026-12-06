import type { StaticImageData } from "next/image";
import skylineGoldenHour from "@/content/photography/skyline-golden-hour.jpg";
import ribbedAtrium from "@/content/photography/ribbed-atrium.jpg";
import carvedColonnade from "@/content/photography/carved-colonnade.jpg";
import steepleSunset from "@/content/photography/steeple-sunset.jpg";
import redLightWall from "@/content/photography/red-light-wall.jpg";
import streetFromAbove from "@/content/photography/street-from-above.jpg";
import eveningAvenue from "@/content/photography/evening-avenue.jpg";
import skylineAtNight from "@/content/photography/skyline-at-night.jpg";
import lampAndMoon from "@/content/photography/lamp-and-moon.jpg";
import wingOverCity from "@/content/photography/wing-over-city.jpg";
import bedsideStillLife from "@/content/photography/bedside-still-life.jpg";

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
// Never fill in a title, location, time, date, or camera you don't know. Leave the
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
  /** Time of day the frame was taken. */
  time?: "Day" | "Night";
  /** Free text, e.g. "March 2026" or "2025". */
  date?: string;
  /** e.g. "Sony A7 IV · 35mm · f/2.8 · 1/250s". */
  camera?: string;
  category?: PhotoCategory;
  /** Featured frames span more of the grid. */
  featured?: boolean;
};

// Dates and camera settings come from each original file's EXIF data. The
// committed files have their EXIF/XMP metadata stripped (pixels untouched).
// Titles, locations, and times of day were supplied by the photographer;
// fields left out are unknown.
export const photographs: Photograph[] = [
  {
    id: "skyline-golden-hour",
    image: skylineGoldenHour,
    alt: "A city skyline across choppy water at golden hour, the tallest tower catching warm light under streaked clouds, with a waterfront pier at left",
    title: "1 Exchange Place",
    time: "Day",
    date: "July 2026",
    camera: "iPhone 13 · f/1.6 · 1/120s · ISO 50",
    category: "Landscape",
    featured: true,
  },
  {
    id: "ribbed-atrium",
    image: ribbedAtrium,
    alt: "Looking up into a vast white hall of repeating diagonal ribs that converge on a narrow skylight, with small figures on a staircase far below",
    title: "WTC",
    time: "Night",
    date: "July 2022",
    camera: "Pixel 3 · f/1.8 · 1/120s · ISO 436",
    category: "Architecture",
  },
  {
    id: "carved-colonnade",
    image: carvedColonnade,
    alt: "An ornately carved stone colonnade beside a paved walkway, with pale green hydrangeas in the foreground under an overcast sky",
    title: "BAPS",
    location: "Robbinsville",
    time: "Day",
    date: "August 2026",
    camera: "iPhone 13 · f/1.6 · 1/800s · ISO 50",
    category: "Architecture",
  },
  {
    id: "steeple-sunset",
    image: steepleSunset,
    alt: "Sunset over low rooftops, a white church steeple silhouetted against an orange horizon as the sun touches the treeline",
    title: "College Avenue",
    location: "New Brunswick",
    time: "Night",
    date: "November 2026",
    camera: "iPhone 13 · f/1.6 · 1/1150s · ISO 50",
    category: "Landscape",
    featured: true,
  },
  {
    id: "red-light-wall",
    image: redLightWall,
    alt: "A dark paneled interior wall with recessed red-lit slots, white cylindrical pendant lights hanging in front of it",
    title: "Richard Weeks Hall of Engineering",
    time: "Night",
    date: "October 2026",
    camera: "iPhone 13 · f/1.6 · 1/60s · ISO 125",
    category: "Architecture",
  },
  {
    id: "street-from-above",
    image: streetFromAbove,
    alt: "A high view down a city street between a brick building and a tall apartment tower, under heavy grey clouds",
    title: "Downtown New Brunswick",
    time: "Day",
    date: "November 2026",
    camera: "iPhone 13 · f/1.6 · 1/120s · ISO 80",
    category: "Street",
  },
  {
    id: "evening-avenue",
    image: eveningAvenue,
    alt: "Dusk over a town from a high window, a traffic-filled avenue glowing with headlights beneath dramatic orange and blue clouds",
    date: "October 2026",
    camera: "iPhone 13 · f/1.6 · 1/60s · ISO 320",
    category: "Street",
  },
  {
    id: "skyline-at-night",
    image: skylineAtNight,
    alt: "A city skyline at night across dark water, lit windows reflected in the river beneath a black sky",
    title: "1 Exchange Place",
    time: "Night",
    date: "July 2026",
    camera: "iPhone 13 · f/1.6 · 1/30s · ISO 640",
    category: "Landscape",
    featured: true,
  },
  {
    id: "lamp-and-moon",
    image: lampAndMoon,
    alt: "A single street lamp flaring over a path and lawn at night, trees lit warm below a dark sky with a crescent moon",
    title: "Allen Hall",
    location: "New Brunswick",
    date: "October 2026",
    camera: "iPhone 13 · f/1.6 · 1/30s · ISO 1000",
    category: "Landscape",
  },
  {
    id: "wing-over-city",
    image: wingOverCity,
    alt: "An airplane wing over a sprawling city and rail yards, the sky scattered with pink-lit clouds",
    title: "Monterrey",
    location: "Mexico",
    time: "Day",
    date: "July 2024",
    camera: "iPhone SE (3rd gen) · f/1.8 · 1/120s · ISO 32",
    category: "Everyday observations",
  },
  {
    id: "bedside-still-life",
    image: bedsideStillLife,
    alt: "A closed black laptop, dark sunglasses, and a white earbuds case resting on rumpled cream bedsheets in low light",
    title: "Essentials",
    location: "New Brunswick",
    time: "Night",
    date: "October 2026",
    camera: "iPhone 13 · f/1.6 · 1/40s · ISO 500",
    category: "Everyday observations",
  },
];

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
