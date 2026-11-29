import { expect, test } from "@playwright/test";

test.describe("Lesson clap flow (End-to-End Test 4)", () => {
  test("Jordan opens a lesson, clicks Clap, and sees the count update", async ({
    page,
  }) => {
    // Arrange: open a real published lesson in Chromium
    await page.goto("/learn/product/how-pm-begins");
    await expect(
      page.getByRole("heading", { level: 1, name: /How product management begins/i }),
    ).toBeVisible();

    // Wait for the Clap button to finish its initial load
    const clapButton = page.locator("#lesson-reaction button");
    await expect(clapButton).toBeVisible();
    await expect(clapButton).toBeEnabled();
    await expect(clapButton).toContainText("Clap");
    await expect(clapButton).toContainText("0");

    // Act: click Clap as a real visitor
    await clapButton.click();

    // Assert: UI flips to Clapped and count increments to 1
    await expect(clapButton).toContainText("Clapped");
    await expect(clapButton).toContainText("1");
    await expect(clapButton).toHaveAttribute("aria-pressed", "true");

    // Reloading keeps the browser's visitor cookie and still shows Clapped
    await page.reload();
    await expect(clapButton).toContainText("Clapped");
    await expect(clapButton).toContainText("1");
  });
});
