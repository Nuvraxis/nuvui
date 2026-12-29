import "@nuvui/react/styles.css";
import "../src/styles/index.scss";
import { emulateMedia } from "@nuvui/tooling/test/media";
import { beforeEach, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { HorizonWordmark, ImageTrail } from "../src";

// This file runs in a browser context of its own, one that reports a touch
// screen, at the width of a phone.

beforeEach(async () => {
  // WebKit on Linux asks for less motion unless it's told otherwise.
  await emulateMedia({ reducedMotion: "no-preference" });
});

const size = { inlineSize: 390, blockSize: 600 };

function tap(element: Element, x: number, y: number) {
  const box = element.getBoundingClientRect();
  element.dispatchEvent(
    new PointerEvent("pointerdown", {
      bubbles: true,
      pointerType: "touch",
      isPrimary: true,
      clientX: box.left + x,
      clientY: box.top + y,
    }),
  );
}

test("the photo trail leaves scrolling and zooming to the browser", async () => {
  await render(
    <ImageTrail
      images={["data:image/gif;base64,R0lGODlhAQABAAAAACw="]}
      style={size}
    />,
  );

  const root = document.querySelector(".nuv-image-trail") as Element;
  expect(getComputedStyle(root).touchAction).toBe("auto");
});

test("a tap puts a photo down where the finger is", async () => {
  await render(
    <ImageTrail
      images={["data:image/gif;base64,R0lGODlhAQABAAAAACw="]}
      style={size}
    />,
  );
  const root = document.querySelector(".nuv-image-trail") as Element;
  tap(root, 120, 200);

  const photo = document.querySelector(
    ".nuv-image-trail__image[data-shown]",
  ) as HTMLElement;
  expect(photo).not.toBeNull();
  expect(photo.style.translate).toMatch(/^calc\([^)]*\b120(\.\d+)?px\)/);
});

test("a tap on the wordmark moves the sun, and the page still scrolls", async () => {
  await render(<HorizonWordmark text="Larkspur" style={{ inlineSize: 390 }} />);
  const root = document.querySelector(".nuv-horizon-wordmark") as Element;
  const canvas = root.querySelector("canvas") as HTMLCanvasElement;
  expect(getComputedStyle(root).touchAction).toBe("auto");

  // Once the sun has come up, the picture holds until the tap.
  await new Promise((resolve) => setTimeout(resolve, 2000));
  const before = canvas.toDataURL();
  tap(root, 40, 20);

  await expect.poll(() => canvas.toDataURL()).not.toBe(before);
});
