"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useCallback,
  useRef,
} from "react";
import { useOpening } from "../../core/opening";
import { cx } from "../../utils/cx";
import { assignRef } from "../../utils/ref";

/** The most photos that land on the pile before the one that opens. */
export const stackPhotoLimit = 7;

export interface StackIntroOwnProps {
  /**
   * The photos that land on the pile first, in order, as decoration. It
   * shows the first 7.
   */
  images: string[];
  /** The photo that lands last and opens out to fill the box. */
  src: string;
  /**
   * What the photo that opens shows, for anyone who can't see it. An empty
   * string marks it as decoration.
   */
  alt: string;
  /** What comes up over the photo once it has opened, such as a headline. */
  children?: ReactNode;
  /**
   * Called once it has opened, which is at once for anyone who asked for
   * less motion, since it's shown open to them.
   */
  onFinish?: () => void;
}

export interface StackIntroProps
  extends StackIntroOwnProps,
    Omit<ComponentPropsWithoutRef<"div">, "children"> {}

const opens = ["nuv-stack-intro-open"] as const;

/**
 * Photos that land on a pile one after another as the page opens. The
 * last opens out to fill the box, and what's laid on it comes up with it.
 * It plays in CSS, from the HTML the server sends, and is shown open to
 * anyone who asked for less motion.
 */
export const StackIntro = forwardRef<HTMLDivElement, StackIntroProps>(
  function StackIntro(
    { images, src, alt, children, onFinish, className, ...props },
    ref,
  ) {
    const rootRef = useRef<HTMLDivElement>(null);
    const setRoot = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );
    const { state, onAnimationEnd } = useOpening(rootRef, opens, onFinish);
    const pile = images.slice(0, stackPhotoLimit);

    return (
      <div
        {...props}
        ref={setRoot}
        className={cx("nuv-stack-intro", className)}
        data-count={pile.length}
        data-state={state === "done" ? "done" : "playing"}
        onAnimationEnd={onAnimationEnd}
      >
        <span className="nuv-stack-intro__pile" aria-hidden="true">
          {pile.map((photo, index) => (
            <img
              // biome-ignore lint/suspicious/noArrayIndexKey: a photo is where it is on the pile, and the same one can come twice
              key={index}
              className="nuv-stack-intro__photo"
              src={photo}
              alt=""
              decoding="async"
            />
          ))}
        </span>
        <img className="nuv-stack-intro__cover" src={src} alt={alt} />
        {children === undefined ? null : (
          <div className="nuv-stack-intro__content">{children}</div>
        )}
      </div>
    );
  },
);
