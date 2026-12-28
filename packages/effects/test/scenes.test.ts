import { describe, expect, test } from "vitest";
import { glassScene } from "../src/components/glass-reveal/glass-scene";
import { pixelScene } from "../src/components/pixel-reveal/pixel-scene";
import { cover } from "../src/core/fit";
import type { CanvasSize, ImageScene } from "../src/core/image-effect";
import { seeded, shuffled } from "../src/core/random";

// Each scene on a canvas of its own, without the component around it, so
// what it draws can be read back.

const size: CanvasSize = { width: 128, height: 96, ratio: 1 };

// A picture with something different in every part of it: a gradient
// across, and another down.
async function picture() {
  const source = document.createElement("canvas");
  source.width = size.width;
  source.height = size.height;
  const context = source.getContext("2d") as CanvasRenderingContext2D;
  for (let x = 0; x < size.width; x += 1) {
    for (let y = 0; y < size.height; y += 4) {
      context.fillStyle = `rgb(${x * 2}, ${y * 2}, 120)`;
      context.fillRect(x, y, 1, 4);
    }
  }
  const image = new Image();
  image.src = source.toDataURL();
  await image.decode();
  return image;
}

async function drawn(scene: ImageScene, progress: number) {
  const image = await picture();
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext("2d") as CanvasRenderingContext2D;
  scene.theme?.(() => "rgb(255, 255, 255)");
  scene.prepare(image, cover(size, size), size);
  scene.draw(context, progress);
  return context.getImageData(0, 0, size.width, size.height).data;
}

async function plain() {
  const image = await picture();
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext("2d") as CanvasRenderingContext2D;
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, size.width, size.height).data;
}

// How far apart two pictures are, on average, for each channel of each
// pixel.
function difference(a: Uint8ClampedArray, b: Uint8ClampedArray) {
  let total = 0;
  for (let index = 0; index < a.length; index += 1) {
    total += Math.abs((a[index] ?? 0) - (b[index] ?? 0));
  }
  return total / a.length;
}

const pixel = (data: Uint8ClampedArray, x: number, y: number) => {
  const at = (y * size.width + x) * 4;
  return [data[at], data[at + 1], data[at + 2]].join();
};

describe("pixelScene", () => {
  test("starts as blocks, each of one color", async () => {
    const data = await drawn(pixelScene({ steps: 5 }), 0);

    // Blocks 32 pixels wide: every pixel of one is the same.
    for (const [left, top] of [
      [0, 0],
      [32, 32],
      [96, 64],
    ] as const) {
      const first = pixel(data, left, top);
      for (const [x, y] of [
        [left + 31, top],
        [left, top + 31],
        [left + 17, top + 9],
      ] as const) {
        expect(pixel(data, x, y)).toBe(first);
      }
    }
    // And blocks next to each other are different colors.
    expect(pixel(data, 0, 0)).not.toBe(pixel(data, 32, 0));
  });

  test("ends as the picture", async () => {
    const data = await drawn(pixelScene({ steps: 5 }), 1);

    expect(difference(data, await plain())).toBeLessThan(2);
  });

  test("is nearer the picture the further it is through", async () => {
    const target = await plain();
    const early = difference(
      await drawn(pixelScene({ steps: 5 }), 0.2),
      target,
    );
    const late = difference(await drawn(pixelScene({ steps: 5 }), 0.8), target);

    expect(late).toBeLessThan(early);
  });
});

describe("glassScene", () => {
  test("bends the picture at the start", async () => {
    const data = await drawn(glassScene({ columns: 4 }), 0);

    expect(difference(data, await plain())).toBeGreaterThan(5);
  });

  test("ends as the picture", async () => {
    const data = await drawn(glassScene({ columns: 4 }), 1);

    expect(difference(data, await plain())).toBeLessThan(2);
  });

  test("clears from the middle first", async () => {
    const data = await drawn(glassScene({ columns: 8 }), 0.55);
    const target = await plain();
    const middle = pixel(data, 64, 48) === pixel(target, 64, 48);
    const corner = pixel(data, 2, 2) === pixel(target, 2, 2);

    expect(middle).toBe(true);
    expect(corner).toBe(false);
  });
});

describe("cover", () => {
  test("cuts the sides off a wide picture in a square box, and keeps the middle", () => {
    expect(
      cover({ width: 200, height: 100 }, { width: 50, height: 50 }),
    ).toEqual({ x: 50, y: 0, width: 100, height: 100 });
  });

  test("cuts the top and bottom off a tall picture in a wide box", () => {
    expect(
      cover({ width: 100, height: 200 }, { width: 100, height: 50 }),
    ).toEqual({ x: 0, y: 75, width: 100, height: 50 });
  });
});

describe("seeded", () => {
  test("gives the same numbers for the same seed, between 0 and 1", () => {
    const a = seeded(4);
    const b = seeded(4);
    const numbers = Array.from({ length: 50 }, () => a());

    expect(numbers).toEqual(Array.from({ length: 50 }, () => b()));
    expect(numbers.every((n) => n >= 0 && n < 1)).toBe(true);
  });

  test("shuffles every number in once", () => {
    const order = shuffled(40, seeded(9));

    expect([...order].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 40 }, (_, index) => index),
    );
    expect(order).not.toEqual([...order].sort((a, b) => a - b));
  });
});
