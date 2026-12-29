"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { useOpening } from "../../core/opening";
import { cx } from "../../utils/cx";
import { assignRef } from "../../utils/ref";

/** The most words the curtain shows. */
export const curtainWordLimit = 12;

export interface CurtainIntroOwnProps {
  /**
   * The words on the curtain, shown one after another before it lifts,
   * such as a greeting in a few languages. The last stays until it lifts.
   * It shows the first 12.
   */
  words: string[];
  /**
   * What it covers. `"viewport"` is the whole window. `"parent"` is the
   * nearest box around it with a `position`, such as a hero.
   * @default "viewport"
   */
  cover?: "viewport" | "parent";
  /**
   * Called once it has lifted, which is at once for anyone who asked for
   * less motion, since it isn't shown to them.
   */
  onFinish?: () => void;
}

export interface CurtainIntroProps
  extends CurtainIntroOwnProps,
    Omit<ComponentPropsWithoutRef<"div">, "children"> {}

const lifts = ["nuv-curtain-intro-lift", "nuv-curtain-intro-skip"] as const;

/**
 * A curtain over the page as it opens. It shows a few words, one after
 * another, then lifts away, its lower edge bending as it's pulled. A
 * press or Escape lifts it at once. It plays in CSS, from the HTML the
 * server sends, and isn't shown to anyone who asked for less motion.
 */
export const CurtainIntro = forwardRef<HTMLDivElement, CurtainIntroProps>(
  function CurtainIntro(
    { words, cover = "viewport", onFinish, className, onPointerDown, ...props },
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
    const { state, onAnimationEnd, skip } = useOpening(
      rootRef,
      lifts,
      onFinish,
    );

    useEffect(() => {
      if (state !== "playing") return;
      const onKey = (event: KeyboardEvent) => {
        if (event.key === "Escape") skip();
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [state, skip]);

    if (state === "done") return null;
    const shown = words.slice(0, curtainWordLimit);

    return (
      <div
        {...props}
        ref={setRoot}
        className={cx("nuv-curtain-intro", className)}
        data-cover={cover}
        data-count={shown.length}
        data-state={state}
        // The words are a greeting, and what's under the curtain is the
        // page, which a screen reader reads as it would anyway.
        aria-hidden="true"
        onAnimationEnd={onAnimationEnd}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          skip();
        }}
      >
        <span className="nuv-curtain-intro__words">
          {shown.map((word, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a word is where it is in the greeting, and the same word can come twice
            <span key={index} className="nuv-curtain-intro__word">
              {word}
            </span>
          ))}
        </span>
      </div>
    );
  },
);
