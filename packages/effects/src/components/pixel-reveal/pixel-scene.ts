import type { Crop } from "../../core/fit";
import type { CanvasSize, ImageScene } from "../../core/image-effect";
import { seeded, shuffled } from "../../core/random";

export interface PixelSceneOptions {
  /** How many times the blocks split: 6 starts at blocks 64 pixels wide. */
  steps: number;
  seed?: number;
}

interface Level {
  /** The picture at one pixel a block. */
  canvas: HTMLCanvasElement;
  columns: number;
  rows: number;
  /** How wide a block is, in CSS pixels. */
  block: number;
}

function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  return canvas;
}

const context2d = (canvas: HTMLCanvasElement) =>
  canvas.getContext("2d") as CanvasRenderingContext2D;

/**
 * A picture that starts as a few large blocks, each the color of the part
 * of the picture under it. Block by block, in no order, each splits into
 * four, and those split again, until the blocks are as small as a pixel.
 */
export function pixelScene({ steps, seed = 7 }: PixelSceneOptions): ImageScene {
  const count = Math.max(1, Math.round(steps));
  // From the largest blocks to the smallest.
  let levels: Level[] = [];
  // Which blocks of the next level have come in, one pixel each.
  let mask = canvasOf(1, 1);
  let next = canvasOf(1, 1);
  let maskLevel = -1;
  let revealed = 0;
  let orders: number[][] = [];

  function prepare(image: HTMLImageElement, crop: Crop, size: CanvasSize) {
    const random = seeded(seed);
    const built: Level[] = [];
    // The finest level first, then each coarser one from the one before at
    // half the size, which averages each block of four into one.
    let source: CanvasImageSource = image;
    let from: Crop = crop;
    for (let level = 0; level <= count; level += 1) {
      const block = 2 ** level;
      const width = size.width / block;
      const height = size.height / block;
      const columns = Math.ceil(width);
      const rows = Math.ceil(height);
      const canvas = canvasOf(columns, rows);
      const context = context2d(canvas);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(
        source,
        from.x,
        from.y,
        from.width,
        from.height,
        0,
        0,
        width,
        height,
      );
      built.unshift({ canvas, columns, rows, block });
      source = canvas;
      from = { x: 0, y: 0, width, height };
    }
    levels = built;
    orders = levels.map((level) =>
      shuffled(level.columns * level.rows, random),
    );
    maskLevel = -1;
    revealed = 0;
  }

  // Splits blocks of `level` until `target` of them have split, in their
  // random order. Each split lights the four blocks under it in the mask.
  function reveal(level: number, target: number) {
    const parent = levels[level];
    const child = levels[level + 1];
    if (!parent || !child) return;
    if (level !== maskLevel || target < revealed) {
      mask = canvasOf(child.columns, child.rows);
      next = canvasOf(child.columns, child.rows);
      maskLevel = level;
      revealed = 0;
    }
    const order = orders[level] ?? [];
    const context = context2d(mask);
    for (; revealed < target; revealed += 1) {
      const index = order[revealed] ?? 0;
      const column = index % parent.columns;
      const row = Math.floor(index / parent.columns);
      context.fillRect(column * 2, row * 2, 2, 2);
    }
  }

  function drawLevel(
    context: CanvasRenderingContext2D,
    source: CanvasImageSource,
    level: Level,
  ) {
    context.drawImage(
      source,
      0,
      0,
      level.columns,
      level.rows,
      0,
      0,
      level.columns * level.block,
      level.rows * level.block,
    );
  }

  return {
    prepare,
    draw(context, progress) {
      context.imageSmoothingEnabled = false;
      const finest = levels[levels.length - 1];
      if (!finest) return;
      if (progress >= 1) {
        drawLevel(context, finest.canvas, finest);
        return;
      }
      const position = progress * count;
      const level = Math.min(Math.floor(position), count - 1);
      const parent = levels[level];
      const child = levels[level + 1];
      if (!parent || !child) return;
      // The splits come slowly at first and faster as each step ends.
      const within = Math.min(1, position - level);
      const total = parent.columns * parent.rows;
      reveal(level, Math.floor(within * within * total));

      drawLevel(context, parent.canvas, parent);
      const layer = context2d(next);
      layer.globalCompositeOperation = "copy";
      layer.drawImage(child.canvas, 0, 0);
      layer.globalCompositeOperation = "destination-in";
      layer.drawImage(mask, 0, 0);
      layer.globalCompositeOperation = "source-over";
      drawLevel(context, next, child);
    },
  };
}
