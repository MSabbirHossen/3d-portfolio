import { expect, test, type Page } from "@playwright/test";

const hero = (page: Page) => page.locator("[data-hero-stage]");
const isScene = (url: string) => url.includes("/_next/static/chunks/");

/** On touch devices the scene waits for the first scroll. */
async function wakeHero(page: Page) {
  await page.evaluate(() => window.scrollTo(0, 150));
}

async function expectStill(page: Page) {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(hero(page).locator("img:visible")).toHaveCSS("opacity", "1");
  await expect(hero(page).locator("canvas")).toHaveCount(0);
}

test("the 3D object appears and survives a theme change", async ({ page }) => {
  // Two scene starts. CI has no graphics card, so each can take 15 seconds.
  test.slow();
  await page.goto("/");
  await wakeHero(page);
  await expect(hero(page)).toHaveAttribute("data-hero-stage", "ready", { timeout: 40_000 });

  await page.getByRole("button", { name: /Theme/ }).click();
  await page.getByRole("button", { name: /Theme: light/ }).click();
  // Fiber drops the old canvas's graphics context half a second after a switch.
  await page.waitForTimeout(1500);
  await expect(hero(page)).toHaveAttribute("data-hero-stage", "ready", { timeout: 40_000 });
  await expect(hero(page).locator("canvas")).toHaveCount(1);
});

test("on touch devices nothing 3D starts before the first scroll", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Only for touch devices");
  await page.goto("/", { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  await expect(hero(page)).toHaveAttribute("data-hero-stage", "poster");
});

test("reduced motion keeps the still image and downloads no 3D code", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let bytes = 0;
  page.on("response", async (response) => {
    if (isScene(response.url())) bytes = Math.max(bytes, (await response.body()).length);
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await wakeHero(page);
  await page.waitForTimeout(2500);
  await expect(hero(page)).toHaveAttribute("data-hero-stage", "poster");
  await expectStill(page);
  expect(bytes, "a chunk as large as three.js was loaded").toBeLessThan(400_000);
});

test("data saver keeps the still image", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", { value: { saveData: true } });
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await wakeHero(page);
  await page.waitForTimeout(2500);
  await expect(hero(page)).toHaveAttribute("data-hero-stage", "poster");
  await expectStill(page);
});

test("a browser without WebGL keeps the still image", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: unknown[]
    ) {
      return String(args[0]).startsWith("webgl")
        ? null
        : (original as (...values: unknown[]) => unknown).apply(this, args);
    } as typeof original;
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await wakeHero(page);
  await page.waitForTimeout(2500);
  await expect(hero(page)).toHaveAttribute("data-hero-stage", "poster");
  await expectStill(page);
});

test("a lost graphics context goes back to the still image", async ({ page }) => {
  test.slow();
  await page.goto("/");
  await wakeHero(page);
  await expect(hero(page)).toHaveAttribute("data-hero-stage", "ready", { timeout: 40_000 });
  await hero(page)
    .locator("canvas")
    .evaluate((canvas) => canvas.dispatchEvent(new Event("webglcontextlost")));
  await expect(hero(page)).toHaveAttribute("data-hero-stage", "failed");
  await expectStill(page);
});

test("a screenshot that cannot load goes back to the still image", async ({ page }) => {
  test.slow();
  await page.route(/life-os-(light|dark)\.webp/, (route) => route.abort());
  await page.goto("/");
  await wakeHero(page);
  await expect(hero(page)).toHaveAttribute("data-hero-stage", "failed", { timeout: 40_000 });
  await expectStill(page);
});

test("the page reads fully without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Selected work" })).toBeVisible();
  await page.goto("/projects");
  await expect(page.getByRole("heading", { name: "GameHub" })).toBeVisible();
  await context.close();
});
