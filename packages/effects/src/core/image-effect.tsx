"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx } from "../utils/cx";
import { assignRef } from "../utils/ref";
import { type Crop, cover } from "./fit";
import { onFrame } from "./loop";
import { forcedColors, lessMotion, pixelRatio } from "./media";

/** The size a canvas is drawn at, in CSS pixels. */
export interface CanvasSize {
  width: number;
  height: number;
  /** Device pixels for each CSS pixel, at most 2. */
  ratio: number;
}

/** What an effect over a picture draws, on a canvas laid over it. */
export interface ImageScene {
  /** Reads its colors from the custom properties where it's drawn. */
  theme?(color: (property: string) => string): void;
  /**
   * Lays itself out for the canvas and the part of the picture that's
   * shown. Called before the first frame, and again after a resize.
   */
  prepare(image: HTMLImageElement, crop: Crop, size: CanvasSize): void;
  /** Draws the effect `progress` of the way through, from 0 to 1. */
  draw(context: CanvasRenderingContext2D, progress: number): void;
}

/** What every effect over a picture takes. */
export interface ImageEffectOwnProps {
  /** The picture's address. */
  src: string;
  /** Other sizes of the picture, as the `img` element's `srcSet` takes them. */
  srcSet?: string;
  /** Which of `srcSet` is used at which width, as `img` takes it. */
  sizes?: string;
  /**
   * What the picture shows, for anyone who can't see it. An empty string
   * marks it as decoration.
   */
  alt: string;
  /** The picture's width, so the page keeps room for it while it loads. */
  width?: number;
  /** The picture's height, so the page keeps room for it while it loads. */
  height?: number;
  /**
   * When it plays. `"view"` is the first time it's scrolled into view, and
   * a picture that's already in view when the page opens is shown as it
   * is. `"mount"` is as soon as it's drawn, for a picture at the top of a
   * page.
   * @default "view"
   */
  trigger?: "mount" | "view";
  /** Called once the picture is whole, which is at once for less motion. */
  onFinish?: () => void;
}

export type ImageEffectRootProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "children"
>;

interface ImageEffectProps extends ImageEffectOwnProps, ImageEffectRootProps {
  block: string;
  duration: number;
  /** Makes the scene, each time it plays. */
  scene: () => ImageScene;
}

type State = "shown" | "waiting" | "playing";

// The animation that shows the picture on a page whose script never runs.
const fallback = "nuv-image-effect-fallback";

// A long gap between frames, such as after the tab was in the background,
// counts as one ordinary frame and not as a leap to the end.
const longestStep = 50;

/** A picture with an effect drawn over it on a canvas while it arrives. */
export const ImageEffect = forwardRef<HTMLDivElement, ImageEffectProps>(
  function ImageEffect(
    {
      block,
      duration,
      scene,
      src,
      srcSet,
      sizes,
      alt,
      width,
      height,
      trigger = "view",
      onFinish,
      className,
      ...props
    },
    ref,
  ) {
    // On the server the picture is there to see, except where it plays as
    // the page opens. Then a copy in a noscript element shows it on a page
    // whose script doesn't run, and a rule in the stylesheet shows it after
    // a while on one whose script failed.
    const [state, setState] = useState<State>(
      trigger === "mount" ? "playing" : "shown",
    );
    const rootRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const setRoot = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );
    const latest = useRef({ scene, duration, onFinish });
    latest.current = { scene, duration, onFinish };

    useLayoutEffect(() => {
      const root = rootRef.current;
      const image = imageRef.current;
      if (!root || !image) return;
      if (lessMotion() || forcedColors()) {
        setState("shown");
        if (trigger === "mount") latest.current.onFinish?.();
        return;
      }
      if (trigger === "mount") {
        // The stylesheet has already shown it, since the script came late.
        // It isn't taken away again to play.
        const shown = image
          .getAnimations?.()
          .some(
            (animation) =>
              (animation as CSSAnimation).animationName === fallback &&
              animation.playState === "finished",
          );
        setState(shown ? "shown" : "playing");
        return;
      }
      const box = root.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) return;

      setState("waiting");
      // As soon as any of it is in view, since a picture at the end of a
      // page can't be scrolled further in.
      const observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setState("playing");
      });
      observer.observe(root);
      return () => observer.disconnect();
    }, [trigger]);

    useEffect(() => {
      if (state !== "playing") return;
      const root = rootRef.current;
      const image = imageRef.current;
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!root || !image || !canvas || !context) return;

      let cancelled = false;
      let stop: (() => void) | null = null;
      let progress = 0;
      let last = 0;
      let ratio = 1;
      const current = latest.current.scene();

      const finish = () => {
        if (cancelled) return;
        cancelled = true;
        stop?.();
        stop = null;
        setState("shown");
        latest.current.onFinish?.();
      };

      const layout = () => {
        const boxWidth = root.clientWidth;
        const boxHeight = root.clientHeight;
        if (boxWidth === 0 || boxHeight === 0) return false;
        ratio = pixelRatio();
        canvas.width = Math.round(boxWidth * ratio);
        canvas.height = Math.round(boxHeight * ratio);
        const crop = cover(
          { width: image.naturalWidth, height: image.naturalHeight },
          { width: boxWidth, height: boxHeight },
        );
        current.prepare(image, crop, {
          width: boxWidth,
          height: boxHeight,
          ratio,
        });
        return true;
      };

      const paint = () => {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        current.draw(context, progress);
      };

      const tick = (now: number) => {
        const step = last === 0 ? 0 : Math.min(now - last, longestStep);
        last = now;
        progress = Math.min(1, progress + step / latest.current.duration);
        paint();
        if (progress >= 1) finish();
      };

      const start = () => {
        if (cancelled) return;
        // A color is read through the canvas's own `color`, which the
        // browser works out from any variable or mix. It's set from
        // script, which a Content Security Policy allows.
        current.theme?.((property) => {
          canvas.style.color = `var(${property})`;
          const value = getComputedStyle(canvas).color;
          canvas.style.color = "";
          return value;
        });
        if (!layout()) {
          finish();
          return;
        }
        paint();
        stop = onFrame(tick);
      };

      // A picture that can't be loaded is left to the browser to show as
      // it shows any other.
      const loaded =
        image.complete && image.naturalWidth > 0
          ? Promise.resolve()
          : image.decode();
      loaded.then(start, finish);

      const resizes = new ResizeObserver(() => {
        if (stop && layout()) paint();
      });
      resizes.observe(root);

      return () => {
        cancelled = true;
        stop?.();
        resizes.disconnect();
      };
    }, [state]);

    return (
      <div
        {...props}
        ref={setRoot}
        className={cx("nuv-image-effect", block, className)}
        data-state={state}
        data-trigger={trigger}
      >
        <img
          ref={imageRef}
          className="nuv-image-effect__image"
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          decoding="async"
        />
        {trigger === "mount" ? (
          // For a page whose script never runs, the picture as it is, over
          // the one the script draws on, which waits hidden.
          <noscript>
            <img
              className="nuv-image-effect__fallback"
              src={src}
              srcSet={srcSet}
              sizes={sizes}
              alt=""
              width={width}
              height={height}
            />
          </noscript>
        ) : null}
        <span className="nuv-image-effect__layer" aria-hidden="true">
          <canvas ref={canvasRef} className="nuv-image-effect__canvas" />
        </span>
      </div>
    );
  },
);
