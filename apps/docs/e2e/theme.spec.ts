import { presetTheme, toHex } from "@nuvui/theme";
import { expect, type Page, test } from "@playwright/test";
import { open, rootStyle } from "./helpers";

function previewButtonColor(page: Page) {
  return page
    .locator('[data-preview="button/basic"] .nuv-button')
    .evaluate((element) => getComputedStyle(element).backgroundColor);
}

test("the site follows the visitor's system theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await open(page, "/docs/components/button");

  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(html).toHaveClass(/dark/);
  expect(await rootStyle(page, "--color-background")).toBe(
    await rootStyle(page, "--color-gray-950"),
  );
});

test("the theme toggle switches the page and the components together", async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await open(page, "/docs/components/button");

  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "light");
  const lightButton = await previewButtonColor(page);

  // On a phone the toggle is inside the navigation drawer.
  if (isMobile) {
    await page.getByRole("button", { name: "Open Sidebar" }).first().click();
  }
  await page.getByRole("button", { name: "Toggle Theme" }).first().click();

  // Fumadocs styles itself off the class. The library reads data-theme.
  await expect(html).toHaveClass(/dark/);
  await expect(html).toHaveAttribute("data-theme", "dark");
  expect(await previewButtonColor(page)).not.toBe(lightButton);
});

// The frame around the docs is in the website's theme, written out in
// app/global.css. The previews keep the library's default.
for (const mode of ["light", "dark"] as const) {
  test(`the docs' frame is the blueprint preset in ${mode}`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: mode });
    await open(page, "/docs/components/button");
    const theme = presetTheme("blueprint")[mode];
    const pairs = [
      ["--color-fd-background", "--color-background"],
      ["--color-fd-foreground", "--color-foreground"],
      ["--color-fd-card", "--color-surface"],
      ["--color-fd-muted", "--color-muted"],
      ["--color-fd-muted-foreground", "--color-muted-foreground"],
      ["--color-fd-border", "--color-border"],
      ["--color-fd-primary", "--color-primary"],
      ["--color-fd-primary-foreground", "--color-primary-foreground"],
      ["--color-fd-ring", "--color-ring"],
    ] as const;

    for (const [docs, token] of pairs) {
      expect(toHex(await rootStyle(page, docs)), docs).toBe(
        toHex(theme[token]),
      );
    }
    // The page under the previews isn't the preset: the library's default.
    expect(await rootStyle(page, "--color-primary")).toBe(
      await rootStyle(
        page,
        mode === "light" ? "--color-blue-600" : "--color-blue-400",
      ),
    );
  });
}
