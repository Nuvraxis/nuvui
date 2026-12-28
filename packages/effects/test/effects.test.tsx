import "@nuvui/react/styles.css";
import "../src/styles/index.scss";
import { axe } from "@nuvui/tooling/test/axe";
import { emulateMedia } from "@nuvui/tooling/test/media";
import { renderThemed, themes } from "@nuvui/tooling/test/themed";
import type { ComponentType, CSSProperties, ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import {
  CurtainIntro,
  GlassReveal,
  HorizonWordmark,
  ImageTrail,
  PixelReveal,
  SplitFlap,
  StackIntro,
} from "../src";
import type { ImageEffectOwnProps } from "../src/core/image-effect";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A picture made here, so the tests load nothing: red on the left, blue on
// the right, with a width and a height of its own.
function photo(width = 80, height = 60) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d") as CanvasRenderingContext2D;
  context.fillStyle = "rgb(220, 30, 30)";
  context.fillRect(0, 0, width / 2, height);
  context.fillStyle = "rgb(30, 30, 220)";
  context.fillRect(width / 2, 0, width / 2, height);
  return canvas.toDataURL();
}

// Whether any pixel of a canvas has something on it.
function anythingDrawn(canvas: HTMLCanvasElement) {
  if (canvas.width === 0) return false;
  const context = canvas.getContext("2d") as CanvasRenderingContext2D;
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  for (let index = 3; index < data.length; index += 4) {
    if ((data[index] ?? 0) > 0) return true;
  }
  return false;
}

beforeEach(async () => {
  // WebKit on Linux asks for less motion unless it's told otherwise.
  await emulateMedia({ reducedMotion: "no-preference" });
});

afterEach(async () => {
  await emulateMedia({ reducedMotion: null, forcedColors: null });
});

describe("SplitFlap", () => {
  const cells = () => [...document.querySelectorAll(".nuv-split-flap__cell")];
  // What each cell shows while it rests: the lower half's character.
  const shown = () =>
    cells()
      .map(
        (cell) =>
          cell.querySelector(".nuv-split-flap__half--bottom")?.textContent ??
          "",
      )
      .join("");

  test("a screen reader reads the text as it is, and not the cells", async () => {
    await render(<SplitFlap value="OSLO" />);

    const text = document.querySelector(".nuv-split-flap__text") as Element;
    expect(text.textContent).toBe("OSLO");
    expect(
      document
        .querySelector(".nuv-split-flap__cells")
        ?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(cells()).toHaveLength(4);
    expect(shown()).toBe("OSLO");
  });

  test("the server sends the text on its cells, and no style attribute", () => {
    const html = renderToString(<SplitFlap value="OSLO" length={6} />);

    expect(html).toContain('<span class="nuv-split-flap__text">OSLO</span>');
    expect(html.match(/class="nuv-split-flap__cell"/g)).toHaveLength(6);
    expect(html).not.toMatch(/style="/);
  });

  test("in a box that scrolls, the text for a screen reader stays inside the box", async () => {
    await render(
      <div style={{ inlineSize: 100, overflowX: "auto" }}>
        <SplitFlap value="A LONG DESTINATION" />
      </div>,
    );

    const text = document.querySelector(".nuv-split-flap__text") as Element;
    expect(getComputedStyle(text).position).toBe("absolute");
    expect(
      getComputedStyle(document.querySelector(".nuv-split-flap") as Element)
        .position,
    ).toBe("relative");
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
  });

  test("a cell flips through every character between its old one and its new one", async () => {
    const { rerender } = await render(<SplitFlap value="A" />);
    const seen = new Set<string>();
    const watch = new MutationObserver(() => seen.add(shown()));
    watch.observe(document.querySelector(".nuv-split-flap") as Element, {
      subtree: true,
      childList: true,
      characterData: true,
    });

    await rerender(<SplitFlap value="D" />);
    await expect.poll(shown, { timeout: 3000 }).toBe("D");
    watch.disconnect();

    expect(seen.has("B")).toBe(true);
    expect(seen.has("C")).toBe(true);
    expect(document.querySelector(".nuv-split-flap__flap")).toBeNull();
  });

  test("length fills the row out with spaces, and cuts longer text", async () => {
    const { rerender } = await render(<SplitFlap value="OSLO" length={6} />);
    expect(shown()).toBe("OSLO  ");

    await rerender(<SplitFlap value="VALENCIA" length={6} />);
    await expect.poll(shown, { timeout: 5000 }).toBe("VALENC");
  });

  test("a character that isn't on the cells is shown at once", async () => {
    const { rerender } = await render(<SplitFlap value="A" />);
    await rerender(<SplitFlap value="é" />);

    expect(shown()).toBe("é");
    expect(document.querySelector(".nuv-split-flap__flap")).toBeNull();
  });

  test("for less motion, the new text is shown at once", async () => {
    await emulateMedia({ reducedMotion: "reduce" });
    const { rerender } = await render(<SplitFlap value="A" />);
    await rerender(<SplitFlap value="Z" />);

    await expect.poll(shown).toBe("Z");
    expect(document.querySelector(".nuv-split-flap__flap")).toBeNull();
  });

  test("where the browser forces its colors, each cell has a border", async ({
    skip,
  }) => {
    await emulateMedia({ forcedColors: "active" });
    if (!matchMedia("(forced-colors: active)").matches) {
      skip("this browser doesn't report forced colors");
    }
    await render(<SplitFlap value="A" />);

    const half = document.querySelector(".nuv-split-flap__half") as Element;
    expect(getComputedStyle(half).borderTopStyle).toBe("solid");
  });
});

describe("CurtainIntro", () => {
  const curtain = () =>
    document.querySelector(".nuv-curtain-intro") as HTMLElement | null;
  // Short enough for a test, as a page could set them.
  const quick = {
    "--nuv-curtain-intro-word-duration": "40ms",
    "--nuv-curtain-intro-hold": "0ms",
    "--nuv-curtain-intro-duration": "80ms",
  } as CSSProperties;
  const slow = {
    "--nuv-curtain-intro-word-duration": "5s",
  } as CSSProperties;

  test("covers the window, hidden from screen readers, with its words in turn", async () => {
    await render(<CurtainIntro words={["Hello", "Hej"]} style={slow} />);

    const element = curtain() as HTMLElement;
    expect(element.getAttribute("aria-hidden")).toBe("true");
    expect(getComputedStyle(element).position).toBe("fixed");
    expect(
      [...element.querySelectorAll(".nuv-curtain-intro__word")].map(
        (word) => word.textContent,
      ),
    ).toEqual(["Hello", "Hej"]);
  });

  test("with cover set to parent, it covers the box around it", async () => {
    await render(
      <div style={{ position: "relative", blockSize: 200 }}>
        <CurtainIntro words={["Hello"]} cover="parent" style={slow} />
      </div>,
    );

    expect(getComputedStyle(curtain() as Element).position).toBe("absolute");
  });

  test("the server sends the curtain with its words, and no style attribute", () => {
    const html = renderToString(<CurtainIntro words={["Hello", "Hej"]} />);

    expect(html).toContain("Hello");
    expect(html).toContain('data-count="2"');
    expect(html).not.toMatch(/style="/);
  });

  test("it lifts after its words, and is gone once it has", async () => {
    const onFinish = vi.fn();
    await render(
      <CurtainIntro
        words={["Hello", "Hej"]}
        style={quick}
        onFinish={onFinish}
      />,
    );

    await expect.poll(() => onFinish.mock.calls.length).toBe(1);
    expect(curtain()).toBeNull();
  });

  test("a press lifts it at once", async () => {
    const onFinish = vi.fn();
    await render(
      <CurtainIntro
        words={["Hello"]}
        style={
          { ...slow, "--nuv-curtain-intro-duration": "60ms" } as CSSProperties
        }
        onFinish={onFinish}
      />,
    );

    await page.elementLocator(curtain() as Element).click();
    await expect.poll(() => onFinish.mock.calls.length).toBe(1);
  });

  test("Escape lifts it at once", async () => {
    const onFinish = vi.fn();
    await render(
      <CurtainIntro
        words={["Hello"]}
        style={
          { ...slow, "--nuv-curtain-intro-duration": "60ms" } as CSSProperties
        }
        onFinish={onFinish}
      />,
    );

    await userEvent.keyboard("{Escape}");
    await expect.poll(() => onFinish.mock.calls.length).toBe(1);
  });

  test("for less motion it isn't shown, and it's over at once", async () => {
    await emulateMedia({ reducedMotion: "reduce" });
    const onFinish = vi.fn();
    await render(<CurtainIntro words={["Hello"]} onFinish={onFinish} />);

    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(curtain()).toBeNull();
  });
});

describe("StackIntro", () => {
  const root = () => document.querySelector(".nuv-stack-intro") as HTMLElement;
  const quick = {
    blockSize: 300,
    "--nuv-stack-intro-interval": "20ms",
    "--nuv-stack-intro-land": "30ms",
    "--nuv-stack-intro-hold": "0ms",
    "--nuv-stack-intro-open": "60ms",
  } as CSSProperties;

  test("the photos on the pile are decoration, and the one that opens has its alt", async () => {
    await render(
      <StackIntro
        images={[photo(), photo()]}
        src={photo()}
        alt="A bay at sunset"
        style={quick}
      >
        <h1>Walks along the coast</h1>
      </StackIntro>,
    );

    expect(
      document
        .querySelector(".nuv-stack-intro__pile")
        ?.getAttribute("aria-hidden"),
    ).toBe("true");
    for (const one of document.querySelectorAll(".nuv-stack-intro__photo")) {
      expect(one.getAttribute("alt")).toBe("");
    }
    await expect
      .element(page.getByRole("img", { name: "A bay at sunset" }))
      .toBeInTheDocument();
    await expect
      .element(page.getByRole("heading", { name: "Walks along the coast" }))
      .toBeInTheDocument();
  });

  test("the server sends the photos and what's laid on them, and no style attribute", () => {
    const html = renderToString(
      <StackIntro images={["/a.jpg", "/b.jpg"]} src="/c.jpg" alt="Coast">
        <h1>Walks</h1>
      </StackIntro>,
    );

    expect(html).toContain('alt="Coast"');
    expect(html).toContain("<h1>Walks</h1>");
    expect(html).toContain('data-count="2"');
    expect(html).not.toMatch(/style="/);
  });

  test("it opens, then says so, and stays open", async () => {
    const onFinish = vi.fn();
    await render(
      <StackIntro
        images={[photo(), photo()]}
        src={photo()}
        alt=""
        style={quick}
        onFinish={onFinish}
      />,
    );

    await expect.poll(() => onFinish.mock.calls.length).toBe(1);
    expect(root().dataset.state).toBe("done");
    const cover = document.querySelector(".nuv-stack-intro__cover") as Element;
    expect(getComputedStyle(cover).clipPath).toBe("none");
  });

  test("for less motion it's shown open at once, without the pile", async () => {
    await emulateMedia({ reducedMotion: "reduce" });
    const onFinish = vi.fn();
    await render(
      <StackIntro
        images={[photo()]}
        src={photo()}
        alt=""
        style={{ blockSize: 300 }}
        onFinish={onFinish}
      />,
    );

    expect(onFinish).toHaveBeenCalledTimes(1);
    const pile = document.querySelector(".nuv-stack-intro__pile") as Element;
    expect(getComputedStyle(pile).display).toBe("none");
    const cover = document.querySelector(".nuv-stack-intro__cover") as Element;
    expect(getComputedStyle(cover).animationName).toBe("none");
  });
});

// The two effects drawn over a picture, which work the same way.
const pictures: {
  name: string;
  block: string;
  Component: ComponentType<
    ImageEffectOwnProps & {
      className?: string;
      style?: CSSProperties;
      duration?: number;
    }
  >;
}[] = [
  { name: "PixelReveal", block: "nuv-pixel-reveal", Component: PixelReveal },
  { name: "GlassReveal", block: "nuv-glass-reveal", Component: GlassReveal },
];

describe.each(pictures)("$name", ({ block, Component }) => {
  const root = () => document.querySelector(`.${block}`) as HTMLElement;
  const image = () =>
    document.querySelector(".nuv-image-effect__image") as HTMLImageElement;
  const canvas = () =>
    document.querySelector(".nuv-image-effect__canvas") as HTMLCanvasElement;
  const layer = () =>
    document.querySelector(".nuv-image-effect__layer") as HTMLElement;
  const box = { inlineSize: 320, blockSize: 240 };

  test("the picture is an img with its alt, and the canvas is hidden from screen readers", async () => {
    await render(<Component src={photo()} alt="Two colors" style={box} />);

    await expect
      .element(page.getByRole("img", { name: "Two colors" }))
      .toBeInTheDocument();
    expect(root().classList).toContain("nuv-image-effect");
    expect(layer().getAttribute("aria-hidden")).toBe("true");
  });

  test("the server sends the picture, and no style attribute", () => {
    const view = renderToString(<Component src="/a.jpg" alt="A" />);
    const mount = renderToString(
      <Component src="/a.jpg" alt="A" trigger="mount" />,
    );

    expect(view).toContain('alt="A"');
    expect(view).toContain('data-state="shown"');
    expect(view).not.toContain("<noscript>");
    expect(mount).toContain('data-state="playing"');
    // A page whose script doesn't run shows a copy, which isn't read twice.
    expect(mount).toMatch(
      /<noscript><img class="nuv-image-effect__fallback"[^>]*alt=""/,
    );
    expect(view + mount).not.toMatch(/style="/);
  });

  test("with trigger mount, it draws over the picture, then shows it and says so", async () => {
    const onFinish = vi.fn();
    await render(
      <Component
        src={photo()}
        alt=""
        trigger="mount"
        duration={600}
        style={box}
        onFinish={onFinish}
      />,
    );

    await expect.poll(() => anythingDrawn(canvas())).toBe(true);
    expect(getComputedStyle(image()).opacity).toBe("0");

    await expect
      .poll(() => onFinish.mock.calls.length, { timeout: 3000 })
      .toBe(1);
    expect(root().dataset.state).toBe("shown");
    expect(getComputedStyle(layer()).display).toBe("none");
    expect(getComputedStyle(image()).opacity).toBe("1");
  });

  test("a picture in view as the page opens is shown as it is", async () => {
    await render(<Component src={photo()} alt="" style={box} />);

    await wait(100);
    expect(root().dataset.state).toBe("shown");
    expect(getComputedStyle(image()).opacity).toBe("1");
  });

  test("a picture out of view waits, and plays once it's scrolled to", async () => {
    const onFinish = vi.fn();
    await render(
      <div>
        <div style={{ blockSize: "200vh" }} />
        <Component
          src={photo()}
          alt=""
          duration={300}
          style={box}
          onFinish={onFinish}
        />
      </div>,
    );

    await expect.poll(() => root().dataset.state).toBe("waiting");
    expect(getComputedStyle(image()).opacity).toBe("0");

    root().scrollIntoView();
    await expect
      .poll(() => onFinish.mock.calls.length, { timeout: 3000 })
      .toBe(1);
    expect(root().dataset.state).toBe("shown");
  });

  test("for less motion, the picture is shown at once", async () => {
    await emulateMedia({ reducedMotion: "reduce" });
    const onFinish = vi.fn();
    await render(
      <Component
        src={photo()}
        alt=""
        trigger="mount"
        style={box}
        onFinish={onFinish}
      />,
    );

    expect(root().dataset.state).toBe("shown");
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(getComputedStyle(image()).opacity).toBe("1");
  });

  test("where the browser forces its colors, the picture is shown and nothing is drawn over it", async ({
    skip,
  }) => {
    await emulateMedia({ forcedColors: "active" });
    if (!matchMedia("(forced-colors: active)").matches) {
      skip("this browser doesn't report forced colors");
    }
    await render(
      <Component src={photo()} alt="" trigger="mount" style={box} />,
    );

    expect(getComputedStyle(layer()).display).toBe("none");
    expect(getComputedStyle(image()).opacity).toBe("1");
  });
});

describe("ImageTrail", () => {
  const root = () => document.querySelector(".nuv-image-trail") as HTMLElement;
  const shownPhotos = () =>
    document.querySelectorAll(".nuv-image-trail__image[data-shown]").length;

  function move(x: number, y: number) {
    const box = root().getBoundingClientRect();
    root().dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        pointerType: "mouse",
        clientX: box.left + x,
        clientY: box.top + y,
      }),
    );
  }

  const trail = (spacing?: number) => (
    <ImageTrail
      images={[photo(), photo(), photo()]}
      spacing={spacing}
      style={{ inlineSize: 400, blockSize: 300 }}
    >
      <h1>Places</h1>
    </ImageTrail>
  );

  test("the photos are decoration, under what's laid on the box", async () => {
    await render(trail());

    await expect
      .element(page.getByRole("heading", { name: "Places" }))
      .toBeVisible();
    const layer = document.querySelector(".nuv-image-trail__layer") as Element;
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    for (const one of layer.querySelectorAll("img")) {
      expect(one.getAttribute("alt")).toBe("");
    }
    expect(getComputedStyle(layer).pointerEvents).toBe("none");
  });

  test("the server sends what's laid on it, and no style attribute", () => {
    const html = renderToString(
      <ImageTrail images={["/a.jpg"]}>
        <h1>Places</h1>
      </ImageTrail>,
    );

    expect(html).toContain("<h1>Places</h1>");
    expect(html).not.toMatch(/style="/);
  });

  test("a photo comes each time the pointer has moved far enough", async () => {
    await render(trail(50));

    move(10, 10);
    move(30, 10);
    expect(shownPhotos()).toBe(0);

    move(70, 10);
    expect(shownPhotos()).toBe(1);
    move(130, 10);
    move(190, 10);
    expect(shownPhotos()).toBe(3);

    const first = document.querySelector(
      ".nuv-image-trail__image[data-shown]",
    ) as HTMLElement;
    // The browser writes the calc out its own way, with the pixels last.
    expect(first.style.translate).toMatch(/^calc\([^)]*\b70(\.\d+)?px\)/);
  });

  test("for less motion, no photos come", async () => {
    await emulateMedia({ reducedMotion: "reduce" });
    await render(trail(20));

    move(10, 10);
    move(100, 10);
    move(200, 10);
    expect(shownPhotos()).toBe(0);
  });
});

describe("HorizonWordmark", () => {
  const root = () =>
    document.querySelector(".nuv-horizon-wordmark") as HTMLElement;
  const canvas = () =>
    document.querySelector(
      ".nuv-horizon-wordmark__canvas",
    ) as HTMLCanvasElement;
  const picture = () => canvas().toDataURL();
  const box = { inlineSize: 480 };

  function move(x: number, y: number) {
    const area = root().getBoundingClientRect();
    root().dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        pointerType: "mouse",
        clientX: area.left + x,
        clientY: area.top + y,
      }),
    );
  }

  test("the word is text in the element as says, and the drawing is hidden from screen readers", async () => {
    await render(<HorizonWordmark text="Larkspur" as="h2" style={box} />);

    await expect
      .element(page.getByRole("heading", { level: 2, name: "Larkspur" }))
      .toBeVisible();
    const layer = document.querySelector(
      ".nuv-horizon-wordmark__layer",
    ) as Element;
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    expect(
      document
        .querySelector(".nuv-horizon-wordmark__sun")
        ?.getAttribute("aria-hidden"),
    ).toBe("true");
  });

  test("the server sends the word, and no style attribute", () => {
    const html = renderToString(<HorizonWordmark text="Larkspur" />);

    expect(html).toContain("Larkspur");
    expect(html).not.toMatch(/style="/);
  });

  test("the sun comes up, and follows the pointer", async () => {
    await render(<HorizonWordmark text="Larkspur" style={box} />);
    await expect.poll(() => anythingDrawn(canvas())).toBe(true);
    // Once it has come up, the picture holds.
    await wait(2000);
    const risen = picture();
    await wait(100);
    expect(picture()).toBe(risen);

    move(40, 20);
    await expect.poll(picture).not.toBe(risen);
  });

  test("with interactive off, the pointer moves nothing", async () => {
    await render(
      <HorizonWordmark text="Larkspur" interactive={false} style={box} />,
    );
    await expect.poll(() => anythingDrawn(canvas())).toBe(true);
    await wait(2000);
    const risen = picture();

    move(40, 20);
    await wait(200);
    expect(picture()).toBe(risen);
  });

  test("for less motion, the sun is up at once and stays at its full stop", async () => {
    await emulateMedia({ reducedMotion: "reduce" });
    await render(<HorizonWordmark text="Larkspur" style={box} />);
    await expect.poll(() => anythingDrawn(canvas())).toBe(true);
    // Once the word has been fitted to the box and drawn in its font.
    await wait(300);
    const held = picture();

    move(40, 20);
    await wait(200);
    expect(picture()).toBe(held);
  });

  test("where the browser forces its colors, only the word is shown", async ({
    skip,
  }) => {
    await emulateMedia({ forcedColors: "active" });
    if (!matchMedia("(forced-colors: active)").matches) {
      skip("this browser doesn't report forced colors");
    }
    await render(<HorizonWordmark text="Larkspur" style={box} />);

    const layer = document.querySelector(
      ".nuv-horizon-wordmark__layer",
    ) as Element;
    expect(getComputedStyle(layer).display).toBe("none");
  });
});

describe("accessibility", () => {
  const cases: [string, () => ReactElement][] = [
    ["SplitFlap", () => <SplitFlap value="OSLO" />],
    [
      "PixelReveal",
      () => (
        <PixelReveal src={photo()} alt="Two colors" width={80} height={60} />
      ),
    ],
    [
      "GlassReveal",
      () => (
        <GlassReveal src={photo()} alt="Two colors" width={80} height={60} />
      ),
    ],
    [
      "ImageTrail",
      () => (
        <ImageTrail images={[photo()]}>
          <h1>Places</h1>
        </ImageTrail>
      ),
    ],
    [
      "StackIntro",
      () => (
        <StackIntro images={[photo()]} src={photo()} alt="Two colors">
          <h1>Walks</h1>
        </StackIntro>
      ),
    ],
    ["HorizonWordmark", () => <HorizonWordmark text="Larkspur" as="h1" />],
  ];

  for (const [name, make] of cases) {
    test.for(themes)(`${name} passes axe in %s`, async (theme) => {
      const { container } = await renderThemed(theme, make());
      expect(await axe(container)).toHaveNoViolations();
    });
  }
});
