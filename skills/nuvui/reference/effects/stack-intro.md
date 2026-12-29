<!-- Written by apps/docs/scripts/agent-skill.mjs from apps/docs/content/docs/effects/stack-intro.mdx. Don't edit it here: run `pnpm skill`. -->

# StackIntro

Photos that land on a pile one after another as the page opens. The last opens out to fill the box, and what's laid on it comes up with it.

```tsx
"use client";

import { StackIntro } from "@nuvui/effects/stack-intro";
import { Button } from "@nuvui/react";
import { useState } from "react";
import { city, coast, dunes, hills, lake } from "../pixel-reveal/pictures";

export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full justify-items-center gap-4">
      <StackIntro
        key={run}
        images={[city, dunes, lake, hills]}
        src={coast}
        alt=""
        className="grid min-h-96 w-full place-items-center rounded-lg p-8 text-center"
      >
        <div className="grid max-w-md gap-2 rounded-lg bg-black/45 p-6 text-white">
          <h2 className="m-0 text-3xl font-semibold">Walks along the coast</h2>
          <p className="m-0">Twelve routes, from an hour to a whole day.</p>
        </div>
      </StackIntro>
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
import { StackIntro } from "@nuvui/effects/stack-intro";
```

It's a client component. A server component can render it, and the server sends the photos and what's laid on them.

## What it does

The photos in `images` drop onto a pile in the middle of the box, one after another, each turned a little. The photo in `src` lands last, then opens out to the edges of the box and stays as its background, and what you pass as children comes up over it. Then `onFinish` is called.

It plays in CSS, from the HTML the server sends, so it starts before the page's script has come and ends even if it never does. It shows the first 7 photos of `images`.

Under a `CurtainIntro`, set `--nuv-stack-intro-delay` to about as long as the curtain takes, so the photos land once it has lifted.

## Laying things on it

It's a `div` with the photos behind what you pass as children. Give it a size and a layout with `className`, as you would any box. The children are in one box of their own, which comes up as a whole.

Over a photo, text needs a background of its own to read, as in the example at the top of the page.

## Props

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `images` (required) | `string[]` |  | The photos that land on the pile first, in order, as decoration. It shows the first 7. |
| `src` (required) | `string` |  | The photo that lands last and opens out to fill the box. |
| `alt` (required) | `string` |  | What the photo that opens shows, for anyone who can't see it. An empty string marks it as decoration. |
| `children` | `ReactNode` |  | What comes up over the photo once it has opened, such as a headline. |
| `onFinish` | `(() => void)` |  | Called once it has opened, which is at once for anyone who asked for less motion, since it's shown open to them. |

It also takes the attributes of a `div`, which is what it's drawn as.

## Accessibility

### What the component handles

- **The photos on the pile are decoration,** hidden from screen readers. The photo that opens has the `alt` you give it.
- **What's laid on it is in the page from the start,** so a screen reader reads it while it's still coming up.
- **For anyone who asked for less motion,** it's shown open, with the children over it, and `onFinish` is called at once.

### What you need to handle

- **Text that reads** over the photo, such as on a background of its own.
- **An `alt` that says what the photo shows,** or an empty one when it's only a backdrop.

## CSS variables

| Variable | Default | What it sets |
| --- | --- | --- |
| `--nuv-stack-intro-photo-width` | `min(16rem, 45cqi)` | Width of each photo on the pile. They're a quarter taller than they are wide. |
| `--nuv-stack-intro-delay` | `0s` | How long it waits before the first photo lands, such as for a CurtainIntro to lift first. |
| `--nuv-stack-intro-interval` | `320ms` | Time between one photo landing and the next. |
| `--nuv-stack-intro-radius` | `var(--radius-lg)` | Corner radius of the photos on the pile. |
| `--nuv-stack-intro-shadow` | `var(--shadow-lg)` | Shadow under each photo on the pile. |
| `--nuv-stack-intro-land` | `450ms` | How long a photo takes to land. |
| `--nuv-stack-intro-open` | `1000ms` | How long it takes to open out. |
| `--nuv-stack-intro-hold` | `400ms` | How long the last photo stays on the pile before it opens. |

## Classes

| Class | What it's on |
| --- | --- |
| `.nuv-stack-intro` | StackIntro |
| `.nuv-stack-intro__content` | What's laid on it. |
| `.nuv-stack-intro__cover` | The photo that opens out. |
| `.nuv-stack-intro__photo` | One photo on the pile. |
| `.nuv-stack-intro__pile` | The photos that land first. |
