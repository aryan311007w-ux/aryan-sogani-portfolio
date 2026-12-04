import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  process.cwd(),
  "test-results",
  "screenshots"
);

function ensureScreenshotDir() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function waitForPageReady(page: import("@playwright/test").Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.waitForTimeout(300);
}

async function assertNoHorizontalOverflow(
  page: import("@playwright/test").Page
) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    overflow.scrollWidth,
    `Horizontal overflow detected: scrollWidth=${overflow.scrollWidth}, innerWidth=${overflow.innerWidth}`
  ).toBeLessThanOrEqual(overflow.innerWidth);
}

test.describe("Developer HQ Milestone 3 — Browser & Responsive Audit", () => {
  test.beforeAll(() => {
    ensureScreenshotDir();
  });

  test("Desktop 1440x900 renders all public routes cleanly with zero console errors", async ({
    page,
    request,
  }) => {
    test.setTimeout(60000);
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "load" });
    await waitForPageReady(page);

    await expect(page).toHaveTitle(
      "Aryan Sogani — Portfolio | Full-Stack Developer & Competitive Programmer"
    );
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("header")).toContainText("ARYAN SOGANI // PORTFOLIO");
    await expect(page.locator("header")).not.toContainText("IIIT Pune // Folio");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Aryan Sogani — Portfolio | Full-Stack Developer & Competitive Programmer"
    );
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
      "content",
      "Aryan Sogani — Portfolio"
    );
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
    await expect(page.locator("footer")).toContainText(
      "Swiss Monograph // Portfolio."
    );
    await expect(page.locator("footer")).not.toContainText("Developer HQ");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText(
      "Engineering ideas into thoughtful digital products."
    );

    const aggregateEl = page.getByTestId("aggregate-solves-value");
    await expect(aggregateEl).toBeVisible();
    await expect(aggregateEl).toHaveText(/^(?:\d+\+?|Unavailable)$/);
    await expect(page.getByText("Platform-reported solves").first()).toBeVisible();
    await expect(page.getByTestId("global-stats-updated")).toBeVisible();
    await expect(page.getByRole("img", { name: "LeetCode logo" })).toBeVisible();
    await expect(page.getByRole("img", { name: "Codeforces logo" })).toBeVisible();
    await expect(page.getByRole("img", { name: "GeeksforGeeks logo" })).toBeVisible();
    await expect(page.getByRole("img", { name: "GitHub logo" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View LeetCode Profile" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View Codeforces Profile" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View GeeksforGeeks Profile" })).toBeVisible();
    await expect(page.getByText("Counting Rule")).toHaveCount(0);
    await expect(page.getByText("History Scope")).toHaveCount(0);
    await expect(page.getByTestId("github-stats-section")).toBeVisible();
    await expect(
      page.getByText("Societal Innovation Collaboration Portal").first()
    ).toBeVisible();
    await expect(page.getByText("The Unwritten Atlas")).toHaveCount(0);
    await expect(page.getByText("the-unwritten-atlas")).toHaveCount(0);
    await expect(page.getByText("UnsaidTalks")).toHaveCount(0);
    await expect(page.getByText("CodeQuezt")).toHaveCount(0);
    await expect(page.getByText("haX baby")).toHaveCount(0);

    // Desktop Hero 3D Specimen mounts asynchronously after initial SVG SSR paint
    await expect(page.getByTestId("hero-specimen-3d")).toBeVisible({
      timeout: 12000,
    });
    await page.waitForTimeout(350);

    // Verify keyboard focus on skip link before clicking into lower tabs
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Skip to main content" })
    ).toBeFocused();

    // Interactive Heatmap Filter Switching (Desktop)
    const leetcodeTab = page.getByRole("tab", { name: "LeetCode" });
    await leetcodeTab.click();
    await expect(leetcodeTab).toHaveAttribute("aria-selected", "true");
    const allPlatformsTab = page.getByRole("tab", { name: "All Platforms" });
    await allPlatformsTab.click();
    await expect(allPlatformsTab).toHaveAttribute("aria-selected", "true");

    // Capture Coding Statistics screenshots in Light and Dark mode
    const codingSection = page.locator("#problem-solving");
    await page.evaluate(() => {
      const el = document.getElementById("problem-solving");
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo(0, Math.max(0, y));
      }
    });
    await page.waitForTimeout(200);
    await codingSection.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-1440-coding-light.png"),
    });

    const polarityToggle = page.getByRole("button", {
      name: /Switch theme polarity/i,
    });
    await polarityToggle.click();
    await page.evaluate(() => {
      const el = document.getElementById("problem-solving");
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo(0, Math.max(0, y));
      }
    });
    await page.waitForTimeout(200);
    await codingSection.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-1440-coding-dark.png"),
    });
    await polarityToggle.click();
    await page.waitForTimeout(150);

    await assertNoHorizontalOverflow(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-1440-hero-3d.png"),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-1440-home.png"),
      fullPage: true,
    });

    // Navigate to /journey and test SVG schematic interaction
    await page.getByRole("link", { name: "Journey", exact: true }).first().click();
    await page.waitForURL("**/journey");
    await waitForPageReady(page);
    await expect(page.locator("h1")).toContainText("Engineering Journey Map.");
    const journeySvg = page.getByRole("region", {
      name: "Interactive Engineering Journey Map schematic",
    });
    await expect(journeySvg).toBeVisible();

    const toggleWarsNode = page
      .locator('[data-node-id="comp-toggle-wars"]')
      .getByRole("button");
    await toggleWarsNode.focus();
    await page.keyboard.press("Enter");
    const inspector = page.getByRole("complementary", {
      name: /Selected journey node inspector/i,
    });
    await expect(inspector).toContainText("Toggle Wars");
    await expect(page.getByText("The Unwritten Atlas")).toHaveCount(0);
    await assertNoHorizontalOverflow(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-1440-journey.png"),
      fullPage: true,
    });

    // Toggle to Structured List view on desktop
    await page.getByRole("button", { name: "Structured List" }).click();
    await expect(
      page.getByRole("button", { name: "Structured List" })
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Schematic SVG" }).click();

    // Navigate to /projects
    await page.getByRole("link", { name: "Selected Work" }).first().click();
    await page.waitForURL("**/projects");
    await waitForPageReady(page);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(
      page.getByText("Societal Innovation Collaboration Portal").first()
    ).toBeVisible();
    await expect(page.getByText("The Unwritten Atlas")).toHaveCount(0);
    await assertNoHorizontalOverflow(page);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-1440-projects.png"),
      fullPage: true,
    });

    // Navigate to /projects/societal-innovation-collaboration-portal
    await page.getByRole("link", { name: /Read Case Study/i }).click();
    await page.waitForURL(
      "**/projects/societal-innovation-collaboration-portal"
    );
    await waitForPageReady(page);
    await expect(page.locator("h1")).toContainText(
      "Societal Innovation Collaboration Portal"
    );
    await expect(
      page.getByText("Team Project · SIH Team Catalyst")
    ).toBeVisible();
    await expect(page.getByText("Engineered REST APIs.")).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-1440-project-detail.png"),
      fullPage: true,
    });

    // Navigate to /resume
    await page.goto("/resume", { waitUntil: "load" });
    await waitForPageReady(page);
    await expect(page.locator("h1")).toContainText("Aryan Sogani");
    const downloadLink = page
      .getByRole("link", { name: /Download Résumé/i })
      .first();
    await expect(downloadLink).toHaveAttribute(
      "href",
      "/files/aryan-sogani-resume.pdf"
    );

    // Verify original PDF endpoint directly
    const pdfRes = await request.get("/files/aryan-sogani-resume.pdf");
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");

    await assertNoHorizontalOverflow(page);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-1440-resume.png"),
      fullPage: true,
    });

    // Assert zero console/page errors across all valid routes BEFORE checking 404 draft route
    expect(consoleErrors).toEqual([]);

    // Draft project route must return 404
    const draftResponse = await page.goto(
      "/projects/the-unwritten-atlas-the-cursed-sea"
    );
    expect(draftResponse?.status()).toBe(404);
  });

  test("Laptop 1280x800 and Tablet 768x1024 render with zero horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "load" });
    await waitForPageReady(page);
    await expect(page.locator("header")).toContainText("ARYAN SOGANI // PORTFOLIO");
    await expect(page.locator("header")).not.toContainText("IIIT Pune // Folio");
    await expect(
      page
        .getByTestId("hero-specimen-3d")
        .or(page.getByTestId("hero-specimen-fallback"))
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "laptop-1280-home.png"),
      fullPage: false,
    });

    await page.goto("/journey", { waitUntil: "load" });
    await waitForPageReady(page);
    await assertNoHorizontalOverflow(page);

    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/", { waitUntil: "load" });
    await waitForPageReady(page);
    await expect(page.locator("header")).toContainText("ARYAN SOGANI // PORTFOLIO");
    await expect(page.locator("header")).not.toContainText("IIIT Pune // Folio");
    await expect(
      page
        .getByTestId("hero-specimen-3d")
        .or(page.getByTestId("hero-specimen-fallback"))
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "tablet-768-home.png"),
      fullPage: false,
    });

    await page.goto("/journey", { waitUntil: "load" });
    await waitForPageReady(page);
    await assertNoHorizontalOverflow(page);
  });

  test("Mobile 390x844 layout, accessible mobile nav, and reduced-motion pass", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });

    await page.goto("/", { waitUntil: "load" });
    await waitForPageReady(page);
    await expect(page.locator("header")).toContainText("ARYAN SOGANI // PORTFOLIO");
    await expect(page.locator("header")).not.toContainText("IIIT Pune // Folio");
    await expect(page.getByTestId("hero-specimen-fallback")).toBeVisible();
    await expect(page.getByTestId("hero-specimen-3d")).toHaveCount(0);
    await assertNoHorizontalOverflow(page);
    await expect(page.locator("main")).toHaveCSS("opacity", "1");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile-390-home.png"),
      fullPage: true,
    });

    const menuButton = page.getByRole("button", {
      name: /Open navigation menu/i,
    });
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(
      page.getByRole("navigation", { name: "Mobile navigation" })
    ).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile-390-nav-open.png"),
      fullPage: false,
    });

    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("navigation", { name: "Mobile navigation" })
    ).toHaveCount(0);

    await page.goto("/projects", { waitUntil: "load" });
    await waitForPageReady(page);
    await assertNoHorizontalOverflow(page);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile-390-projects.png"),
      fullPage: true,
    });

    await page.goto("/projects/societal-innovation-collaboration-portal", {
      waitUntil: "load",
    });
    await waitForPageReady(page);
    await assertNoHorizontalOverflow(page);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile-390-project-detail.png"),
      fullPage: true,
    });

    await page.goto("/resume", { waitUntil: "load" });
    await waitForPageReady(page);
    await assertNoHorizontalOverflow(page);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile-390-resume.png"),
      fullPage: true,
    });

    // Mobile Journey Accessible Structured Explorer fallback
    await page.goto("/journey", { waitUntil: "load" });
    await waitForPageReady(page);
    await expect(
      page.getByRole("region", {
        name: "Interactive Engineering Journey Map schematic",
      })
    ).toBeHidden();
    const mobileExplorer = page
      .getByLabel("Accessible Engineering Journey relationship explorer")
      .first();
    await expect(mobileExplorer).toBeVisible();
    await mobileExplorer.getByText("Smart India Hackathon", { exact: true }).first().click();
    await expect(
      page.getByRole("complementary", {
        name: /Selected journey node inspector/i,
      })
    ).toContainText("Smart India Hackathon");
    await assertNoHorizontalOverflow(page);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile-390-journey.png"),
      fullPage: true,
    });
  });

  test("Desktop Hero renders static SVG fallback gracefully when WebGL is disabled", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    await context.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = (() =>
        null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "load" });
    await waitForPageReady(page);

    const fallback = page.getByTestId("hero-specimen-fallback");
    await expect(fallback).toBeVisible();
    await expect(fallback).toHaveAttribute("data-fallback-reason", "no-webgl");
    await expect(page.getByTestId("hero-specimen-3d")).toHaveCount(0);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-1440-nowebgl.png"),
      fullPage: false,
    });
    await context.close();
  });

  test("WCAG 2.2 AA accessibility, security headers, icons, and SEO metadata pass across all public routes", async ({
    page,
    request,
  }) => {
    test.setTimeout(60000);
    const publicRoutes = [
      "/",
      "/projects",
      "/projects/societal-innovation-collaboration-portal",
      "/journey",
      "/resume",
    ];

    for (const route of publicRoutes) {
      await page.goto(route, { waitUntil: "load" });
      await waitForPageReady(page);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        /opengraph-image/
      );
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        results.violations,
        `WCAG 2.2 AA violations on ${route}: ${JSON.stringify(results.violations.map((v) => v.id))}`
      ).toEqual([]);
    }

    const homeRes = await request.get("/");
    expect(homeRes.status()).toBe(200);
    expect(homeRes.headers()["x-content-type-options"]).toBe("nosniff");
    expect(homeRes.headers()["x-frame-options"]).toBe("SAMEORIGIN");
    expect(homeRes.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(homeRes.headers()["cross-origin-opener-policy"]).toBe("same-origin");
    expect(homeRes.headers()["content-security-policy"]).toContain("default-src 'self'");

    const iconRes = await request.get("/favicon.ico");
    expect(iconRes.status()).toBe(200);

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("/projects/societal-innovation-collaboration-portal");
    expect(sitemapXml).not.toContain("the-unwritten-atlas");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain("sitemap.xml");
  });
});
