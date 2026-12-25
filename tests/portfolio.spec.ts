import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readdirSync, readFileSync } from "node:fs";
const routes = [
  "/",
  "/about",
  "/projects",
  "/projects/scarlet",
  "/projects/campus-os",
  "/projects/internmatch-ai",
  "/projects/marketpilot-ai",
  "/experience",
  "/photography",
  "/resume",
  "/contact",
];
for (const theme of ["light", "dark"] as const) {
  test(`${theme}: routes, accessibility, layout, internal links`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    const destinations = new Set<string>();
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const scan = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(
        scan.violations,
        `${route}: ${JSON.stringify(scan.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
      ).toEqual([]);
      for (const href of await page
        .locator("a")
        .evaluateAll((links) =>
          links.map((a) => a.getAttribute("href") || ""),
        )) {
        expect(href).not.toBe("");
        expect(href).not.toBe("#");
        if (href.startsWith("/")) destinations.add(href);
      }
    }
    for (const href of destinations)
      expect((await page.request.get(href)).status(), href).toBe(200);
  });
}
test("theme choice persists through navigation and reload", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/about");
  await expect(
    page.getByRole("button", { name: "Switch to light theme" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
test("keyboard skip link and responsive navigation", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("main");
  if (testInfo.project.name === "mobile") {
    // Closed menu links stay out of the focus order and accessibility tree.
    await expect(page.locator("#main-nav a").first()).toBeHidden();
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await expect(
      page.getByRole("navigation", { name: "Main navigation" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Menu", exact: true }),
    ).toBeFocused();
    await page.getByRole("button", { name: "Menu", exact: true }).click();
  }
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Projects", exact: true })
    .click();
  await expect(page).toHaveURL("/projects");
  if (testInfo.project.name === "mobile")
    await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(
    page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Projects", exact: true }),
  ).toHaveAttribute("aria-current", "page");
});
test("project filtering, contact, print and 404", async ({ page }) => {
  await page.goto("/projects");
  await page.getByRole("button", { name: "Web applications" }).click();
  await expect(
    page.getByRole("button", { name: "Web applications" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".project-card")).toHaveCount(2);
  await page.locator(".project-card", { hasText: "CampusOS" }).click();
  await expect(page).toHaveURL("/projects/campus-os");
  await expect(
    page.getByRole("link", { name: "Visit CampusOS" }),
  ).toHaveAttribute("href", "https://www.campusos.dev");
  await page.goto("/contact");
  await expect(
    page.getByRole("link", { name: "Connect on LinkedIn" }),
  ).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/lingesh-sashi-kumar-b62770265/",
  );
  await expect(page.locator("form")).toHaveCount(0);
  await page.goto("/resume");
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.printed = "true";
    };
  });
  await page.getByRole("button", { name: "Print this page" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-printed", "true");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator(".resume-sheet")).toBeVisible();
  await expect(page.locator(".resume-actions")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  const response = await page.goto("/missing-page");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL("/");
});
test("social image and SEO endpoints", async ({ request }) => {
  expect(
    (await request.get("/opengraph-image")).headers()["content-type"],
  ).toContain("image/png");
  expect((await request.get("/robots.txt")).status()).toBe(200);
  expect((await request.get("/sitemap.xml")).status()).toBe(200);
});

test("narrow phone and tablet layouts remain within viewport", async ({
  page,
}) => {
  for (const width of [320, 768]) {
    await page.setViewportSize({ width, height: 1024 });
    for (const route of routes) {
      await page.goto(route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route} at ${width}px`,
      ).toBe(true);
    }
  }
});

test("résumé facts, credential status, PDF download, and project evidence", async ({
  page,
  request,
}) => {
  await page.goto("/resume");
  await expect(
    page.getByText(
      "School of Arts and Sciences · B.S. in Computer Science and Data Science (CS&DS)",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Cybersecurity Intern", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Jun 2025 – Aug 2025", { exact: false }),
  ).toBeVisible();
  await expect(page.locator(".credential")).toHaveCount(5);
  await expect(page.locator(".credential-status.active")).toHaveCount(4);
  const expired = page
    .locator(".credential")
    .filter({ hasText: "Azure Data Scientist Associate" });
  await expect(expired.getByText("Expired", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Download Résumé" }),
  ).toHaveAttribute("download", "");
  const pdf = await request.get("/lingesh-sashi-kumar-resume.pdf");
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await page.goto("/projects");
  await expect(page.locator(".project-card")).toHaveCount(4);
  await page.getByRole("button", { name: "AI applications" }).click();
  await expect(page.locator(".project-card")).toHaveCount(2);
  await page.locator(".project-card", { hasText: "MarketPilot" }).click();
  await expect(page).toHaveURL("/projects/marketpilot-ai");
  await expect(
    page.getByRole("heading", { name: "Key features" }),
  ).toBeVisible();
  await expect(page.locator("main")).toContainText("Claude API");
  await expect(page.locator("main")).not.toContainText("marketing");
  await expect(
    page.getByRole("link", { name: /Visit MarketPilot/ }),
  ).toHaveCount(0);
  await page.goto("/contact");
  await expect(page.getByRole("link", { name: /Say hello/i })).toHaveAttribute(
    "href",
    "mailto:lingeshsashi@gmail.com",
  );
});

test("About page music, production, and interests content", async ({
  page,
}) => {
  await page.goto("/about");
  await expect(
    page.getByRole("heading", { name: "A little about me" }),
  ).toBeVisible();
  await expect(page.locator(".prose")).toContainText(
    "B.S. in Computer Science and Data Science (CS&DS)",
  );
  const future = page.locator(".music-feature");
  await expect(
    future.getByRole("heading", { name: "Future", exact: true }),
  ).toBeVisible();
  await expect(future.locator(".album-index li")).toHaveCount(5);
  await expect(
    future.locator("li").filter({ hasText: "WE DON’T TRUST YOU" }),
  ).toContainText("Future & Metro Boomin");
  for (const title of ["MIXTAPE PLUTO", "High Off Life", "The WIZRD", "DS2"])
    await expect(future.getByText(title, { exact: true })).toBeVisible();
  const drake = page.locator(".music-drake");
  await expect(
    drake.getByRole("heading", { name: "Drake", exact: true }),
  ).toBeVisible();
  await expect(drake.locator(".album-covers li")).toHaveCount(9);
  await expect(
    drake.locator("li").filter({ hasText: "Her Loss" }),
  ).toContainText("Drake & 21 Savage");
  for (const title of [
    "ICEMAN",
    "Views",
    "Scorpion",
    "For All the Dogs",
    "Certified Lover Boy",
    "Honestly, Nevermind",
    "What a Time to Be Alive",
    "Dark Lane Demo Tapes",
  ])
    await expect(drake.locator("cite").filter({ hasText: title })).toHaveCount(
      1,
    );
  await expect(drake).toContainText("(CLB)");
  await expect(
    drake.locator("li").filter({ hasText: "What a Time to Be Alive" }),
  ).toContainText("Drake & Future · 2015");
  await expect(page.locator(".also-enjoy")).toContainText(
    "I also enjoy NAV, Metro Boomin, and Drake.",
  );
  const production = page.locator(".production");
  await expect(production).toContainText("music production");
  await expect(production).toContainText("Southside");
  await expect(production).toContainText("ATL Jacob");
  await expect(production.locator("figcaption")).toContainText(
    "does not play audio",
  );
  await expect(
    page.getByRole("heading", { name: "Engineering in motion." }),
  ).toBeVisible();
  // Interests are an editorial index; photography links to its own page.
  const index = page.locator(".interest-index > li");
  await expect(index).toHaveCount(5);
  await expect(
    page.getByRole("heading", { name: "Entrepreneurship", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".interest-index")).toContainText(
    "Ideas into action.",
  );
  const photography = index.filter({ hasText: "Photography" });
  await expect(photography).toContainText(
    "Exploring the relationship between light, composition, perspective, and storytelling.",
  );
  await photography.getByRole("link").click();
  await expect(page).toHaveURL("/photography");
  await page.goto("/about");
  await expect(page.getByRole("link", { name: "@2fast-m3" })).toHaveAttribute(
    "href",
    "https://www.youtube.com/@2fast-m3",
  );
  // Cover art: every album has a loaded image with alt text; no players
  // until a quiz is opened.
  await expect(
    page.locator(".music, .production").locator("audio, video, iframe"),
  ).toHaveCount(0);
  const covers = page.locator(".music img");
  await expect(covers).toHaveCount(14);
  await page.locator(".artwork-credit").scrollIntoViewIfNeeded();
  for (const img of await covers.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveAttribute("alt", /cover/);
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  }
  await expect(page.locator(".artwork-credit")).toContainText(
    "respective artists and labels",
  );
  // The only controls are the quiz triggers behind each cover; no links.
  await expect(
    page.locator(".music, .production").locator("button"),
  ).toHaveCount(14);
  await expect(page.locator(".music, .production").locator("a")).toHaveCount(0);
  await expect(page.locator(".waveform")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  expect(await page.locator("main").innerText()).not.toMatch(
    /\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/,
  );
});

const revealTargets = "[data-reveal], [data-reveal-stagger] > *";
async function hiddenRevealCount(page: import("@playwright/test").Page) {
  return page.locator(revealTargets).evaluateAll(
    (els) =>
      els.filter((el) => {
        const style = getComputedStyle(el);
        return style.opacity !== "1" || style.transform !== "none";
      }).length,
  );
}

test("reduced motion shows all content immediately without animation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/", "/about", "/experience", "/contact"]) {
    await page.goto(route);
    expect(await page.locator(revealTargets).count()).toBeGreaterThan(0);
    // Nothing scrolled, yet every below-the-fold reveal target is shown.
    expect(await hiddenRevealCount(page), route).toBe(0);
    expect(
      await page
        .locator("h1")
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("none");
  }
  expect(
    await page
      .locator(".button.primary")
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration),
  ).toMatch(/^0s/);
});

test("scroll reveals show content on scroll and on keyboard focus", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/about");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  const connect = page.locator(".connect");
  await expect(connect).not.toHaveAttribute("data-revealed");
  // Tabbing to a link inside an unrevealed section must make it visible.
  await page
    .locator(".connect .button")
    .evaluate((el: HTMLElement) => el.focus({ preventScroll: true }));
  await expect(connect).not.toHaveAttribute("data-revealed");
  // The band's children are staggered; focus-within must reveal them.
  await expect(connect.locator(".actions")).toHaveCSS("opacity", "1");
  const covers = page.locator(".album-covers");
  await covers.scrollIntoViewIfNeeded();
  await expect(covers).toHaveAttribute("data-revealed", "");
  await expect(covers.locator("li").last()).toHaveCSS("opacity", "1");
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
    await page.waitForTimeout(50);
  }
  await expect(
    page.locator(
      "[data-reveal]:not([data-revealed]), [data-reveal-stagger]:not([data-revealed])",
    ),
  ).toHaveCount(0);
  await expect.poll(() => hiddenRevealCount(page)).toBe(0);
  await page.evaluate(() => {
    document
      .querySelectorAll("[data-revealed]")
      .forEach((el) => el.removeAttribute("data-revealed"));
  });
  await page.emulateMedia({ media: "print" });
  expect(await hiddenRevealCount(page)).toBe(0);
});

test("content and navigation remain available without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto("/about");
  await page.waitForTimeout(1000);
  expect(await hiddenRevealCount(page)).toBe(0);
  await expect(page.locator(".album-covers li").last()).toBeVisible();
  await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(
    nav.getByRole("link", { name: "Contact", exact: true }),
  ).toBeVisible();
  await expect(
    nav.getByRole("link", { name: "Contact", exact: true }),
  ).toHaveCSS("opacity", "1");
  await context.close();
});

test("home hero shows identity and actions in the first viewport", async ({
  page,
}) => {
  await page.goto("/");
  const viewport = page.viewportSize()!;
  for (const locator of [
    page.getByRole("heading", { level: 1, name: "Lingesh Sashi Kumar" }),
    page.locator(".hero-statement"),
    page.getByRole("link", { name: "View Projects" }),
    page.getByRole("link", { name: "View Résumé" }),
  ]) {
    await expect(locator).toBeVisible();
    const box = (await locator.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
  }
  await expect(page.locator(".hero-statement")).toHaveText(
    "Building useful software. Exploring what’s next.",
  );
  await expect(page.locator(".hero-description")).toContainText(
    "Rutgers University–New Brunswick",
  );
  await expect(page.locator(".spec-label")).toContainText("May 2030");
});

test("no car drawings or car photos are published", async ({ page }) => {
  for (const route of ["/", "/about", "/contact"]) {
    await page.goto(route);
    await expect(page.locator(".car-drawing"), route).toHaveCount(0);
    for (const src of await page
      .locator("main img")
      .evaluateAll((imgs) => imgs.map((i) => i.getAttribute("src") || "")))
      expect(src, route).not.toMatch(/m8-|cars%2F|\/cars\//);
  }
  await expect(page.locator("footer")).toContainText(
    "Not affiliated with any vehicle manufacturer",
  );
  await page.goto("/projects");
  // Card visuals are decorative; the project title names the link.
  const cardImages = page.locator(".project-card img");
  await expect(cardImages).toHaveCount(2);
  for (const img of await cardImages.all())
    await expect(img).toHaveAttribute("alt", "");
});

test("album covers open a song quiz that unlocks Spotify at ten for ten", async ({
  page,
}) => {
  // Never depend on Apple's servers in tests: block the preview audio and
  // read each round's answer from the clip it loaded.
  await page.route("https://audio-ssl.itunes.apple.com/**", (route) =>
    route.abort(),
  );
  const previews = JSON.parse(
    readFileSync("lib/previews.json", "utf8"),
  ) as Record<
    string,
    { url: string; tracks: { name: string; preview: string }[] }
  >;
  const nameOf = new Map(
    Object.values(previews).flatMap((a) =>
      a.tracks.map((t) => [t.preview, t.name] as const),
    ),
  );
  // Every album on the page has at least ten songs to ask about.
  expect(Object.keys(previews)).toHaveLength(14);
  for (const album of Object.values(previews))
    expect(album.tracks.length).toBeGreaterThanOrEqual(10);

  await page.goto("/about");
  expect(await page.content()).not.toContain("open.spotify.com");
  const cover = page.getByRole("button", { name: "Views: play the song quiz" });
  await cover.scrollIntoViewIfNeeded();
  await cover.hover();
  await expect(cover.locator(".quiz-hint")).toHaveText("Click");
  await expect(cover.locator(".quiz-hint")).toHaveCSS("opacity", "1");
  await cover.click();
  const quiz = page.getByRole("dialog", { name: "Views" });
  await expect(quiz).toBeVisible();
  await expect(quiz).toContainText("Previews courtesy of Apple Music");
  await expect(
    quiz.getByRole("link", { name: /Listen on Apple Music/ }),
  ).toHaveAttribute("href", previews["Views"].url);
  // A blocked preview fails gracefully; the round can still be answered.
  await quiz.getByRole("button", { name: "Play snippet" }).click();
  await expect(quiz.getByRole("status").first()).toContainText("couldn’t play");
  const seen = new Set<string>();
  for (let i = 1; i <= 10; i++) {
    await expect(quiz.locator(".lightbox-bar .label")).toHaveText(
      `Question ${String(i).padStart(2, "0")} / 10`,
    );
    const options = quiz.locator(".quiz-options button");
    await expect(options).toHaveCount(4);
    const answer = nameOf.get(
      (await quiz.locator("audio").getAttribute("src")) ?? "",
    )!;
    expect(answer).toBeTruthy();
    expect(seen.has(answer)).toBe(false);
    seen.add(answer);
    const right = options.filter({
      has: page.getByText(answer, { exact: true }),
    });
    await right.click();
    await expect(right).toHaveAttribute("data-state", "correct");
    await quiz
      .getByRole("button", { name: /Next question|See result/ })
      .click();
  }
  await expect(quiz.getByRole("heading", { name: "Unlocked." })).toBeVisible();
  await expect(
    quiz.getByRole("link", { name: /Open my Spotify/ }),
  ).toHaveAttribute(
    "href",
    "https://open.spotify.com/user/31hy3czcfuymel2k7hrylvcow4hu",
  );
  // The splash inverts with a fade; measure contrast once it settles.
  await expect(quiz).toHaveCSS("background-color", "rgb(23, 23, 23)");
  await page.waitForTimeout(100);
  const scan = await new AxeBuilder({ page })
    .include(".quiz")
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(scan.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(quiz).toHaveCount(0);
  await expect(cover).toBeFocused();

  // One wrong answer is enough to keep the profile locked.
  await page.getByRole("button", { name: "DS2: play the song quiz" }).click();
  const ds2 = page.getByRole("dialog", { name: "DS2" });
  for (let i = 1; i <= 10; i++) {
    const answer = nameOf.get(
      (await ds2.locator("audio").getAttribute("src")) ?? "",
    )!;
    const options = ds2.locator(".quiz-options button");
    const pick =
      i === 1
        ? options
            .filter({ hasNot: page.getByText(answer, { exact: true }) })
            .first()
        : options.filter({ has: page.getByText(answer, { exact: true }) });
    await pick.click();
    await ds2.getByRole("button", { name: /Next question|See result/ }).click();
  }
  await expect(ds2.getByRole("heading", { name: "09 / 10." })).toBeVisible();
  await expect(ds2.getByRole("link", { name: /Open my Spotify/ })).toHaveCount(
    0,
  );
  await ds2.getByRole("button", { name: "Try again" }).click();
  await expect(ds2.locator(".lightbox-bar .label")).toHaveText(
    "Question 01 / 10",
  );
});

test("photography gallery, filters, and lightbox", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  if (testInfo.project.name === "mobile")
    await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Photography", exact: true })
    .click();
  await expect(page).toHaveURL("/photography");
  await expect(
    page.getByRole("heading", { level: 1, name: "Photography" }),
  ).toBeVisible();
  await expect(page.locator(".intro-statement")).toHaveText(
    "An observation of the ordinary.",
  );
  // Every photograph renders with descriptive alt text; no placeholders.
  const photos = page.locator(".gallery img");
  await expect(photos).toHaveCount(11);
  await expect(page.locator(".gallery.is-placeholder")).toHaveCount(0);
  for (const alt of await photos.evaluateAll((imgs) =>
    imgs.map((i) => i.getAttribute("alt") || ""),
  ))
    expect(alt.length).toBeGreaterThan(20);
  // Captions carry the photographer's titles, places, and time of day.
  const firstCaption = page.locator(".gallery figcaption").first();
  await expect(firstCaption.locator(".photo-title")).toHaveText(
    "1 Exchange Place",
  );
  await expect(firstCaption.locator(".photo-meta")).toHaveText(
    /^Day · July 2026/,
  );
  await expect(
    page.locator(".gallery .photo-meta").filter({ hasText: "Robbinsville" }),
  ).toHaveCount(1);
  await expect(page.locator(".gallery .photo-title")).toHaveCount(10);
  await expect(
    page.getByRole("button", {
      name: "View full screen: 1 Exchange Place, Night",
    }),
  ).toHaveCount(1);
  // Filters list only categories that contain photographs.
  const filters = page.getByRole("group", { name: "Filter photographs" });
  await expect(filters.getByRole("button")).toHaveText([
    /All\s*11/,
    /Architecture\s*03/,
    /Street\s*02/,
    /Landscape\s*04/,
    /Everyday observations\s*02/,
  ]);
  await filters.getByRole("button", { name: /Street/ }).click();
  await expect(photos).toHaveCount(2);
  await filters.getByRole("button", { name: /All/ }).click();
  await expect(photos).toHaveCount(11);
  // Lightbox: opens on the chosen frame, arrow keys step and wrap, Escape
  // closes and returns focus to the thumbnail.
  const first = page.locator(".gallery-open").first();
  await first.click();
  const viewer = page.getByRole("dialog", { name: "Photograph viewer" });
  await expect(viewer).toBeVisible();
  await expect(viewer.locator(".lightbox-bar .label")).toHaveText("01 / 11");
  await expect(viewer.locator("img")).toHaveAttribute(
    "alt",
    /city skyline across choppy water/,
  );
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator(".lightbox-bar .label")).toHaveText("02 / 11");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(viewer.locator(".lightbox-bar .label")).toHaveText("11 / 11");
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(first).toBeFocused();
});

test("committed photographs carry no EXIF or XMP metadata", () => {
  const dir = "content/photography";
  const files = readdirSync(dir).filter((f) => /\.jpe?g$/i.test(f));
  expect(files.length).toBe(11);
  for (const file of files) {
    const head = readFileSync(`${dir}/${file}`).subarray(0, 256 * 1024);
    expect(head.includes("Exif\0\0"), file).toBe(false);
    expect(head.includes("http://ns.adobe.com/xap/"), file).toBe(false);
  }
});

test("animations do not cause layout shifts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const route of ["/", "/about", "/projects", "/photography"]) {
    await page.goto(route);
    await page.evaluate(() => {
      (window as unknown as { cls: number }).cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as {
          value: number;
          hadRecentInput: boolean;
        }[])
          if (!entry.hadRecentInput)
            (window as unknown as { cls: number }).cls += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
      await page.waitForTimeout(80);
    }
    await page.waitForTimeout(1500);
    const cls = await page.evaluate(
      () => (window as unknown as { cls: number }).cls,
    );
    expect(cls, route).toBeLessThan(0.05);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      route,
    ).toBe(true);
  }
});

test("Scarlet project page documents only supplied facts", async ({ page }) => {
  await page.goto("/projects");
  await page.locator(".project-card", { hasText: "Scarlet" }).click();
  await expect(page).toHaveURL("/projects/scarlet");
  const main = page.locator("main");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Scarlet");
  for (const heading of [
    "The problem",
    "Key features",
    "Engineering highlights",
    "Fitting in 10 ms of CPU",
    "Reliability safeguards",
    "Outcomes & evidence",
  ])
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  await expect(main).toContainText("~7 ms per cron run");
  await expect(main).toContainText("14 alerts sent, 0 failed");
  await expect(main).toContainText(
    "handed to Apple’s push service within ~3 s",
  );
  await expect(main).toContainText("not affiliated with Rutgers");
  // Device arrival time was never measured, and there is no public link.
  await expect(main).not.toContainText(/arrives? within/i);
  await expect(page.locator(".detail-body")).toContainText("No public link");
  // The four app screens replace the empty plate, each loaded with alt text.
  const screens = page.locator(".project-screens img");
  await expect(screens).toHaveCount(4);
  for (const img of await screens.all()) {
    await expect(img).toHaveAttribute("alt", /^Scarlet /);
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  }
  await expect(page.locator(".project-figure .is-plate")).toHaveCount(0);
  // Cropped to the app: the deployment's address is never published.
  expect(await page.content()).not.toContain("workers.dev");
  await expect(page.getByRole("link", { name: /Visit Scarlet/ })).toHaveCount(
    0,
  );
});

test("hero name descenders are not clipped", async ({ page }) => {
  // Measure the settled layout, not the title's rise-in animation.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const line = page.locator(".hero-name .mask-line").first();
  // The text's content box (the font's full ascent and descent, so the
  // g's descender) must sit inside the line's clipping box.
  const [glyph, mask] = await line.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el.firstElementChild!);
    return [
      range.getBoundingClientRect().bottom,
      el.getBoundingClientRect().bottom,
    ];
  });
  expect(glyph).toBeLessThanOrEqual(mask);
});

test("site matches the December 2026 résumé", async ({ page }) => {
  await page.goto("/resume");
  const sheet = page.locator(".resume-sheet");
  // Projects in résumé order, each with its résumé bullets.
  await expect(sheet.locator(".resume-row").nth(2).locator("h4")).toHaveText([
    "Scarlet · 2026",
    "InternMatch AI · 2026",
    "CampusOS · 2026",
    "MarketPilot AI · 2026",
  ]);
  await expect(sheet).toContainText(
    "Caught 11 real seat openings in its first production week",
  );
  await expect(sheet).toContainText("quotes the exact text behind each result");
  for (const skill of [
    "JavaScript",
    "FastAPI",
    "Docker",
    "Cloudflare Workers",
    "Claude Code",
  ])
    await expect(sheet).toContainText(skill);
  await expect(sheet).not.toContainText("Android Studio");
  await expect(sheet).toContainText(
    "Ran the school’s website and social media accounts",
  );
  await page.goto("/projects/internmatch-ai");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "InternMatch AI",
  );
  await expect(page.locator(".detail-body")).toContainText("In development");
  await expect(page.locator(".detail-body")).toContainText("No public link");
});

test("project filter transition settles with visible cards", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/projects");
  await page.getByRole("button", { name: "AI applications" }).click();
  await expect(page.locator(".project-card")).toHaveCount(2);
  for (const card of await page.locator(".project-card").all())
    await expect(card).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "All" }).click();
  await expect(page.locator(".project-card")).toHaveCount(4);
  for (const card of await page.locator(".project-card").all())
    await expect(card).toHaveCSS("opacity", "1");
});

test("home reveal is skipped with reduced motion and without JavaScript", async ({
  browser,
}) => {
  for (const options of [
    { reducedMotion: "reduce" as const },
    { javaScriptEnabled: false },
  ]) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    await page.goto("/");
    if ("reducedMotion" in options)
      expect(
        await page
          .locator(".mask-line > span")
          .first()
          .evaluate((el) => getComputedStyle(el).animationName),
      ).toBe("none");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".spec-label")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "View Projects" }),
    ).toBeVisible();
    await context.close();
  }
});
