// Builds lib/previews.json: for each album on the About page, its Apple Music
// link and every track's official 30-second preview URL, from Apple's public
// iTunes Search API (no key or account needed). The audio itself is never
// downloaded or committed; the site streams it from Apple at play time.
//
//   npm run previews
//
// Re-run after adding an album to `music` in lib/content.ts. Each album is
// pinned to its Apple Music catalog id (the number at the end of its
// music.apple.com URL) so the right edition is always used.
import { writeFileSync } from "node:fs";

const albums = [
  ["WE DON’T TRUST YOU", 1737320962],
  ["MIXTAPE PLUTO", 1769285041],
  ["High Off Life", 1513388867],
  ["The WIZRD", 1449909236],
  ["DS2", 1017069216],
  ["Her Loss", 1653012564],
  ["ICEMAN", 6769649287],
  ["Views", 1440842556],
  ["Scorpion", 1406109769],
  // The site pictures the Scary Hours Edition, so quiz on its tracklist.
  ["For All the Dogs", 1716986138],
  ["Certified Lover Boy", 1584449196],
  ["Honestly, Nevermind", 1630221591],
  ["What a Time to Be Alive", 1440848548],
  ["Dark Lane Demo Tapes", 1511049637],
];

async function api(path) {
  const res = await fetch(`https://itunes.apple.com/${path}&country=us`);
  if (!res.ok) throw new Error(`${res.status} for ${path}`);
  return (await res.json()).results;
}

// Skits, interludes, intros, and remixes are not songs anyone could name
// from a clip (a remix would also duplicate its original as an answer).
const isSong = (name) => !/\b(skit|interlude|remix)\b|^intro$/i.test(name);
// Featured artists would give the answer away: "Where Ya At (feat. Drake)".
const clean = (name) =>
  name.replace(/\s*[([](feat|with)\.?\s[^)\]]*[)\]]/gi, "").trim();

const out = {};
for (const [title, id] of albums) {
  const [album, ...songs] = await api(`lookup?id=${id}&entity=song`);
  if (!album) throw new Error(`No Apple Music album ${id} for ${title}`);
  const tracks = songs
    .filter((t) => t.wrapperType === "track" && t.previewUrl)
    .filter((t) => isSong(t.trackName))
    .map((t) => ({ name: clean(t.trackName), preview: t.previewUrl }));
  if (tracks.length < 10)
    throw new Error(`${title}: only ${tracks.length} songs`);
  out[title] = {
    release: album.collectionName,
    url: album.collectionViewUrl.split("?")[0],
    tracks,
  };
  console.log(`${title} → ${album.collectionName}: ${tracks.length} songs`);
}
writeFileSync(
  new URL("../lib/previews.json", import.meta.url),
  JSON.stringify(out, null, 2) + "\n",
);
