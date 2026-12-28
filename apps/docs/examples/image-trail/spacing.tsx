import { ImageTrail } from "@nuvui/effects/image-trail";
import type { CSSProperties } from "react";
import { landscapes } from "../pixel-reveal/pictures";

// Closer together, smaller and square, through CSS variables.
export default function Example() {
  return (
    <ImageTrail
      images={landscapes}
      spacing={40}
      className="min-h-80 w-full rounded-lg border"
      style={
        {
          "--nuv-image-trail-size": "6rem",
          "--nuv-image-trail-ratio": "1",
          "--nuv-image-trail-duration": "700ms",
        } as CSSProperties
      }
    />
  );
}
