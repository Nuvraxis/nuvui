"use client";

import { forwardRef } from "react";
import {
  ImageEffect,
  type ImageEffectOwnProps,
  type ImageEffectRootProps,
} from "../../core/image-effect";
import { pixelScene } from "./pixel-scene";

export interface PixelRevealOwnProps extends ImageEffectOwnProps {
  /**
   * How many times the blocks split on the way to the picture. Each step
   * halves them, so 6 starts with blocks 64 pixels wide, and 4 with
   * blocks 16 pixels wide.
   * @default 6
   */
  steps?: number;
  /**
   * How long it takes, in milliseconds.
   * @default 1600
   */
  duration?: number;
}

export interface PixelRevealProps
  extends PixelRevealOwnProps,
    ImageEffectRootProps {}

/**
 * A picture that starts as a few large blocks of its colors. Block by
 * block, each splits into four, and those split again, until the picture
 * is sharp.
 */
export const PixelReveal = forwardRef<HTMLDivElement, PixelRevealProps>(
  function PixelReveal({ steps = 6, duration = 1600, ...props }, ref) {
    return (
      <ImageEffect
        ref={ref}
        block="nuv-pixel-reveal"
        duration={duration}
        scene={() => pixelScene({ steps })}
        {...props}
      />
    );
  },
);
