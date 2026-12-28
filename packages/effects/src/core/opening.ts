"use client";

import {
  type RefObject,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { lessMotion } from "./media";

/** Where an opening is in its run. */
export type OpeningState = "playing" | "skipping" | "done";

// Every animation in it has played to the end, so the script came after
// the opening was over.
function over(element: HTMLElement) {
  const animations = element.getAnimations?.({ subtree: true }) ?? [];
  return (
    animations.length > 0 &&
    animations.every((animation) => animation.playState === "finished")
  );
}

/**
 * What an opening that plays in CSS needs from script: to know it has
 * ended, by one of the animations named in `last`, to end early, and to
 * know it isn't playing at all, for anyone who asked for less motion or
 * because it ended before the script came.
 */
export function useOpening(
  root: RefObject<HTMLElement | null>,
  last: readonly string[],
  onFinish: (() => void) | undefined,
) {
  const [state, setState] = useState<OpeningState>("playing");
  const done = useRef(false);
  const latest = useRef(onFinish);
  latest.current = onFinish;

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setState("done");
    latest.current?.();
  }, []);

  // Asked once, as the opening is first drawn.
  useLayoutEffect(() => {
    const element = root.current;
    if (lessMotion() || (element && over(element))) finish();
  }, [finish, root]);

  const onAnimationEnd = useCallback(
    (event: { animationName: string }) => {
      if (last.includes(event.animationName)) finish();
    },
    [finish, last],
  );

  const skip = useCallback(() => {
    setState((now) => (now === "playing" ? "skipping" : now));
  }, []);

  return { state, onAnimationEnd, skip };
}
