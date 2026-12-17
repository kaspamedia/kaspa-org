import { expect, test } from "@playwright/test";

test("NEXT shows sourced development stages and shareable milestones", async ({
  page,
}, testInfo) => {
  await page.goto("/lore");

  if (testInfo.project.name === "mobile-chromium") {
    await page.getByRole("button", { name: /toggle menu/i }).click();
  }

  await page.getByRole("link", { name: "NEXT", exact: true }).click();
  await expect(page).toHaveURL(/\/roadmap$/u);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Kaspa Research & Development",
  );
  const stages = page.getByRole("group", { name: "Filter by stage" });
  for (const [stage, title] of [
    ["Research", "Toward 100 blocks per second"],
    ["Planning", "Payments during network splits"],
    ["Development", "PQAI protocol upgrade"],
    ["Live", "Toccata"],
  ] as const) {
    await stages.getByRole("button", { name: stage }).click();
    await expect(stages.getByRole("button", { name: stage })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "DAGKnight" })).toHaveCount(0);

  await stages.getByRole("button", { name: "Recently updated" }).click();
  await expect(
    page.getByRole("heading", { name: "Payments during network splits" }),
  ).toHaveCount(0);

  await page.getByRole("link", { name: "PQAI protocol upgrade" }).click();
  await expect(page).toHaveURL(/\/roadmap#pqai$/u);
  await page.reload();
  const pqai = page.locator("#pqai");
  await expect(
    pqai.getByRole("heading", { name: "Latest update" }),
  ).toBeVisible();
  await expect(
    pqai.getByRole("link", { name: "End of January 2027" }),
  ).toBeVisible();
  await expect(
    pqai.getByRole("link", { name: "Ori Newman’s PQAI roadmap", exact: true }),
  ).toBeVisible();
  const updateSource = pqai.getByRole("link", { name: "Rusty Kaspa PR #1199" });
  await expect(updateSource).toHaveAttribute(
    "href",
    "https://github.com/kaspanet/rusty-kaspa/pull/1199",
  );
  await expect(updateSource).toBeVisible();

  const story = pqai.locator("details");
  await expect(story).toHaveCount(1);
  const summary = story
    .locator("summary")
    .filter({ hasText: "Simply Put and Why This Matters" });
  const contextSource = story.getByRole("link", {
    name: "Ori Newman’s PQAI roadmap",
  });
  const expandIcon = summary.getByText("+", { exact: true });
  const collapseIcon = summary.getByText("−", { exact: true });
  await expect(story).not.toHaveAttribute("open", "");
  await expect(contextSource).toBeHidden();
  await expect(expandIcon).toBeVisible();

  if (testInfo.project.name === "mobile-chromium") {
    await summary.tap();
  } else {
    const borderColor = () =>
      summary.evaluate((element) => getComputedStyle(element).borderTopColor);
    const restColor = await borderColor();
    await summary.hover();
    await expect.poll(borderColor).not.toBe(restColor);
    await summary.press("Enter");
  }

  await expect(story).toHaveAttribute("open", "");
  await expect(contextSource).toBeVisible();
  await expect(collapseIcon).toBeVisible();
  await expect(updateSource).toBeVisible();
  await summary.click();
  await expect(contextSource).toBeHidden();
  await expect(expandIcon).toBeVisible();
  await expect(updateSource).toBeVisible();
});
