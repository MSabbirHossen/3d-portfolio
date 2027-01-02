import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/projects",
  "/projects/report-bd",
  "/projects/communication-system",
  "/projects/personal-app-store",
  "/about",
  "/skills",
  "/experience",
  "/education",
  "/certifications",
  "/certifications/complete-web-development-course",
  "/resume",
  "/contact",
  "/developer",
  "/privacy",
  "/no-such-page",
];

for (const path of pages) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${path} is sound in ${colorScheme}`, async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        const expected = path === "/no-such-page" && message.text().includes("404");
        if (message.type() === "error" && !expected) problems.push(message.text());
      });

      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(path);

      await expect(page.locator("h1")).toHaveCount(1);
      const { scroll, view } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        view: document.documentElement.clientWidth,
      }));
      expect(scroll, "page scrolls sideways").toBeLessThanOrEqual(view);

      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      expect(
        violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.target).join(" | ")}`),
      ).toEqual([]);
      expect(problems).toEqual([]);
    });
  }
}

test("every internal link works", async ({ page, request, isMobile }) => {
  test.skip(isMobile, "The links are the same on both");
  const seen = new Set<string>(["/"]);
  const queue = ["/"];
  while (queue.length > 0) {
    const path = queue.shift()!;
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    if (!response.headers()["content-type"]?.includes("text/html")) continue;

    const html = await response.text();
    const links = await page.evaluate((source) => {
      const doc = new DOMParser().parseFromString(source, "text/html");
      return [...doc.querySelectorAll("a[href^='/'], img[src^='/']")].map(
        (item) => item.getAttribute("href") ?? item.getAttribute("src") ?? "",
      );
    }, html);
    for (const link of links) {
      const clean = link.split("#")[0];
      if (!seen.has(clean)) {
        seen.add(clean);
        queue.push(clean);
      }
    }
  }
  expect(seen.size).toBeGreaterThan(30);
});
