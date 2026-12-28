<!-- Written by apps/docs/scripts/agent-skill.mjs from apps/docs/content/docs/effects/glass-reveal.mdx. Don't edit it here: run `pnpm skill`. -->

# GlassReveal

A picture that arrives through a wall of glass blocks. Each block bends the picture its own way, and the wall clears from the middle out.

```tsx
"use client";

import { GlassReveal } from "@nuvui/effects/glass-reveal";
import { Button } from "@nuvui/react";
import { useState } from "react";
import { lake } from "../pixel-reveal/pictures";

export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full max-w-xl justify-items-center gap-4">
      <GlassReveal
        key={run}
        trigger="mount"
        src={lake}
        alt="A lake in a forest at dawn"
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
import { GlassReveal } from "@nuvui/effects/glass-reveal";
```

It's a client component. A server component can render it, and the server sends the picture.

## What it does

A wall of square glass blocks is drawn over the picture. Each block magnifies or shrinks what's behind it, and moves it a little, its own way, and is frosted and lit at its edges. The wall clears from the middle out, each block a moment after the ones nearer the middle, until the picture is whole. Then the canvas is put away and `onFinish` is called.

The picture is an `img`, with the `alt` you give it. It covers the box, as `object-fit: cover` does: give the box a size with `className`, or give the picture its `width` and `height` so it keeps its shape. An SVG needs a `width` and a `height` of its own, on its `svg` element, to be drawn on a canvas at its size.

## When it plays

With `trigger="view"`, the default, it plays the first time it's scrolled into view, and a picture that's already in view as the page opens is shown as it is. For a picture at the top of a page, `trigger="mount"` plays it as soon as it's drawn. The examples on this page use it, and a new `key` to play again.

[When the effects play](index.md#when-they-play) has the rest.

## More blocks

```tsx
"use client";

import { GlassReveal } from "@nuvui/effects/glass-reveal";
import { Button } from "@nuvui/react";
import { useState } from "react";
import { peaks } from "../pixel-reveal/pictures";

// Smaller blocks, more of them, and a slower clearing.
export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full max-w-xl justify-items-center gap-4">
      <GlassReveal
        key={run}
        trigger="mount"
        columns={16}
        duration={2600}
        src={peaks}
        alt="Mountains with snow on them, under an evening sky"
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

## Props

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `columns` | `number` | `8` | How many glass blocks across. There are as many rows as keep them square. |
| `duration` | `number` | `1800` | How long it takes, in milliseconds. |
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
| `--nuv-glass-reveal-radius` | `0` | Corner radius of the picture. |
| `--nuv-glass-reveal-highlight` | `var(--color-white)` | Color of the light on the glass. |
| `--nuv-glass-reveal-shadow` | `var(--color-black)` | Color of the shadow at the glass's edges. |

`--nuv-image-effect-fallback` is on [the start page](index.md#a-picture-whose-script-never-comes).

## Classes

| Class | What it's on |
| --- | --- |
| `.nuv-glass-reveal` | GlassReveal |

It also has the classes on [the start page](index.md#classes).
