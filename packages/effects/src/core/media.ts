// What the person and the browser asked for, read when it's needed rather
// than once, since either can change while the page is open.

const query = (media: string) =>
  typeof matchMedia === "function" && matchMedia(media).matches;

/** Whether the person asked for less motion. */
export const lessMotion = () => query("(prefers-reduced-motion: reduce)");

/** Whether the browser forces its own colors. */
export const forcedColors = () => query("(forced-colors: active)");

/** Device pixels for each CSS pixel, at most 2. */
export const pixelRatio = () =>
  Math.min(
    (typeof window === "undefined" ? 1 : window.devicePixelRatio) || 1,
    2,
  );
