import { test, expect } from "@playwright/test";

test.describe("Sandbox Foundry E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000");
  });

  test("Dashboard loads with metrics", async ({ page }) => {
    await expect(page.locator("text=Sandbox Foundry")).toBeVisible();
    await expect(page.locator("text=Enveloppes Actives")).toBeVisible();
  });

  test("Playground page navigation", async ({ page }) => {
    await page.click("text=Playground");
    await expect(page.locator("text=Playground d'Exécution Isolée")).toBeVisible();
  });

  test("Code execution simulation", async ({ page }) => {
    await page.click("text=Playground");
    await page.fill('textarea, [role="textbox"]', "print('test')");
    await page.click("text=Exécuter Isolé");
    await expect(page.locator("text=Exécution en cours")).toBeVisible();
  });

  test("Navigation entre pages", async ({ page }) => {
    await page.click("text=Playground");
    await expect(page).toHaveURL(/\/playground/);
    await page.click("text=Dashboard");
    await expect(page).toHaveURL(/\/$/);
  });
});