import { expect, test } from "@playwright/test";

test.describe("2D Web RPG Arcade E2E", () => {
  test("Home Arcade renders title, search bar, and navigation", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /2D Web RPG Arcade/i })).toBeVisible();
    await expect(page.getByPlaceholder(/Search dungeons/i)).toBeVisible();
  });

  test("Endless Mode mutator setup, gameplay movement, and modals", async ({ page }) => {
    await page.goto("/endless");
    await expect(page.getByText(/Endless Seed & Mutator Challenges/i)).toBeVisible();

    // Activate Glass Cannon mutator
    await page.getByRole("button", { name: /Glass Cannon/i }).click();

    // Enter Dungeon
    await page.getByRole("button", { name: /Enter Dungeon/i }).click();

    // Verify HUD renders Turn counter
    await expect(page.getByText(/Turns:/i)).toBeVisible();

    // Open Map Legend modal and close it
    await page.getByRole("button", { name: /Map Legend/i }).click();
    await expect(page.getByText(/Dungeon Map Icon Legend/i)).toBeVisible();
    await page.getByRole("button", { name: /Close Legend/i }).click();

    // Open Combat Help modal via ? button and close it
    await page.getByRole("button", { name: /Guide/i }).click();
    await expect(page.getByText(/Adventurer's Field Manual/i)).toBeVisible();
    await page.getByRole("button", { name: /Got It/i }).click();
  });

  test("Daily Challenge loads seeded dungeon and leaderboard", async ({ page }) => {
    await page.goto("/daily");
    await expect(page.getByRole("heading", { name: /Daily Seeded Dungeon/i })).toBeVisible();
    await expect(page.getByText(/Today's Daily Leaderboard/i)).toBeVisible();
  });
});
