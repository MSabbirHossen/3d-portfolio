// Saves the still image of the 3D hero for both themes, from the real scene.
// Start the site first, then: npm run hero:capture [http://localhost:3000]
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const url = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });

for (const colorScheme of ["light", "dark"]) {
  const page = await browser.newPage({
    colorScheme,
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 2,
  });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, options) {
      return original.call(this, type, { ...options, preserveDrawingBuffer: true });
    };
    // Copy the first frames, before the slow movement begins.
    new MutationObserver((_, observer) => {
      if (!document.querySelector('[data-hero-stage="ready"]')) return;
      observer.disconnect();
      const out = document.createElement("canvas");
      out.width = 1400;
      out.height = 1200;
      out
        .getContext("2d")
        .drawImage(document.querySelector("[data-hero-stage] canvas"), 0, 0, 1400, 1200);
      window.heroStill = out.toDataURL("image/webp", 0.82);
    }).observe(document, { subtree: true, attributes: true, childList: true });
  });
  await page.goto(url);
  const data = await page.waitForFunction(() => window.heroStill, null, { timeout: 30_000 });
  const bytes = Buffer.from((await data.jsonValue()).split(",")[1], "base64");
  writeFileSync(new URL(`../public/hero/${colorScheme}.webp`, import.meta.url), bytes);
  console.log(`${colorScheme}: ${Math.round(bytes.length / 1024)} KB`);
  await page.close();
}
await browser.close();
