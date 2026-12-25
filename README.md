# Lingesh Sashi Kumar — portfolio

A personal portfolio built with Next.js App Router, TypeScript, and Tailwind CSS. Seven main pages (including Photography), Scarlet, CampusOS, and MarketPilot AI detail pages, custom 404, generated social image, and light/dark themes. Portfolio content is statically rendered; there is no contact backend or database.

## Local development

Use Node.js 22 or 24 LTS and npm. The lockfile records the installed versions.

```sh
npm ci
npm run dev
```

For a production server:

```sh
npm run build
npm start
```

The server uses port 3000. `PORT` can override it. In a restricted cloud machine, use `npm ci --cache /tmp/portfolio-npm-cache` if the default npm cache is not writable. Use the existing checkout; a new worktree is unnecessary.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

Playwright checks desktop and mobile routes in both themes, WCAG A/AA automated accessibility, overflow, internal links, project filtering, keyboard navigation, theme persistence, print behavior, contact destinations, 404, and SEO endpoints. Tests start a production server automatically when one is not already running; build first. This cloud machine supplies Chromium at `/usr/bin/chromium`. Elsewhere install Chromium with `npx playwright install chromium`, locate its executable with `node -e "console.log(require('@playwright/test').chromium.executablePath())"`, and set `CHROMIUM_PATH` to that path when running tests. Automated accessibility checks complement human review.

## Design system

An editorial, clinical visual language inspired by product packaging and Swiss typography (a reference, not a reproduction: no third-party logos or trademarks). All tokens live at the top of `app/globals.css`:

- **Color**: `--bg` #F5F5F3, `--surface` #FFFFFF, `--text` #171717, `--line` #D4D4D4, `--accent` #A1A1A1 (silver; bands and non-text accents only). Secondary text `--text-2` is #696969 rather than #737373, because #737373 measures 4.36:1 on #F5F5F3, below WCAG AA for small text. A charcoal dark theme mirrors every token.
- **Type**: Inter Tight (Helvetica Neue as fallback). Hierarchy comes from weight, scale, and tracking; small uppercase labels carry section numbers and metadata.
- **Space and grid**: a 4px spacing scale and a 12-column grid inside a 1440px measure. Sharp corners, hairline dividers, and a silver "band" as the one recurring accent.
- **Components** (`components/ui.tsx`): `SectionHead`, `PageIntro`, `Label`, `ProjectCard` (catalog entry), `ProjectVisual` (screenshot or typographic plate), `Connect`, `Footer`. Navigation destinations are defined once in `lib/site.ts`.

Fonts are self-hosted in `public/fonts` (Inter Tight, Latin subset, variable weight, with its OFL license), so builds need no Google Fonts network access.

## Photography

`/photography` is generated from `lib/photography.ts`: eleven photographs, in display order, with alt text, title, location, time of day, category, capture date, and camera settings. Titles, locations, and times of day were supplied by the photographer (one frame is untitled); dates and camera settings were read from each original file's EXIF data. The committed originals (3024 × 4032, in `content/photography/`) have their EXIF/XMP metadata blocks removed losslessly (JPEG segments dropped without re-encoding; ICC colour profiles kept), and a test guards against metadata being committed again.

To add a photograph, strip its metadata, put it in `content/photography/`, import it in `lib/photography.ts`, and add an entry with `id`, `image`, and `alt`; `title`, `location`, `date`, `camera`, `category`, and `featured` are optional and render only when set. Static imports give real dimensions (no layout shift, original aspect ratios) and a blur placeholder; Next.js serves responsive AVIF/WebP sizes at quality 90 (`next.config.ts`), lazily loaded. The grid is orientation-aware: portrait frames take narrower slots than landscape ones. Category filters appear only for categories that contain photographs. The full-screen viewer is a native `<dialog>` (focus trap, Escape, focus return) with arrow-key navigation.

## Album quiz

An easter egg on About: every album cover (hover shows "Click") opens a ten-question "name the song" quiz for that album. Each round plays an 8-second slice of the song's official 30-second Apple Music preview and offers four titles from the same album; ten correct answers unlock a link to the owner's Spotify profile. The link is lightly obfuscated in `components/album-quiz.tsx`, which keeps it out of plain view but is not security.

No audio is committed or hosted here. `npm run previews` (`scripts/fetch-previews.mjs`) asks Apple's public iTunes Search API for each album's tracklist and writes the song names, preview URLs, and Apple Music album links to `lib/previews.json`; the browser streams the clips from Apple, credited as "Previews courtesy of Apple Music" with a link to the album. Albums are pinned by Apple Music catalog id (For All the Dogs uses the Scary Hours Edition, matching its cover). Skits, interludes, intros, and remixes are skipped, and featured-artist credits are removed from titles so they don't give answers away. To add an album, add it to `music` in `lib/content.ts`, add its catalog id to the script, and run `npm run previews`.

## Motion

Motion tokens live at the top of `app/globals.css` (200–480ms, one easing curve). Page titles rise from a mask on load; sections fade and lift 12px as they enter (`data-reveal`, `data-reveal-stagger`, handled by `components/motion.tsx`); images settle from a 2.5% scale; the line drawing traces itself in; links underline from left to right. There is deliberately no route crossfade: React's `<ViewTransition>` made the browser snapshot both full pages, stalling navigation for 80–100 ms (measured with 4× CPU throttling), so each page's own entrance motion carries the change. Hidden states apply only while the head script's `motion-ready` class is present, and keyboard focus reveals content immediately. Without JavaScript all content is visible and the mobile navigation is listed inline. Reduced-motion users get no animation or transitions.

## Content and evidence

Edit `lib/content.ts`. `missingContent` is a private editorial checklist (never rendered into public pages). `pendingProjectSources` retains supplied sources still needing review.

- The uploaded `Lingesh_Sashi_Kumar_Resume.docx` is the primary source for education, dated internships, technical skills, project implementation, and leadership details. Its phone number is excluded from all public pages and downloads. The original DOCX is not stored in this repository or served publicly.
- The exact degree is B.S. in Computer Science and Data Science (CS&DS), School of Arts and Sciences, expected May 2030. NJCCIC’s full organization name and the Cybersecurity Intern title and dates come from the résumé. Codestax and Prince Martial Arts roles are also included.
- The five unique Microsoft certifications, earned dates, and statuses come from the supplied credential screenshot. It shows four active certifications and an **expired** Azure Data Scientist Associate credential. This is a record supplied by the owner, not a live verification of current status; update it when credentials renew or expire. Exact exam codes are not treated as additional certifications. No exact expiry date is invented for the expired credential.
- Scarlet: every fact comes from the owner's project brief and was checked against the private `scarlet` repository's documentation (test counts, CPU measurements, and the first week of production results, December 12–18, 2026). Alert speed is stated only as "handed to Apple's push service within ~3 s of detecting an opening", a server-side measurement; arrival on the phone was not measured. No user counts or delivery rates beyond the recorded first week are claimed. The app is invite-only and the repository private, so the page has no link; four screenshots from the owner's account (cropped to the app, so its address isn't shown) live in `public/projects/scarlet/` and render through the optional `screens` field. Independent project, not affiliated with Rutgers; no Rutgers marks are used. Optional `engineering`, `results`, and `caption` fields on a project render as extra case-study sections.
- CampusOS: implementation, stack, and contributions now follow the résumé. The supplied public URL previously resolved to sign-in; its screenshot is `public/campusos-sign-in.webp`. Authenticated features and source code have not been independently tested.
- MarketPilot AI: the résumé describes a Python / Claude API market-analysis assistant, correcting the earlier marketing-app lead. Its résumé-backed case study is published, but the protected deployment URL is not exposed as a public demo. No investment returns or recommendation accuracy are claimed.
- Client website work and founder/robotics/karate context come from the original brief where not detailed in the résumé. Client names, examples, metrics, and unprovided dates remain withheld.
- About-page music, production, car, and entrepreneurship interests (`music` and `interests` in `lib/content.ts`) are the owner’s stated preferences. Album titles use official styling; credits and release years were checked against public discography records (collaborations: Future & Metro Boomin’s *WE DON’T TRUST YOU*, Drake & 21 Savage’s *Her Loss*, Drake & Future’s *What a Time to Be Alive*; *ICEMAN* is Drake’s solo album released May 15, 2026). Album cover art was supplied by the owner and lives in `public/albums/` (all resized to 720px JPEGs, served through `next/image`). It is shown only to identify each release, with a credit line on the page; the artwork belongs to the respective artists and labels. For All the Dogs uses its Scary Hours Edition cover, as supplied. Streaming links are intentionally omitted (audio appears only inside the album quiz, below), and the waveform and step-sequencer graphics are decorative. No listening data, released tracks, equipment, or industry affiliations are claimed.
- Email comes from the résumé. LinkedIn, GitHub, and YouTube identities come from the owner. The Microsoft credential profile path is visible in the supplied screenshot; individual credential verification URLs are still needed.

### Public résumé PDF

`public/lingesh-sashi-kumar-resume.pdf` is the owner’s uploaded PDF résumé (December 2026 version) with the phone number removed by true redaction (the text is deleted, not covered). The contact line is re-set in the same Times face and size as “email | lingeshsashi.com | LinkedIn | github.com/lingeshssss | New Brunswick, NJ”, with its links recreated. All other content is unchanged. The PDF lists certifications by earned date only; the HTML résumé page continues to show active/expired status.

To replace it with a newer résumé, redact the phone number before committing, or ask an assistant to do so. Confirm with `pdftotext` or a text search that no phone number remains.

Alternatively, `npm run resume:pdf` regenerates the file from the HTML résumé page instead, which overwrites the uploaded version. To use it, first build and start the updated site, then run in another terminal:

```sh
npm run resume:pdf
```

The export script reads the local `/resume` page with Chromium and its print stylesheet. It does not upload the source document or contact a third-party converter. An optional base URL argument supports another local port: `npm run resume:pdf -- http://127.0.0.1:3100`. Set `CHROMIUM_PATH` where needed, as for browser tests. Restart the production server after the first export so Next.js discovers the new public file. Review the generated PDF and rerun checks before committing it. Print controls are excluded from the PDF.

### Still needed

1. Source repositories, independently tested release status, challenges/lessons, and supported outcomes for projects; an accessible MarketPilot preview or screenshots.
2. Individual credential verification URLs and the Data Scientist credential’s exact expiry date, if desired. Maintain statuses as credentials change.
3. Calendar dates for client work, volunteer teaching, and leadership; client display permission and samples.
4. Optional portrait and the real portfolio domain for `SITE_URL`.
5. Optional delivery-service configuration only if a server-side contact form is requested.

## Contact

The contact page has a real `mailto:` link to the email in the résumé, alongside LinkedIn, GitHub, and YouTube links. No form is shipped without configured delivery; there is no simulated success state. A future form requires a server route, delivery provider credentials kept server-side, input validation, accessible feedback, distributed rate limiting, spam protection, and delivery success/failure integration tests before it is exposed. Provider credentials must never enter `NEXT_PUBLIC_*` variables or version control.

## Deployment

Deploy the repository to Vercel with the Next.js preset, or any Node hosting service supporting Next.js. Build command: `npm run build`. Start command for a Node server: `npm start`. Do not use `next export`: generated image routes use Next.js runtime support.

Copy `.env.example` to `.env.local` locally or configure the same variable in the host. `SITE_URL` must be the real absolute portfolio origin, using HTTPS for production. No secret is required for the current site. Do not use CampusOS's domain as the portfolio canonical. Rebuild after setting `SITE_URL` so canonical metadata, sitemap URLs, and social-image URLs use the correct domain. Without it, canonical URLs are omitted and the sitemap is empty; Next.js may warn about the social-image origin during local builds.

After deployment, smoke-test every route and verify the social image, sitemap, canonical tags, and external destinations from the deployed origin. Deployment and Git push were not performed as part of local implementation.
