import { ImageTrail } from "@nuvui/effects/image-trail";
import { landscapes } from "../pixel-reveal/pictures";

export default function Example() {
  return (
    <ImageTrail
      images={landscapes}
      className="grid min-h-96 w-full place-items-center rounded-lg border p-8 text-center"
    >
      {/* The photos pass under the text, so it has a backdrop to read on. */}
      <div
        className="grid max-w-md gap-2 rounded-lg p-4"
        style={{
          background:
            "color-mix(in oklab, var(--color-background) 85%, transparent)",
        }}
      >
        <h2 className="m-0 text-3xl font-semibold">Places our walkers went</h2>
        <p className="m-0" style={{ color: "var(--color-muted-foreground)" }}>
          Move the pointer over the box, or tap it.
        </p>
      </div>
    </ImageTrail>
  );
}
