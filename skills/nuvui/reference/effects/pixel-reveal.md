<!-- Written by apps/docs/scripts/agent-skill.mjs from apps/docs/content/docs/effects/pixel-reveal.mdx. Don't edit it here: run `pnpm skill`. -->

# PixelReveal

A picture that starts as a few large blocks of its colors. Block by block, each splits into four, and those split again, until the picture is sharp.

```tsx
"use client";

import { PixelReveal } from "@nuvui/effects/pixel-reveal";
import { Button } from "@nuvui/react";
import { useState } from "react";
import { coast } from "./pictures";

// A new key draws it again, so it plays again.
export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full max-w-xl justify-items-center gap-4">
      <PixelReveal
        key={run}
        trigger="mount"
        src={coast}
        alt="A bay at sunset, with cliffs on both sides"
        width={800}
        height={600}
        className="w-full rounded-lg"
      />
      <Button intent="secondary" onClick={() => setRun(run + 1)}>
        Play again
      </Button>
    </div>
  );
}
```

## Install

```sh
pnpm add @nuvui/effects @nuvui/react
```

## Import

```tsx
import { PixelReveal } from "@nuvui/effects/pixel-reveal";
```

It's a client component. A server component can render it, and the server sends the picture.

## What it does

The picture starts as blocks 64 pixels wide, each the average color of the part of the picture under it. The blocks split into four in no order, slowly at first and faster as each step ends, and the smaller blocks split again, until they're as small as a pixel. Then the canvas is put away and `onFinish` is called.

The picture is an `img`, with the `alt` you give it. It covers the box, as `object-fit: cover` does: give the box a size with `className`, or give the picture its `width` and `height` so it keeps its shape. An SVG needs a `width` and a `height` of its own, on its `svg` element, to be drawn on a canvas at its size.

## When it plays

With `trigger="view"`, the default, it plays the first time it's scrolled into view, and a picture that's already in view as the page opens is shown as it is. For a picture at the top of a page, `trigger="mount"` plays it as soon as it's drawn. The examples on this page use it, and a new `key` to play again.

[When the effects play](index.md#when-they-play) has the rest.

## Fewer or more steps

Each step halves the blocks, so `steps` says how large they start: 3 is blocks 8 pixels wide, and 7 is 128.

```tsx
"use client";

import { PixelReveal } from "@nuvui/effects/pixel-reveal";
import { Button } from "@nuvui/react";
import { useState } from "react";
import { city, hills } from "./pictures";

// Fewer steps start from smaller blocks, and are over sooner.
export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full max-w-2xl justify-items-center gap-4">
      <div className="grid w-full grid-cols-2 gap-4">
        <figure className="m-0 grid gap-2">
          <PixelReveal
            key={run}
            trigger="mount"
            steps={3}
            duration={900}
            src={hills}
            alt="Green hills with a road over them"
            width={800}
            height={600}
            className="rounded-lg"
          />
          <figcaption className="text-sm">3 steps</figcaption>
        </figure>
        <figure className="m-0 grid gap-2">
          <PixelReveal
            key={run}
            trigger="mount"
            steps={7}
            duration={2200}
            src={city}
            alt="A city at night, with lit windows"
            width={800}
            height={600}
            className="rounded-lg"
          />
          <figcaption className="text-sm">7 steps</figcaption>
        </figure>
      </div>
      <Button intent="secondary" onClick={() => setRun(run + 1)}>
        Play again
      </Button>
    </div>
  );
}
```

## Props

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `steps` | `number` | `6` | How many times the blocks split on the way to the picture. Each step halves them, so 6 starts with blocks 64 pixels wide, and 4 with blocks 16 pixels wide. |
| `duration` | `number` | `1600` | How long it takes, in milliseconds. |
| `src` (required) | `string` |  | The picture's address. |
| `srcSet` | `string` |  | Other sizes of the picture, as the `img` element's `srcSet` takes them. |
| `sizes` | `string` |  | Which of `srcSet` is used at which width, as `img` takes it. |
| `alt` (required) | `string` |  | What the picture shows, for anyone who can't see it. An empty string marks it as decoration. |
| `width` | `number` |  | The picture's width, so the page keeps room for it while it loads. |
| `height` | `number` |  | The picture's height, so the page keeps room for it while it loads. |
| `trigger` | `"mount" \| "view"` | `"view"` | When it plays. `"view"` is the first time it's scrolled into view, and a picture that's already in view when the page opens is shown as it is. `"mount"` is as soon as it's drawn, for a picture at the top of a page. |
| `onFinish` | `(() => void)` |  | Called once the picture is whole, which is at once for less motion. |

It also takes the attributes of a `div`, which is what it's drawn as.

## Accessibility

### What the component handles

- **The picture is an `img`,** read as any other. The canvas over it is hidden from screen readers.
- **For anyone who asked for less motion,** the picture is shown as it is.
- **Where the browser forces its colors,** nothing is drawn over the picture.

### What you need to handle

- **An `alt` that says what the picture shows,** or an empty one when it's decoration.

## CSS variables

| Variable | Default | What it sets |
| --- | --- | --- |
| `--nuv-pixel-reveal-radius` | `0` | Corner radius of the picture. |

`--nuv-image-effect-fallback` is on [the start page](index.md#a-picture-whose-script-never-comes).

## Classes

| Class | What it's on |
| --- | --- |
| `.nuv-pixel-reveal` | PixelReveal |

It also has the classes on [the start page](index.md#classes).
