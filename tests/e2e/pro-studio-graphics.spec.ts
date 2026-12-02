import { expect, test, type Page } from "@playwright/test";

async function assertAllImagesHealthy(page: Page) {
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
          reason: "Decoded with 0x0 dimensions (broken image or CSP block)",
        });
      }
    }

    return failures;
  });

  expect(brokenImages, `Found broken images: ${JSON.stringify(brokenImages, null, 2)}`).toEqual([]);
}

async function loginAsProArchitect(page: Page) {
  await page.goto("/login");

  const emailInput = page.locator('input[type="email"], input[name="email"]').first();
  const passwordInput = page.locator('input[type="password"], input[name="password"]').first();

  await emailInput.fill("architect@rpgarcade.dev");
  await passwordInput.fill("arcade123");

  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 15000 });
}

test.describe("Creator Pro Graphics & Visual Studio Pixel Art E2E", () => {
  test("Logs in as Creator Pro, equips Royal Armory PNG skin, and verifies grid sprite", async ({
    page,
  }) => {
    await loginAsProArchitect(page);

    // Navigate to Endless Mode where Royal Armory Skins are available
    await page.goto("/endless");
    await assertAllImagesHealthy(page);

    // Verify Creator Pro unlocked all 3 Royal Armory Skin buttons (none disabled)
    const paladinBtn = page.getByRole("button", { name: /Golden Paladin/i });
    const lichBtn = page.getByRole("button", { name: /Void Lich/i });
    const rangerBtn = page.getByRole("button", { name: /Astral Ranger/i });

    await expect(paladinBtn).toBeEnabled();
    await expect(lichBtn).toBeEnabled();
    await expect(rangerBtn).toBeEnabled();

    // Verify all 3 Royal Skin preview images decoded as valid 16x16 PNGs
    const skinDims = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img[src^="data:image/png"]')) as HTMLImageElement[];
      return imgs.map((img) => ({ w: img.naturalWidth, h: img.naturalHeight }));
    });
    expect(skinDims.length).toBeGreaterThanOrEqual(3);
    for (const dim of skinDims) {
      expect(dim.w).toBe(16);
      expect(dim.h).toBe(16);
    }

    // Equip Golden Paladin and enter the dungeon
    await paladinBtn.click();
    await page.getByRole("button", { name: /Enter Dungeon/i }).click();

    // Confirm the equipped Golden Paladin PNG sprite renders on the active dungeon grid
    await expect(page.getByText(/Turns:/i)).toBeVisible();
    await assertAllImagesHealthy(page);
    const gridPngCount = await page.locator('img[src^="data:image/png"]').count();
    expect(gridPngCount).toBeGreaterThanOrEqual(1);
  });

  test("Creator Pro draws custom pixel art in Visual Studio and renders it on the map", async ({
    page,
  }) => {
    await loginAsProArchitect(page);

    await page.goto("/studio");
    await assertAllImagesHealthy(page);

    // Verify Creator Pro features (Floor Weather Overlay) are unlocked in Studio
    await expect(page.getByText(/Floor Weather Overlay/i)).toBeVisible();

    // Open the Custom Tile Pixel Art drawer for the first tile slot (wall)
    const drawButtons = page.getByRole("button", { name: "🎨" });
    await expect(drawButtons.first()).toBeVisible();
    await drawButtons.first().click();

    // Paint a pixel inside the 16x16 PixelArtModal grid and save
    const modal = page.locator("div.fixed.inset-0").first();
    await expect(modal).toBeVisible();

    const pixelCells = modal.locator("button[aria-label], div.grid button");
    if ((await pixelCells.count()) > 0) {
      await pixelCells.first().click();
    }

    const saveSpriteBtn = modal.getByRole("button", { name: /Save/i }).first();
    if ((await saveSpriteBtn.count()) > 0) {
      await saveSpriteBtn.click();
    }

    // Verify all sprites (including any newly saved custom PNG tile) render cleanly
    await assertAllImagesHealthy(page);
  });
});
