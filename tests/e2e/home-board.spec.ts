import { expect, test } from "@playwright/test";

test.describe("Home gap board", () => {
  test("Fill the gaps seats every piece and seals the board", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: /Vibe coding gets you a demo/i }),
    ).toBeVisible();
    await expect(page.getByText("12 of 12 gaps open")).toBeVisible();

    await page.getByRole("button", { name: "Fill the gaps" }).click();

    await expect(page.getByText("all gaps filled")).toBeVisible({ timeout: 15_000 });
    await expect(
      page.getByRole("heading", { level: 1, name: /what production takes/i }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Start with what to build/i })).toBeVisible();
  });

  test("a piece only seats in its own gap", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Place them yourself" }).click();

    // Select Docker from the parts tray, then pick a gap from the rail with the keyboard path.
    await page.getByRole("button", { name: /^Docker, lesson/ }).click();
    await page.getByRole("button", { name: /No idea what to charge: open/ }).click();
    await expect(page.getByText(/isn't a Docker gap/)).toBeVisible();
    await expect(page.getByText("12 of 12 gaps open")).toBeVisible();

    await page.getByRole("button", { name: /^Docker, lesson/ }).click();
    await page.getByRole("button", { name: /Works on my machine: open/ }).click();
    await expect(page.getByText("Docker fills “Works on my machine”.")).toBeVisible();
    await expect(page.getByText("11 of 12 gaps open")).toBeVisible({ timeout: 10_000 });
  });
});
