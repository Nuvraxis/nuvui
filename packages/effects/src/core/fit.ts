/** The part of a picture that's drawn, in the picture's own pixels. */
export interface Crop {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The part of a picture `object-fit: cover` shows in a box, centered, so
 * what a canvas draws lines up with the picture under it.
 */
export function cover(
  natural: { width: number; height: number },
  box: { width: number; height: number },
): Crop {
  if (natural.width <= 0 || natural.height <= 0 || box.height <= 0) {
    return { x: 0, y: 0, width: natural.width, height: natural.height };
  }
  const scale = Math.max(
    box.width / natural.width,
    box.height / natural.height,
  );
  const width = box.width / scale;
  const height = box.height / scale;
  return {
    x: (natural.width - width) / 2,
    y: (natural.height - height) / 2,
    width,
    height,
  };
}
