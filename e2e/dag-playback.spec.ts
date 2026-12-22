import { expect, test } from "@playwright/test";

test("DAG playback button is hidden when reduced motion is not enabled", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  await expect(page.locator("canvas").first()).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^(play|pause) dag animation$/i }),
  ).toHaveCount(0);
});

test("DAG playback button appears paused and toggles when reduced motion is enabled", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const playButton = page.getByRole("button", { name: "Play DAG animation" });
  await expect(playButton).toBeVisible();

  await playButton.click();

  const pauseButton = page.getByRole("button", { name: "Pause DAG animation" });
  await expect(pauseButton).toBeVisible();

  await pauseButton.click();
  await expect(playButton).toBeVisible();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(
    page.getByRole("button", { name: /^(play|pause) dag animation$/i }),
  ).toHaveCount(0);
});
