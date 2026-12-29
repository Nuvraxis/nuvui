import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { createTheme, presetNames, presets } from "@nuvui/theme";
import { expect, type Locator, test } from "@playwright/test";
import { open, rootStyle, sameColor } from "./helpers";

const library = path.join(import.meta.dirname, "..", "..", "..", "packages/ui");

function style(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name).trim(),
    property,
  );
}

test.describe("theming page", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await open(page, "/docs/theming");
  });

  test("the reference lists every token the package ships", async ({
    page,
  }) => {
    const css = readFileSync(path.join(library, "dist/tokens.css"), "utf8");
    const names = [...new Set(css.match(/--[\w-]+(?=\s*:)/g))];
    expect(names.length).toBeGreaterThan(100);

    // Most are printed in a table. The color scales are swatches, which
    // carry the token name in an attribute.
    const article = page.locator("article");
    const printed = await article.innerText();
    const swatches = await article
      .locator("[data-token]")
      .evaluateAll((items) =>
        items.map((item) => item.getAttribute("data-token")),
      );

    const missing = names.filter(
      (name) => !printed.includes(name) && !swatches.includes(name),
    );
    expect(missing).toEqual([]);
  });

  test("a token set on a section changes the components inside it only", async ({
    page,
  }) => {
    const preview = page.locator('[data-preview="theming/scope"]');
    const outside = preview.getByRole("button", { name: "Outside" });
    const inside = preview.getByRole("button", { name: "Inside .checkout" });

    expect(await style(inside, "background-color")).not.toBe(
      await style(outside, "background-color"),
    );
    expect(await style(outside, "border-radius")).toBe("6px");
    expect(await style(inside, "border-radius")).not.toBe("6px");
  });

  // The page tells people to override the semantic token on a section, not
  // the raw color behind it. This is the reason.
  test("a raw color set on a section doesn't reach the semantic token", async ({
    page,
  }) => {
    const preview = page.locator('[data-preview="theming/scope"]');
    const outside = preview.getByRole("button", { name: "Outside" });
    const wrapper = outside.locator("..");
    const before = await style(outside, "background-color");

    await wrapper.evaluate((element) =>
      element.style.setProperty("--color-blue-600", "rgb(255, 0, 0)"),
    );
    expect(await style(outside, "background-color")).toBe(before);

    await wrapper.evaluate((element) =>
      element.style.setProperty("--color-primary", "rgb(255, 0, 0)"),
    );
    expect(await style(outside, "background-color")).toBe("rgb(255, 0, 0)");
  });

  test("a dark section stays dark on a light page, its select list included", async ({
    page,
    isMobile,
  }) => {
    const preview = page.locator('[data-preview="theming/subtree"]');
    const section = preview.locator('[data-theme="dark"]');

    expect(await style(section, "background-color")).not.toBe(
      await style(page.locator("body"), "background-color"),
    );
    expect(await style(section, "--color-surface")).toBe(
      await rootStyle(page, "--color-gray-900"),
    );
    expect(await rootStyle(page, "--color-surface")).toBe(
      await rootStyle(page, "--color-white"),
    );

    const trigger = section.getByRole("combobox", { name: "Density" });
    await (isMobile ? trigger.tap() : trigger.click());

    // `container` puts the list inside the section. Left at the end of
    // <body> it would be white.
    const list = section.getByRole("listbox");
    await expect(list).toBeVisible();
    expect(await style(list, "--color-surface")).toBe(
      await rootStyle(page, "--color-gray-900"),
    );
  });
});

test.describe("scss page", () => {
  test("the example is styled by the stylesheet printed above it", async ({
    page,
    isMobile,
    browserName,
  }) => {
    await open(page, "/docs/scss");
    const preview = page.locator('[data-preview="scss/notice"]');
    const notice = preview.locator(".billing-notice");
    const link = preview.getByRole("link", { name: "Update card" });

    // The source on the page is the file that was compiled.
    await expect(preview).toContainText('@use "@nuvui/react/scss/mixins"');

    // breakpoint("sm"): one column on the phone, two from 40rem.
    const columns = (await style(notice, "grid-template-columns")).split(" ");
    expect(columns).toHaveLength(isMobile ? 1 : 2);

    // touch-target
    const box = await link.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.width).toBeGreaterThanOrEqual(44);

    // focus-ring, which only shows for keyboard focus.
    // Away and back with the keyboard, so the focus is keyboard focus.
    // Safari leaves links out of the Tab order unless a setting is changed.
    // There the link is focused from script, which every browser shows a
    // ring for when the pointer hasn't been used.
    await link.focus();
    if (browserName !== "webkit") {
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
    }
    await expect(link).toBeFocused();
    expect(await style(link, "outline-style")).toBe("solid");
    expect(await style(link, "outline-width")).toBe("2px");
  });

  test("the table lists every mixin in the shipped file", async ({ page }) => {
    await open(page, "/docs/scss");
    const scss = readFileSync(
      path.join(library, "dist/scss/styles/_mixins.scss"),
      "utf8",
    );
    const mixins = [...scss.matchAll(/^@mixin\s+([\w-]+)/gm)].map(
      ([, name]) => name,
    );
    expect(mixins.length).toBeGreaterThan(5);

    const table = page.getByRole("region", { name: "Mixins" });
    for (const name of mixins) {
      await expect(
        table.getByRole("rowheader", { name: new RegExp(`^${name}(\\(|$)`) }),
      ).toBeVisible();
    }
  });
});

test.describe("tailwind page", () => {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`the semantic colors work as utilities in ${colorScheme}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await open(page, "/docs/tailwind");
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        colorScheme,
      );

      const card = page.locator('[data-preview="tailwind/tokens"] .bg-surface');
      const badge = card.getByText("Current");
      const button = page
        .locator('[data-preview="tailwind/utilities"]')
        .getByRole("button", { name: "As it comes" });

      // bg-primary and a primary Button read the same token.
      expect(await style(badge, "background-color")).toBe(
        await style(button, "background-color"),
      );
      expect(await style(badge, "color")).toBe(await style(button, "color"));
      // bg-surface
      expect(await style(card, "background-color")).not.toBe(
        "rgba(0, 0, 0, 0)",
      );
    });
  }

  test("a utility class wins over the component's own styles", async ({
    page,
  }) => {
    await open(page, "/docs/tailwind");
    const preview = page.locator('[data-preview="tailwind/utilities"]');
    const plain = preview.getByRole("button", { name: "As it comes" });
    const rounded = preview.getByRole("button", { name: "With two utilities" });

    expect(await style(plain, "border-radius")).toBe("6px");
    expect(await style(plain, "padding-left")).toBe("16px");
    // rounded-full is an enormous radius, not a percentage.
    expect(
      Number.parseFloat(await style(rounded, "border-radius")),
    ).toBeGreaterThan(1000);
    expect(await style(rounded, "padding-left")).toBe("32px");
  });
});

test.describe("changelog page", () => {
  test("shows the released versions, or says there are none yet", async ({
    page,
  }) => {
    await open(page, "/docs/changelog");
    const article = page.locator("article");

    // Changesets writes this file the first time a version is cut.
    const changelog = path.join(library, "CHANGELOG.md");
    const released =
      existsSync(changelog) && /^## /m.test(readFileSync(changelog, "utf8"));

    if (released) {
      await expect(
        article.getByRole("heading", { level: 2, name: /^\d+\.\d+\.\d+/ }),
      ).not.toHaveCount(0);
      await expect(article).not.toContainText("has been published yet");
    } else {
      await expect(article).toContainText(
        "No version of @nuvui/react has been published yet.",
      );
    }
  });

  test("lists the changes waiting for a release", async ({ page }) => {
    // Every changeset that gives a bump to a package that's published. One
    // for an add-on alone counts as well. What's published is read from the
    // packages themselves, so a new one is counted the day it's added.
    const packages = path.join(library, "..");
    const published = readdirSync(packages)
      .map((folder) => path.join(packages, folder, "package.json"))
      .filter((file) => existsSync(file))
      .map(
        (file) =>
          JSON.parse(readFileSync(file, "utf8")) as {
            name: string;
            private?: boolean;
          },
      )
      .filter((pkg) => pkg.private !== true)
      .map((pkg) => pkg.name);
    // The core and the add-ons, eleven when this was written.
    expect(published).toContain("@nuvui/react");
    expect(published).toContain("@nuvui/icons");
    const dir = path.join(packages, "..", ".changeset");
    const bumped = new RegExp(
      `^["']?(${published.join("|")})["']?:\\s*(major|minor|patch)\\s*$`,
      "m",
    );
    const notes = readdirSync(dir)
      .filter((name) => name.endsWith(".md") && name !== "README.md")
      .filter((name) =>
        bumped.test(readFileSync(path.join(dir, name), "utf8")),
      );
    test.skip(notes.length === 0, "nothing is waiting for a release");

    await open(page, "/docs/changelog");
    const article = page.locator("article");

    // The heading comes from a component, so its entry in the table of
    // contents is added by hand. The id is what that entry links to.
    const heading = article.getByRole("heading", {
      level: 2,
      name: "Not released yet",
    });
    await expect(heading).toBeVisible();
    await expect(heading).toHaveAttribute("id", "not-released-yet");
    await expect(article.locator("[data-pending] > ul > li")).toHaveCount(
      notes.length,
    );
  });
});

test.describe("presets on the theming page", () => {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`each preset section has its own colors and shape in ${colorScheme}`, async ({
      page,
      isMobile,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await open(page, "/docs/theming");
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        colorScheme,
      );
      const preview = page.locator('[data-preview="theming/presets"]');

      for (const name of presetNames) {
        const theme = createTheme(presets[name]);
        const section = preview.locator(`[data-preset="${name}"]`);
        const save = section.getByRole("button", { name: "Save" });

        expect(
          await sameColor(
            page,
            await style(save, "background-color"),
            theme[colorScheme]["--color-primary"],
          ),
          `${name}: the button`,
        ).toBe(true);
        expect(
          await sameColor(
            page,
            await style(section, "background-color"),
            theme[colorScheme]["--color-background"],
          ),
          `${name}: the section`,
        ).toBe(true);

        const radius = Number.parseFloat(theme.shape["--radius-md"] ?? "") * 16;
        expect(await style(save, "border-top-left-radius"), name).toBe(
          `${radius}px`,
        );

        // A touch screen keeps 44 pixels whatever the preset's density.
        const height =
          Number.parseFloat(theme.shape["--nuv-control-height-md"] ?? "") * 16;
        const box = await save.boundingBox();
        expect(box?.height, name).toBe(isMobile ? 44 : height);
      }
    });
  }

  test("the page outside the sections keeps the default theme", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await open(page, "/docs/theming");

    expect(await rootStyle(page, "--color-primary")).toBe(
      await rootStyle(page, "--color-blue-600"),
    );
  });

  test("the table lists every preset the package ships", async ({ page }) => {
    await open(page, "/docs/theming");
    const themes = readdirSync(path.join(library, "dist/themes")).map((file) =>
      file.replace(/\.css$/, ""),
    );

    expect(themes.sort()).toEqual([...presetNames].sort());
    for (const name of themes) {
      await expect(page.locator(`[data-preset-row="${name}"]`)).toBeVisible();
    }
  });
});

test.describe("density on the theming page", () => {
  test("each level sets the height of a medium button with a mouse", async ({
    page,
    isMobile,
  }) => {
    await open(page, "/docs/theming");
    const preview = page.locator('[data-preview="theming/density"]');

    for (const [density, height] of [
      ["compact", 36],
      ["default", 40],
      ["comfortable", 44],
    ] as const) {
      const button = preview
        .locator(`[data-density="${density}"]`)
        .getByRole("button", { name: "Medium" });
      const box = await button.boundingBox();

      expect(box?.height, density).toBe(isMobile ? 44 : height);
    }
  });
});

// A table in a page is in a box that scrolls sideways when the table is
// wider than the screen. Whether that happens on a phone depends on the
// fonts, so this makes the screen narrow enough that it always does.
test.describe("a wide table on a narrow screen", () => {
  test.use({ viewport: { width: 300, height: 700 } });

  test("can be scrolled from the keyboard, and one that fits adds no tab stop", async ({
    page,
  }) => {
    await open(page, "/docs/right-to-left");
    const boxes = page.getByRole("group", { name: "Table" });
    await expect(boxes.first()).toHaveAttribute("tabindex", "0");
    const box = boxes.first();

    await box.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect
      .poll(() => box.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0);

    // The page itself still doesn't scroll sideways.
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);

    const results = await new AxeBuilder({ page })
      .withRules(["scrollable-region-focusable"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test("a table that fits its page is not a tab stop", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "On a phone most tables don't fit.");
  await open(page, "/docs/right-to-left");

  await expect(page.locator("table").first()).toBeVisible();
  await expect(page.getByRole("group", { name: "Table" })).toHaveCount(0);
});

test.describe("translation page", () => {
  test("has every default the components' comments say to translate", async ({
    page,
  }) => {
    // A prop whose comment says "Translate it" has text that reaches a
    // person. Its default has to be on the page that lists them all.
    const components = path.join(library, "src/components");
    const defaults = new Set<string>();
    for (const folder of readdirSync(components)) {
      const file = path.join(components, folder, `${folder}.tsx`);
      if (!existsSync(file)) continue;
      const source = readFileSync(file, "utf8");
      for (const [comment] of source.matchAll(/\/\*\*[\s\S]*?\*\//g)) {
        if (!comment.includes("Translate")) continue;
        const text = comment.match(/@default "([^"]+)"/)?.[1];
        if (text) defaults.add(text);
      }
    }
    expect(defaults.size).toBeGreaterThan(10);

    await open(page, "/docs/translation");
    // A row's default is drawn when the row is opened, so every row is.
    const article = page.locator("article").first();
    const closed = article.locator(
      '[id^="type-table-"] > button[aria-expanded="false"]',
    );
    const rows = await closed.count();
    expect(rows).toBeGreaterThan(20);
    await closed.evaluateAll((buttons) => {
      for (const button of buttons) (button as HTMLButtonElement).click();
    });
    await expect(closed).toHaveCount(0);
    const content = await article.innerText();
    for (const text of defaults) {
      expect(content, text).toContain(text);
    }
  });

  test("has the data table's labels, and the dates' own strings", async ({
    page,
  }) => {
    await open(page, "/docs/translation");
    const article = page.locator("article").first();
    for (const name of ["clearFilters", "rowsPerPage", "calendarLabel"]) {
      // A row's id ends in the prop it's for.
      await expect(article.locator(`[id$="-${name}"]`)).toHaveCount(1);
    }
  });
});

test.describe("support policy page", () => {
  test("says what the packages themselves declare", async ({ page }) => {
    const packages = path.join(library, "..");
    const manifest = (name: string) =>
      JSON.parse(
        readFileSync(path.join(packages, name, "package.json"), "utf8"),
      );

    await open(page, "/docs/support");
    const article = page.locator("article").first();
    await expect(article).toContainText(manifest("ui").peerDependencies.react);

    // Each row of the Node table is the package's own `engines`.
    for (const [folder, name] of [
      ["ui", "@nuvui/react"],
      ["date-picker", "@nuvui/date-picker"],
      ["charts", "@nuvui/charts"],
      ["table", "@nuvui/table"],
      ["barcodes", "@nuvui/barcodes"],
      ["chat", "@nuvui/chat"],
      ["kanban", "@nuvui/kanban"],
      ["editor", "@nuvui/editor"],
      ["emoji", "@nuvui/emoji"],
      ["map", "@nuvui/map"],
      ["flow", "@nuvui/flow"],
      ["media", "@nuvui/media"],
      ["backgrounds", "@nuvui/backgrounds"],
      ["effects", "@nuvui/effects"],
      ["3d", "@nuvui/3d"],
      ["scheduler", "@nuvui/scheduler"],
      ["org-chart", "@nuvui/org-chart"],
      ["icons", "@nuvui/icons"],
    ] as const) {
      const oldest = manifest(folder).engines.node.replace(">=", "");
      await expect(
        article.getByRole("row").filter({ hasText: name }),
      ).toContainText(`${oldest} or newer`);
    }
  });
});

test.describe("the notice that a package isn't published", () => {
  // Each package's start page has it until the package has a version, and
  // not after. The version is the one in the repository.
  for (const [folder, name, address] of [
    ["ui", "@nuvui/react", "/docs"],
    ["date-picker", "@nuvui/date-picker", "/docs/date-picker"],
    ["table", "@nuvui/table", "/docs/table"],
    ["charts", "@nuvui/charts", "/docs/charts"],
    ["barcodes", "@nuvui/barcodes", "/docs/barcodes"],
    ["chat", "@nuvui/chat", "/docs/chat"],
    ["kanban", "@nuvui/kanban", "/docs/kanban"],
    ["editor", "@nuvui/editor", "/docs/editor"],
    ["emoji", "@nuvui/emoji", "/docs/emoji"],
    ["map", "@nuvui/map", "/docs/map"],
    ["flow", "@nuvui/flow", "/docs/flow"],
    ["media", "@nuvui/media", "/docs/media"],
    ["backgrounds", "@nuvui/backgrounds", "/docs/backgrounds"],
    ["effects", "@nuvui/effects", "/docs/effects"],
    ["3d", "@nuvui/3d", "/docs/3d"],
    ["scheduler", "@nuvui/scheduler", "/docs/scheduler"],
    ["org-chart", "@nuvui/org-chart", "/docs/org-chart"],
    ["icons", "@nuvui/icons", "/docs/icons"],
  ] as const) {
    test(`is on ${address} only while ${name} has never been released`, async ({
      page,
    }) => {
      const { version } = JSON.parse(
        readFileSync(path.join(library, "..", folder, "package.json"), "utf8"),
      );
      await open(page, address);
      const notice = page
        .locator("article")
        .first()
        .getByText(`${name} isn't on the registry yet`);

      if (version === "0.0.0") await expect(notice).toBeVisible();
      else await expect(notice).toHaveCount(0);
      // The command is there either way.
      await expect(
        page.locator("article").first().getByText(`pnpm add ${name}`).first(),
      ).toBeVisible();
    });
  }
});

test.describe("telemetry", () => {
  // The site is built with a collector to send to only when it's asked
  // for, with NEXT_PUBLIC_OTLP_ENDPOINT. These tests are for the build
  // nobody asked: the one on your machine, and the one CI tests.
  test.skip(
    Boolean(process.env.NEXT_PUBLIC_OTLP_ENDPOINT),
    "the site was built to send its numbers somewhere",
  );

  test("sends nothing from a build that wasn't given a collector", async ({
    page,
  }) => {
    const sent: string[] = [];
    page.on("request", (request) => {
      if (request.method() !== "GET" && request.method() !== "HEAD") {
        sent.push(`${request.method()} ${request.url()}`);
      }
    });

    await open(page, "/docs");
    // A move inside the app, which is the other thing that's measured.
    await page.goto("/docs/forms", { waitUntil: "networkidle" });
    await page.goBack({ waitUntil: "networkidle" });
    // What's left is sent when the page is hidden.
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", {
        value: "hidden",
        configurable: true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(sent).toEqual([]);
  });
});
