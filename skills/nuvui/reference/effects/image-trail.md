<!-- Written by apps/docs/scripts/agent-skill.mjs from apps/docs/content/docs/effects/image-trail.mdx. Don't edit it here: run `pnpm skill`. -->

# ImageTrail

A box where photos appear along the way the pointer goes, one after another, and slip away behind it. A tap puts one down where the finger is.

```tsx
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
```

## Install

```sh
pnpm add @nuvui/effects @nuvui/react
```

## Import

```tsx
import { ImageTrail } from "@nuvui/effects/image-trail";
```

It's a client component. A server component can render it, and the server sends what's laid on it.

## What it does

Each time the mouse has moved `spacing` pixels across the box, the next photo in `images` grows in where it is, turned a little, over the ones before it. It stays a moment, then shrinks away. After the last photo it starts again from the first. On a touch screen, a tap puts one down where the finger is.

The photos pass under what you pass as children, so a headline or a button on the box stays on top and can be pressed.

## Closer together

`spacing` sets how far apart they come, and the CSS variables their size, shape and how long each stays.

```tsx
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
```

## Props

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `images` (required) | `string[]` |  | The photos' addresses, in the order they come in. They're decoration, hidden from screen readers, so nothing that matters should be only in them. |
| `spacing` | `number` | `80` | How far the pointer moves between one photo and the next, in pixels. |
| `children` | `ReactNode` |  | What's laid over the trail, such as a headline. |

It also takes the attributes of a `div`, which is what it's drawn as.

## Accessibility

### What the component handles

- **The photos are decoration,** hidden from screen readers. What's laid on the box is read as it would be anywhere else.
- **For anyone who asked for less motion,** no photos appear.
- **Scrolling stays with the browser.** On a touch screen, a finger that drags scrolls the page as it would anyway.

### What you need to handle

- **Nothing that matters only in the photos.** They come and go, and some people never see them.

## CSS variables

| Variable | Default | What it sets |
| --- | --- | --- |
| `--nuv-image-trail-size` | `10rem` | Width of each photo. |
| `--nuv-image-trail-ratio` | `3/4` | Width to height of each photo. |
| `--nuv-image-trail-radius` | `var(--radius-md)` | Corner radius of each photo. |
| `--nuv-image-trail-shadow` | `var(--shadow-lg)` | Shadow under each photo. |
| `--nuv-image-trail-duration` | `1.1s` | How long a photo is there, from growing in to gone. |

## Classes

| Class | What it's on |
| --- | --- |
| `.nuv-image-trail` | ImageTrail |
| `.nuv-image-trail__image` | One photo. |
| `.nuv-image-trail__layer` | The photos, under the children. |
