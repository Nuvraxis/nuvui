"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { forcedColors, lessMotion } from "../../core/media";
import { seeded } from "../../core/random";
import { cx } from "../../utils/cx";
import { assignRef } from "../../utils/ref";

export interface ImageTrailOwnProps {
  /**
   * The photos' addresses, in the order they come in. They're decoration,
   * hidden from screen readers, so nothing that matters should be only in
   * them.
   */
  images: string[];
  /**
   * How far the pointer moves between one photo and the next, in pixels.
   * @default 80
   */
  spacing?: number;
  /** What's laid over the trail, such as a headline. */
  children?: ReactNode;
}

export interface ImageTrailProps
  extends ImageTrailOwnProps,
    Omit<ComponentPropsWithoutRef<"div">, "children"> {}

/**
 * A box where photos appear along the way the pointer goes, one after
 * another, and slip away behind it. A tap puts one down where the finger
 * is.
 */
export const ImageTrail = forwardRef<HTMLDivElement, ImageTrailProps>(
  function ImageTrail(
    { images, spacing = 80, children, className, ...props },
    ref,
  ) {
    const rootRef = useRef<HTMLDivElement>(null);
    const layerRef = useRef<HTMLSpanElement>(null);
    const setRoot = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );
    const gap = useRef(spacing);
    gap.current = spacing;

    useEffect(() => {
      const root = rootRef.current;
      const layer = layerRef.current;
      if (!root || !layer) return;
      const random = seeded(3);
      let last: { x: number; y: number } | null = null;
      let next = 0;
      let top = 0;

      const pointOf = (event: PointerEvent) => {
        const box = root.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top };
      };

      // The photo whose turn it is moves to the point, over the others,
      // and plays its arrival and going again from the start.
      const place = (point: { x: number; y: number }) => {
        const photos = layer.children;
        if (photos.length === 0) return;
        const photo = photos[next % photos.length] as HTMLElement;
        next += 1;
        top += 1;
        photo.style.translate = `calc(${point.x}px - 50%) calc(${point.y}px - 50%)`;
        photo.style.rotate = `${(random() - 0.5) * 16}deg`;
        photo.style.zIndex = String(top);
        photo.removeAttribute("data-shown");
        // Reading its size makes the browser take in the removal, so the
        // animation starts again when the attribute is set.
        void photo.offsetWidth;
        photo.setAttribute("data-shown", "");
      };

      const still = () => lessMotion() || forcedColors();
      const onMove = (event: PointerEvent) => {
        if (still() || event.pointerType !== "mouse") return;
        const point = pointOf(event);
        if (!last) {
          last = point;
          return;
        }
        if (Math.hypot(point.x - last.x, point.y - last.y) < gap.current) {
          return;
        }
        last = point;
        place(point);
      };
      const onDown = (event: PointerEvent) => {
        if (still() || event.pointerType === "mouse" || !event.isPrimary) {
          return;
        }
        place(pointOf(event));
      };
      const onLeave = () => {
        last = null;
      };

      const listen = { passive: true } as const;
      root.addEventListener("pointermove", onMove, listen);
      root.addEventListener("pointerdown", onDown, listen);
      root.addEventListener("pointerleave", onLeave, listen);
      return () => {
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerdown", onDown);
        root.removeEventListener("pointerleave", onLeave);
      };
    }, []);

    return (
      <div
        {...props}
        ref={setRoot}
        className={cx("nuv-image-trail", className)}
      >
        <span
          ref={layerRef}
          className="nuv-image-trail__layer"
          aria-hidden="true"
        >
          {images.map((src, index) => (
            <img
              // biome-ignore lint/suspicious/noArrayIndexKey: the same photo can be in the list twice, and a photo is where it is in it
              key={index}
              className="nuv-image-trail__image"
              src={src}
              alt=""
              decoding="async"
              draggable={false}
            />
          ))}
        </span>
        {children}
      </div>
    );
  },
);
