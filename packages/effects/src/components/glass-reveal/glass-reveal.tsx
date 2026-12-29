"use client";

import { forwardRef } from "react";
import {
  ImageEffect,
  type ImageEffectOwnProps,
  type ImageEffectRootProps,
} from "../../core/image-effect";
import { glassScene } from "./glass-scene";

export interface GlassRevealOwnProps extends ImageEffectOwnProps {
  /**
   * How many glass blocks across. There are as many rows as keep them
   * square.
   * @default 8
   */
  columns?: number;
  /**
   * How long it takes, in milliseconds.
   * @default 1800
   */
  duration?: number;
}

export interface GlassRevealProps
  extends GlassRevealOwnProps,
    ImageEffectRootProps {}

/**
 * A picture that arrives through a wall of glass blocks. Each block bends
 * the picture its own way, and the wall clears from the middle out.
 */
export const GlassReveal = forwardRef<HTMLDivElement, GlassRevealProps>(
  function GlassReveal({ columns = 8, duration = 1800, ...props }, ref) {
    return (
      <ImageEffect
        ref={ref}
        block="nuv-glass-reveal"
        duration={duration}
        scene={() => glassScene({ columns })}
        {...props}
      />
    );
  },
);
