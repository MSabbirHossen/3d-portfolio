import { expect, test } from "@playwright/test";

test("a visitor finds a project and its live app", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);

  await page.getByLabel("Search").pressSequentially("stripe");
  await expect(page.getByRole("status")).toHaveText("Showing 1 of 10 projects");
  await expect(page).toHaveURL(/q=stripe/);

  await page.getByRole("link", { name: "Digital Life Lessons" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Digital Life Lessons");
  await expect(page.getByRole("link", { name: /Open the live app/ })).toHaveAttribute(
    "href",
    "https://digital-life-lessons-client.vercel.app/",
  );

  await page.goBack();
  await expect(page.getByLabel("Search")).toHaveValue("stripe");
  await expect(page.getByRole("status")).toHaveText("Showing 1 of 10 projects");
});

test("filters open from a link and can be cleared", async ({ page }) => {
  await page.goto("/projects?tech=TypeScript&stage=in-progress&q=zzz");
  await expect(
    page.getByRole("heading", { name: "No projects match these filters" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("status")).toHaveText("10 projects");
  await expect(page.getByLabel("Search")).toHaveValue("");
  await expect(page).toHaveURL(/\/projects$/);

  await page.getByLabel("Technology").selectOption("TypeScript");
  await expect(page.getByRole("status")).toHaveText("Showing 4 of 10 projects");
});

test("a project without a live app does not offer one", async ({ page }) => {
  await page.goto("/projects/communication-system");
  await expect(page.getByRole("link", { name: /Read the code/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Open the live app/ })).toHaveCount(0);
});

test("the résumé downloads as a PDF", async ({ page, request }) => {
  await page.goto("/resume");
  const href = await page.getByRole("link", { name: /Download the PDF/ }).getAttribute("href");
  const file = await request.get(href!);
  expect(file.ok()).toBe(true);
  expect((await file.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("contact links go to the right places", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByRole("link", { name: /Message on WhatsApp/ })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/\d+\?text=/,
  );
  await expect(page.getByRole("link", { name: "Send an email" })).toHaveAttribute(
    "href",
    /^mailto:/,
  );
});

test("a chosen theme is kept and does not flash", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/about");
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(await background()).toBe("rgb(250, 250, 252)");

  await page.getByRole("button", { name: /Theme: system/ }).click();
  await page.getByRole("button", { name: /Theme: light/ }).click();
  await expect(page.getByRole("button", { name: /Theme: dark/ })).toBeVisible();
  expect(await background()).toBe("rgb(9, 9, 15)");

  // Already dark before any deferred script has run.
  await page.reload({ waitUntil: "commit" });
  await page.waitForSelector("body", { state: "attached" });
  expect(await background()).toBe("rgb(9, 9, 15)");

  await page.getByRole("button", { name: /Theme: dark/ }).click();
  expect(await background()).toBe("rgb(250, 250, 252)");
});

test("the keyboard can skip the menu and use it", async ({ page, isMobile }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();

  if (isMobile) {
    const button = page.getByRole("button", { name: "Open menu" });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#mobile-menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-menu")).toBeHidden();
    await expect(button).toBeFocused();

    await button.click();
    await page.locator("#mobile-menu").getByRole("link", { name: "Skills" }).click();
    await expect(page).toHaveURL(/\/skills$/);
    await expect(page.locator("#mobile-menu")).toBeHidden();
  }
});

test("the API returns only published projects and validates input", async ({ request }) => {
  const ok = await request.get("/api/v1/public/projects?limit=3");
  const body = await ok.json();
  expect(body.meta).toMatchObject({ total: 10, hasMore: true });
  expect(body.data).toHaveLength(3);
  expect((await request.get("/api/v1/public/projects?limit=0")).status()).toBe(422);
});

test("security headers are set", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});
