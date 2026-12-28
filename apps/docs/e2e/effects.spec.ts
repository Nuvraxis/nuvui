import { expect, type Locator, type Page, test } from "@playwright/test";
import { open, press } from "./helpers";

// The rendered example. The figure around it also holds the example's
// source, where the same words turn up again.
const preview = (page: Page, name: string) =>
  page.locator(`[data-preview="${name}"] > div:first-child`);

// Whether a canvas has anything on it.
const drawn = (canvas: Locator) =>
  canvas.evaluate((element: HTMLCanvasElement) => {
    const context = element.getContext("2d");
    if (!context || element.width === 0) return false;
    const { data } = context.getImageData(0, 0, element.width, element.height);
    return data.some((value, index) => index % 4 === 3 && value > 0);
  });

test.describe("effect pages", () => {
  test("the departures board flips to the next place, and a screen reader reads it whole", async ({
    page,
    isMobile,
  }) => {
    await open(page, "/docs/effects/split-flap");
    const area = preview(page, "split-flap/basic");
    const text = area.locator(".nuv-split-flap__text");
    await expect(text).toHaveText("LISBON");

    await press(area.getByRole("button", { name: "Next departure" }), isMobile);
    // The text for a screen reader is the new place at once, and the cells
    // flip on their way to it.
    await expect(text).toHaveText("OSLO");
    await expect(area.locator(".nuv-split-flap__flap").first()).toBeAttached();
    await expect(area.locator(".nuv-split-flap__flap")).toHaveCount(0, {
      timeout: 8000,
    });
  });

  for (const name of ["pixel-reveal", "glass-reveal"]) {
    test(`${name} draws over its picture, then shows the picture, and plays again`, async ({
      page,
      isMobile,
    }) => {
      await open(page, `/docs/effects/${name}`);
      const area = preview(page, `${name}/basic`);
      const effect = area.locator(".nuv-image-effect");
      await expect(effect).toHaveAttribute("data-state", "shown", {
        timeout: 8000,
      });
      await expect(area.getByRole("img")).toBeVisible();

      await press(area.getByRole("button", { name: "Play again" }), isMobile);
      await expect(effect).toHaveAttribute("data-state", "playing");
      await expect.poll(() => drawn(area.locator("canvas"))).toBe(true);
      await expect(effect).toHaveAttribute("data-state", "shown", {
        timeout: 8000,
      });
    });
  }

  test("the curtain lifts, and is gone, in its box", async ({
    page,
    isMobile,
  }) => {
    await open(page, "/docs/effects/curtain-intro");
    const area = preview(page, "curtain-intro/basic");
    await press(area.getByRole("button", { name: "Play again" }), isMobile);
    const curtain = area.locator(".nuv-curtain-intro");
    await expect(curtain).toBeAttached();
    await expect(curtain).toHaveCSS("position", "absolute");

    await expect(curtain).toHaveCount(0, { timeout: 8000 });
    await expect(area.getByRole("heading")).toBeVisible();
  });

  test("a press on the curtain lifts it at once", async ({
    page,
    isMobile,
  }) => {
    await open(page, "/docs/effects/curtain-intro");
    const area = preview(page, "curtain-intro/basic");
    await press(area.getByRole("button", { name: "Play again" }), isMobile);
    const curtain = area.locator(".nuv-curtain-intro");
    await expect(curtain).toBeAttached();

    await press(curtain, isMobile);
    // Lifting takes 900ms. Five words would have taken more than two
    // seconds before it started.
    await expect(curtain).toHaveCount(0, { timeout: 1800 });
  });

  test("the pile of photos opens out, with the headline over it", async ({
    page,
    isMobile,
  }) => {
    await open(page, "/docs/effects/stack-intro");
    const area = preview(page, "stack-intro/basic");
    await press(area.getByRole("button", { name: "Play again" }), isMobile);
    const stack = area.locator(".nuv-stack-intro");
    await expect(stack).toHaveAttribute("data-state", "playing");

    await expect(stack).toHaveAttribute("data-state", "done", {
      timeout: 8000,
    });
    await expect(stack.locator(".nuv-stack-intro__cover")).toHaveCSS(
      "clip-path",
      "none",
    );
    await expect(
      area.getByRole("heading", { name: "Walks along the coast" }),
    ).toBeVisible();
  });

  test("photos follow the pointer over the box", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer to move");
    await open(page, "/docs/effects/image-trail");
    const area = preview(page, "image-trail/basic");
    const box = area.locator(".nuv-image-trail");
    const bounds = await box.boundingBox();
    if (!bounds) throw new Error("The trail has no box.");

    for (let step = 0; step <= 8; step += 1) {
      await page.mouse.move(
        bounds.x + 40 + step * 50,
        bounds.y + bounds.height / 2,
      );
    }
    await expect
      .poll(() => box.locator(".nuv-image-trail__image[data-shown]").count())
      .toBeGreaterThan(2);
  });

  test("the sun comes up over the word, which is text in the page", async ({
    page,
  }) => {
    await open(page, "/docs/effects/horizon-wordmark");
    const area = preview(page, "horizon-wordmark/basic");
    await expect(area.getByText("Larkspur", { exact: true })).toBeVisible();
    await expect.poll(() => drawn(area.locator("canvas"))).toBe(true);
  });

  test("for less motion, a picture is shown as it is and the curtain isn't shown", async ({
    page,
    isMobile,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/docs/effects/pixel-reveal");
    const area = preview(page, "pixel-reveal/basic");
    await press(area.getByRole("button", { name: "Play again" }), isMobile);
    await expect(area.locator(".nuv-image-effect")).toHaveAttribute(
      "data-state",
      "shown",
    );

    await open(page, "/docs/effects/curtain-intro");
    const curtain = preview(page, "curtain-intro/basic");
    await press(curtain.getByRole("button", { name: "Play again" }), isMobile);
    await expect(curtain.locator(".nuv-curtain-intro")).toHaveCount(0);
  });
});
