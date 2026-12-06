import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { drawsMaps, open } from "./helpers";

// The rendered example. The figure around it also holds the example's
// source, where the same words turn up again.
const preview = (page: Page, name: string) =>
  page.locator(`[data-preview="${name}"] > div:first-child`);
const scene = (within: Locator) => within.locator(".nuv-model-scene").first();
const tags = (within: Locator) =>
  within.getByRole("listbox", { name: "Models in the scene" });

async function ready(within: Locator) {
  await expect(scene(within)).toHaveAttribute("data-state", "ready", {
    timeout: 20_000,
  });
  // A frame after the last model, the tags stand over them.
  await expect(within.locator("[data-placed]").first()).toBeVisible();
}

test.describe("3D start page", () => {
  test("lists the scene beside the viewer", async ({ page }) => {
    await open(page, "/docs/3d");
    await expect(
      page
        .locator("article")
        .first()
        .getByRole("link", { name: "ModelScene", exact: true })
        .first(),
    ).toHaveAttribute("href", "/docs/3d/model-scene");
  });
});

test.describe("model scene page", () => {
  test("the scene and each model's tag are named, and it says it can't draw where there's no WebGL", async ({
    page,
  }) => {
    await open(page, "/docs/3d/model-scene");
    const area = preview(page, "model-scene/basic");
    await expect(
      area.getByRole("img", { name: "Reading corner" }),
    ).toBeVisible();
    await expect(tags(area).getByRole("option")).toHaveText([
      "Oak chair",
      "Pine crate",
      "Desk lamp",
      "Vase",
    ]);

    if (await drawsMaps(page)) {
      await ready(area);
      await expect(area.locator("canvas")).toBeVisible();
    } else {
      await expect(area.getByRole("alert")).toHaveText(
        "This browser can't draw 3D models.",
      );
    }
  });

  test.describe("where the browser draws WebGL", () => {
    test.beforeEach(async ({ page }) => {
      await open(page, "/docs/3d/model-scene");
      test.skip(!(await drawsMaps(page)), "this browser has no WebGL here");
    });

    test("every model's tag stands over it, inside the scene", async ({
      page,
    }) => {
      const area = preview(page, "model-scene/basic");
      await area.scrollIntoViewIfNeeded();
      await ready(area);
      await expect(area.locator("[data-placed]")).toHaveCount(4);
      const box = await scene(area).boundingBox();
      if (!box) throw new Error("The scene has no box.");
      for (const option of await tags(area).getByRole("option").all()) {
        const at = await option.boundingBox();
        expect(at?.x).toBeGreaterThanOrEqual(box.x);
        expect((at?.x ?? 0) + (at?.width ?? 0)).toBeLessThanOrEqual(
          box.x + box.width,
        );
      }
    });

    test("a tap or a press on a tag picks its model, and what's picked is said beside it", async ({
      page,
      isMobile,
    }) => {
      const area = preview(page, "model-scene/selected");
      await area.scrollIntoViewIfNeeded();
      await ready(area);
      // It starts on the lamp.
      await expect(area.getByText("Desk lamp, DL-2207, €72")).toBeVisible();

      const chair = tags(area).getByRole("option", { name: "Oak chair" });
      if (isMobile) await chair.tap();
      else await chair.click();
      await expect(chair).toHaveAttribute("aria-selected", "true");
      await expect(area.getByText("Oak chair, OC-1204, €189")).toBeVisible();
    });

    test("the keys go along the tags, Enter picks, and Escape leaves none picked", async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "A phone has no arrow keys.");
      const area = preview(page, "model-scene/selected");
      await area.scrollIntoViewIfNeeded();
      await ready(area);
      // The tags' stop is on the picked model.
      const lamp = tags(area).getByRole("option", { name: "Desk lamp" });
      await lamp.focus();
      await page.keyboard.press("ArrowRight");
      await expect(
        tags(area).getByRole("option", { name: "Vase" }),
      ).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(area.getByText("Vase, VS-0915, €38")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(area.getByText("Nothing picked")).toBeVisible();
    });

    test("the handle shows a model from a button beside the scene", async ({
      page,
    }) => {
      const area = preview(page, "model-scene/selected");
      await area.scrollIntoViewIfNeeded();
      await ready(area);
      const vase = tags(area).getByRole("option", { name: "Vase" });
      const before = await vase.boundingBox();
      await area.getByRole("button", { name: "Show it" }).click();
      // The view moves to the lamp, and the vase's tag moves with it.
      await expect
        .poll(async () => (await vase.boundingBox())?.x)
        .not.toBe(before?.x);
      await area.getByRole("button", { name: "Whole corner" }).click();
      await expect
        .poll(async () => Math.round((await vase.boundingBox())?.x ?? 0))
        .toBe(Math.round(before?.x ?? 0));
    });

    test("models in millimeters stand beside one in meters at their own size", async ({
      page,
    }) => {
      const area = preview(page, "model-scene/units");
      await area.scrollIntoViewIfNeeded();
      await ready(area);
      await expect(area.locator("[data-placed]")).toHaveCount(3);
    });

    test("has no axe violations once the models are shown, and with one picked", async ({
      page,
    }) => {
      const area = preview(page, "model-scene/selected");
      await area.scrollIntoViewIfNeeded();
      await ready(area);
      const results = await new AxeBuilder({ page })
        .include('[data-preview="model-scene/selected"]')
        .analyze();
      expect(results.violations).toEqual([]);
    });
  });
});
