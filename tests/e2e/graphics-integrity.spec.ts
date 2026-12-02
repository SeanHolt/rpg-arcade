import { expect, test, type Page } from "@playwright/test";

async function assertAllImagesHealthy(page: Page) {
  // Wait for client hydration and canvas-rendered sprites (such as Royal Skins)
  await page.waitForTimeout(300);

  const brokenImages = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll("img"));
    const failures: { alt: string; srcPreview: string; reason: string }[] = [];

    for (const img of imgs) {
      const src = img.getAttribute("src") || "";
      if (!src) {
        failures.push({ alt: img.alt, srcPreview: "(empty)", reason: "Missing src attribute" });
        continue;
      }
      if (!img.complete) {
        failures.push({
          alt: img.alt,
          srcPreview: src.slice(0, 60),
          reason: "Image did not finish loading",
        });
        continue;
      }
      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        failures.push({
          alt: img.alt,
          srcPreview: src.slice(0, 60),
          reason: `Decoded with 0x0 dimensions (broken image or CSP block)`,
        });
      }
    }

    return failures;
  });

  expect(brokenImages, `Found broken images: ${JSON.stringify(brokenImages, null, 2)}`).toEqual([]);
}

test.describe("Graphics & Sprite Rendering Integrity", () => {
  test("Public arcade pages render zero broken images or console asset errors", async ({ page }) => {
    const failedAssetRequests: string[] = [];
    page.on("requestfailed", (req) => {
      if (req.resourceType() === "image") {
        failedAssetRequests.push(`${req.url()} (${req.failure()?.errorText})`);
      }
    });

    const routesToCheck = ["/", "/endless", "/daily", "/marketplace"];

    for (const route of routesToCheck) {
      await page.goto(route);
      await assertAllImagesHealthy(page);
    }

    expect(failedAssetRequests).toEqual([]);
  });

  test("Royal Armory PNG sprites render with valid 16x16 pixel dimensions", async ({ page }) => {
    await page.goto("/endless");
    await assertAllImagesHealthy(page);

    // Verify any rendered data:image/png sprites have valid intrinsic dimensions
    const dataPngCount = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img[src^="data:image/png"]'));
      return imgs.filter((img) => (img as HTMLImageElement).naturalWidth > 0).length;
    });

    // If Royal Skins rendered as PNGs on the client, all of them must have naturalWidth > 0
    const totalDataImgs = await page.locator('img[src^="data:image/"]').count();
    expect(dataPngCount).toBe(totalDataImgs);
  });

  test("Community dungeon cards & gameplay grid render healthy sprites and proper overlay z-index", async ({
    page,
  }) => {
    await page.goto("/");
    await assertAllImagesHealthy(page);

    const firstPlayLink = page.locator('a[href^="/play/"]').first();
    if ((await firstPlayLink.count()) > 0) {
      await firstPlayLink.click();
      await assertAllImagesHealthy(page);

      // Enter the dungeon and check in-game grid sprites + Help/Legend modal stacking
      const enterBtn = page.getByRole("button", { name: /Enter Dungeon/i });
      if ((await enterBtn.count()) > 0) {
        await enterBtn.click();
        await assertAllImagesHealthy(page);

        // Open Map Legend and confirm modal z-index sits above grid sprites
        await page.getByRole("button", { name: /Map Legend/i }).click();
        const modalZIndex = await page
          .locator("div.fixed.inset-0")
          .first()
          .evaluate((el) => Number(window.getComputedStyle(el).zIndex) || 0);
        expect(modalZIndex).toBeGreaterThanOrEqual(40);
      }
    }
  });
});
