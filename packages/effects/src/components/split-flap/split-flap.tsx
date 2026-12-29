"use client";

import {
  type AnimationEvent,
  type ComponentPropsWithoutRef,
  forwardRef,
  useEffect,
  useState,
} from "react";
import { lessMotion } from "../../core/media";
import { cx } from "../../utils/cx";

const drum = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:-/";

export interface SplitFlapOwnProps {
  /**
   * The text it shows. When it changes, each cell flips through the
   * characters between its old one and its new one, the way a departures
   * board does.
   */
  value: string;
  /**
   * How many cells there are. Shorter text is filled out with spaces at
   * the end, and longer text is cut. Without it, there's a cell for each
   * character of `value`.
   */
  length?: number;
  /**
   * The characters on each cell, in the order they come round. A
   * character that isn't one of them is shown at once, without flipping.
   * @default " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:-/"
   */
  characters?: string;
}

export interface SplitFlapProps
  extends SplitFlapOwnProps,
    Omit<ComponentPropsWithoutRef<"span">, "children"> {}

interface CellProps {
  target: string;
  characters: string;
}

// The last animation of a flip: the lower flap landing.
const landing = "nuv-split-flap-land";

function Cell({ target, characters }: CellProps) {
  const [shown, setShown] = useState(target);
  const [coming, setComing] = useState<string | null>(null);

  useEffect(() => {
    if (coming !== null || shown === target) return;
    const from = characters.indexOf(shown);
    const to = characters.indexOf(target);
    if (from < 0 || to < 0 || lessMotion()) {
      setShown(target);
      return;
    }
    setComing(characters[(from + 1) % characters.length] ?? target);
  }, [shown, target, coming, characters]);

  const onAnimationEnd = (event: AnimationEvent) => {
    if (event.animationName !== landing || coming === null) return;
    setShown(coming);
    setComing(null);
  };

  const glyph = (character: string) => (
    <span className="nuv-split-flap__glyph">{character}</span>
  );

  return (
    <span
      className="nuv-split-flap__cell"
      data-flipping={coming === null ? undefined : ""}
    >
      <span className="nuv-split-flap__half nuv-split-flap__half--top">
        {glyph(coming ?? shown)}
      </span>
      <span className="nuv-split-flap__half nuv-split-flap__half--bottom">
        {glyph(shown)}
      </span>
      {coming === null ? null : (
        <>
          <span className="nuv-split-flap__flap nuv-split-flap__flap--top">
            {glyph(shown)}
          </span>
          <span
            className="nuv-split-flap__flap nuv-split-flap__flap--bottom"
            onAnimationEnd={onAnimationEnd}
          >
            {glyph(coming)}
          </span>
        </>
      )}
    </span>
  );
}

/**
 * Text on a row of cells, like a departures board. When it changes, each
 * cell flips through the characters between until it shows its new one.
 * A screen reader reads the text as it is.
 */
export const SplitFlap = forwardRef<HTMLSpanElement, SplitFlapProps>(
  function SplitFlap(
    { value, length, characters = drum, className, ...props },
    ref,
  ) {
    const count = length ?? value.length;
    const cells = Array.from(
      { length: count },
      (_, index) => value[index] ?? " ",
    );
    return (
      <span {...props} ref={ref} className={cx("nuv-split-flap", className)}>
        <span className="nuv-split-flap__text">{value}</span>
        <span className="nuv-split-flap__cells" aria-hidden="true">
          {cells.map((character, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a cell is where it is on the board
            <Cell key={index} target={character} characters={characters} />
          ))}
        </span>
      </span>
    );
  },
);
