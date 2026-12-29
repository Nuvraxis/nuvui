"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type Ref,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { cx } from "../../utils/cx";
import { assignRef } from "../../utils/ref";
import { type HorizonMount, mountHorizon } from "./horizon";

export interface HorizonWordmarkOwnProps {
  /**
   * The word or name it shows, on one line, with the sun as its full stop.
   * It's text in the page, read and copied as any other.
   */
  text: string;
  /**
   * The element the text is, such as a heading.
   * @default "p"
   */
  as?: "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "span";
  /**
   * Whether the sun follows the pointer, and goes to where a finger taps.
   * @default true
   */
  interactive?: boolean;
  /**
   * Sets the word's size, once the page's script has run, so that it and
   * the sun fill the box from side to side. Without it, the size is
   * `--nuv-horizon-wordmark-font-size`.
   * @default true
   */
  fit?: boolean;
}

export interface HorizonWordmarkProps
  extends HorizonWordmarkOwnProps,
    Omit<ComponentPropsWithoutRef<"div">, "children"> {}

/**
 * A word set on the horizon, with the sun for its full stop. The sun
 * comes up the first time it's seen, then follows the pointer, and the
 * letters' long shadows swing round with it. Made for the end of a page.
 */
export const HorizonWordmark = forwardRef<HTMLDivElement, HorizonWordmarkProps>(
  function HorizonWordmark(
    {
      text,
      as: Text = "p",
      interactive = true,
      fit = true,
      className,
      ...props
    },
    ref,
  ) {
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const textRef = useRef<HTMLElement>(null);
    const spotRef = useRef<HTMLSpanElement>(null);
    const mounted = useRef<HorizonMount | null>(null);
    const options = useRef({ interactive, fit });
    options.current = { interactive, fit };
    const setRoot = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );

    // biome-ignore lint/correctness/useExhaustiveDependencies: the letters' shadows are drawn again for other text, or text in another element
    useEffect(() => {
      const root = rootRef.current;
      const canvas = canvasRef.current;
      const words = textRef.current;
      const spot = spotRef.current;
      if (!root || !canvas || !words || !spot) return;
      const current = mountHorizon(root, canvas, words, spot, options.current);
      mounted.current = current;
      return () => {
        current.destroy();
        mounted.current = null;
      };
    }, [text, Text]);

    useEffect(() => {
      mounted.current?.update({ interactive, fit });
    }, [interactive, fit]);

    return (
      <div
        {...props}
        ref={setRoot}
        className={cx("nuv-horizon-wordmark", className)}
      >
        <span className="nuv-horizon-wordmark__layer" aria-hidden="true">
          <canvas ref={canvasRef} className="nuv-horizon-wordmark__canvas" />
        </span>
        <Text
          ref={textRef as Ref<HTMLParagraphElement>}
          className="nuv-horizon-wordmark__text"
        >
          {text}
          <span
            ref={spotRef}
            className="nuv-horizon-wordmark__sun"
            aria-hidden="true"
          />
        </Text>
      </div>
    );
  },
);
