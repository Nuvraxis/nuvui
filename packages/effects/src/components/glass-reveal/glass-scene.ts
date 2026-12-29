import type { Crop } from "../../core/fit";
import type { CanvasSize, ImageScene } from "../../core/image-effect";
import { seeded } from "../../core/random";

export interface GlassSceneOptions {
  /** How many blocks across. The rows follow, so each block is square. */
  columns: number;
  seed?: number;
}

interface Pane {
  x: number;
  y: number;
  width: number;
  height: number;
  /** How much the block magnifies what's behind it, at its thickest. */
  lens: number;
  /** How far it moves what's behind it, as a share of its width. */
  shiftX: number;
  shiftY: number;
  /** When it starts to clear, from 0 to 1 of the way through. */
  delay: number;
}

// How much of the time goes to the clearing that spreads from the middle,
// and how much each block takes to clear once it starts.
const spread = 0.6;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
// How much smaller the frosted copy of the picture is drawn before it's
// stretched back, which is what blurs it.
const frost = 12;

const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
};

/**
 * A picture behind a wall of glass blocks. Each block is frosted, and
 * magnifies and moves what's behind it its own way, with light along its
 * upper edges. The wall clears from the middle out, block by block, until
 * the picture is whole and sharp.
 */
export function glassScene({
  columns,
  seed = 11,
}: GlassSceneOptions): ImageScene {
  let panes: Pane[] = [];
  // The picture as it's shown, and a blurred copy, both at the canvas's
  // own resolution.
  let sharp = canvasOf(1, 1);
  let soft = canvasOf(1, 1);
  let ratio = 1;
  let colors = { light: "", lightClear: "", shade: "", shadeClear: "" };

  return {
    theme(color) {
      colors = {
        light: color("--nuv-glass-light"),
        lightClear: color("--nuv-glass-light-clear"),
        shade: color("--nuv-glass-shade"),
        shadeClear: color("--nuv-glass-shade-clear"),
      };
    },
    prepare(image, crop: Crop, size: CanvasSize) {
      ratio = size.ratio;
      sharp = canvasOf(size.width * ratio, size.height * ratio);
      const ink = sharp.getContext("2d") as CanvasRenderingContext2D;
      ink.imageSmoothingQuality = "high";
      ink.drawImage(
        image,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        sharp.width,
        sharp.height,
      );
      const small = canvasOf(sharp.width / frost, sharp.height / frost);
      const shrink = small.getContext("2d") as CanvasRenderingContext2D;
      shrink.imageSmoothingQuality = "high";
      shrink.drawImage(sharp, 0, 0, small.width, small.height);
      soft = canvasOf(sharp.width, sharp.height);
      const stretch = soft.getContext("2d") as CanvasRenderingContext2D;
      stretch.imageSmoothingQuality = "high";
      stretch.drawImage(small, 0, 0, soft.width, soft.height);

      const random = seeded(seed);
      const across = Math.max(1, Math.round(columns));
      const side = size.width / across;
      const down = Math.ceil(size.height / side);
      const middle = { x: size.width / 2, y: size.height / 2 };
      const farthest = Math.hypot(middle.x, middle.y) || 1;
      panes = [];
      for (let row = 0; row < down; row += 1) {
        for (let column = 0; column < across; column += 1) {
          const x = column * side;
          const y = row * side;
          const height = Math.min(side, size.height - y);
          const distance = Math.hypot(
            x + side / 2 - middle.x,
            y + height / 2 - middle.y,
          );
          panes.push({
            x,
            y,
            width: side,
            height,
            lens: 0.15 + random() * 0.35,
            shiftX: (random() - 0.5) * 0.7,
            shiftY: (random() - 0.5) * 0.7,
            delay: Math.min(1, (distance / farthest) * 0.85 + random() * 0.15),
          });
        }
      }
    },
    draw(context, progress) {
      for (const pane of panes) {
        const start = pane.delay * spread;
        const local = Math.min(
          1,
          Math.max(0, (progress - start) / (1 - spread)),
        );
        // How thick the glass still is over this block, from 1 to 0.
        const glass = progress >= 1 ? 0 : 1 - easeOut(local);
        // A thicker block shows less of what's behind it, larger.
        const zoom = 1 - pane.lens * glass;
        const width = Math.min(pane.width * zoom * ratio, sharp.width);
        const height = Math.min(pane.height * zoom * ratio, sharp.height);
        const centerX =
          (pane.x + pane.width / 2 + pane.shiftX * pane.width * glass) * ratio;
        const centerY =
          (pane.y + pane.height / 2 + pane.shiftY * pane.height * glass) *
          ratio;
        // What a block shows stays inside the picture, so a block at the
        // edge bends what's beside it rather than the space past it.
        const sourceX = Math.min(
          Math.max(0, centerX - width / 2),
          sharp.width - width,
        );
        const sourceY = Math.min(
          Math.max(0, centerY - height / 2),
          sharp.height - height,
        );
        const behind = (source: HTMLCanvasElement) =>
          context.drawImage(
            source,
            sourceX,
            sourceY,
            width,
            height,
            pane.x,
            pane.y,
            pane.width,
            pane.height,
          );
        behind(sharp);
        if (glass <= 0) continue;

        // Frosted, more so the thicker the glass.
        context.globalAlpha = Math.min(1, glass * 1.15);
        behind(soft);

        // A glint, up and to the left of the middle, as a rounded block
        // catches the light.
        const glint = context.createRadialGradient(
          pane.x + pane.width * 0.35,
          pane.y + pane.height * 0.3,
          0,
          pane.x + pane.width * 0.35,
          pane.y + pane.height * 0.3,
          pane.width * 0.8,
        );
        glint.addColorStop(0, colors.light);
        glint.addColorStop(1, colors.lightClear);
        context.globalAlpha = 0.32 * glass;
        context.fillStyle = glint;
        context.fillRect(pane.x, pane.y, pane.width, pane.height);

        // Darker toward the lower edge, where the block curves away.
        const under = context.createLinearGradient(
          0,
          pane.y + pane.height * 0.55,
          0,
          pane.y + pane.height,
        );
        under.addColorStop(0, colors.shadeClear);
        under.addColorStop(1, colors.shade);
        context.globalAlpha = 0.22 * glass;
        context.fillStyle = under;
        context.fillRect(pane.x, pane.y, pane.width, pane.height);

        // Light along the upper and left edges, and a fine shadow along
        // the others, where one block meets the next.
        const edge = Math.max(1, pane.width * 0.025);
        context.fillStyle = colors.light;
        context.globalAlpha = 0.75 * glass;
        context.fillRect(pane.x, pane.y, pane.width, edge);
        context.fillRect(pane.x, pane.y, edge, pane.height);
        context.fillStyle = colors.shade;
        context.globalAlpha = 0.3 * glass;
        context.fillRect(pane.x, pane.y + pane.height - edge, pane.width, edge);
        context.fillRect(pane.x + pane.width - edge, pane.y, edge, pane.height);
        context.globalAlpha = 1;
      }
    },
  };
}
