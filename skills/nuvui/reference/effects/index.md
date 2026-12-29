<!-- Written by apps/docs/scripts/agent-skill.mjs from apps/docs/content/docs/effects/index.mdx. Don't edit it here: run `pnpm skill`. -->

# Effects

The @nuvui/effects package. A curtain and a pile of photos that open a page, a picture that arrives through glass or out of large pixels, photos that follow the pointer, a departures board and a wordmark with the sun on its horizon. Still for anyone who asked for less motion, and with no dependencies.

Effects are a package of their own, `@nuvui/effects`. They're for the pages around an app more than for the app: a landing page, a launch, the end of a page about a product. None of them is needed to use anything, and each is still, or shown as it ends, for anyone who asked for less motion.

| Component | What it does |
| --- | --- |
| [CurtainIntro](curtain-intro.md) | A curtain over the page as it opens, with a few words, that lifts away. |
| [StackIntro](stack-intro.md) | Photos land on a pile, and the last opens out to fill the box. |
| [GlassReveal](glass-reveal.md) | A picture arrives through a wall of glass blocks that clears from the middle. |
| [PixelReveal](pixel-reveal.md) | A picture starts as large blocks of its colors that split until it's sharp. |
| [ImageTrail](image-trail.md) | Photos appear along the way the pointer goes, and slip away. |
| [SplitFlap](split-flap.md) | Text on cells that flip through the characters between, like a departures board. |
| [HorizonWordmark](horizon-wordmark.md) | A word on the horizon with the sun for a full stop, and shadows that follow it. |

```tsx
"use client";

import { SplitFlap } from "@nuvui/effects/split-flap";
import { Button } from "@nuvui/react";
import { useState } from "react";

const destinations = ["LISBON", "OSLO", "KRAKOW", "VALENCIA", "TALLINN"];

export default function Example() {
  const [index, setIndex] = useState(0);

  return (
    <div className="grid justify-items-center gap-6">
      <SplitFlap
        value={destinations[index] ?? ""}
        length={8}
        className="text-4xl"
      />
      <Button
        intent="secondary"
        onClick={() => setIndex((index + 1) % destinations.length)}
      >
        Next departure
      </Button>
    </div>
  );
}
```

## Install

```sh
pnpm add @nuvui/effects @nuvui/react
```

`@nuvui/react` is a peer dependency: the effects are drawn in the core's tokens, and take its theme, its dark mode and its presets.

## Load the styles

Import the package's stylesheet once, after the core's:

```tsx title="app/layout.tsx"
import "@nuvui/react/styles.css";
import "@nuvui/effects/styles.css";
```

Both files open with the same line naming the cascade layers, so the order you import them in doesn't decide which rule wins. Each effect's styles are also on their own, such as `@nuvui/effects/css/split-flap.css`.

## Imports

Each effect has an entry of its own, so a page with one loads one:

```tsx
import { SplitFlap } from "@nuvui/effects/split-flap";
```

## When they play

- **The two openings,** `CurtainIntro` and `StackIntro`, play in CSS, from the HTML the server sends. They start as the page is painted, before the script has arrived, and they end even if it never does.
- **The two pictures,** `GlassReveal` and `PixelReveal`, are drawn on a canvas over the picture. With `trigger="view"`, which is the default, they play the first time they're scrolled into view, and a picture that's in view as the page opens is shown as it is. With `trigger="mount"` they play as soon as they're drawn, for a picture at the top of a page.
- **The rest answer what happens:** `ImageTrail` the pointer, `SplitFlap` a new `value`, and `HorizonWordmark` being seen and the pointer.

## A picture whose script never comes

A picture with `trigger="mount"` is hidden by the stylesheet until its script draws it. On a page whose script doesn't run, a copy of it in a `noscript` element is shown in its place. If the script runs but fails, the stylesheet shows the picture after a while anyway. A picture that's already shown when the script comes isn't hidden again to play.

| Variable | Default | What it sets |
| --- | --- | --- |
| `--nuv-image-effect-fallback` | `8s` | How long the stylesheet waits before it shows a picture whose script hasn't drawn it. |

## Less motion, forced colors and a hidden tab

- **For anyone who asked for less motion,** the openings aren't played: the curtain isn't shown, and the pile of photos is shown open. A picture is shown as it is, nothing follows the pointer, a departures board shows its new text at once, and the wordmark's sun stays at its full stop.
- **Where the browser forces its colors,** nothing is drawn on a canvas, and the picture or the word is shown on its own. The departures board's cells are drawn in the system's colors.
- **What's drawn on a canvas stops** while it's out of view and while the tab is in the background.

## What it costs

Each effect's own entry is under 3 kB, minified and compressed, and the whole stylesheet is under 4 kB compressed. A canvas is drawn at the screen's own resolution, up to twice the CSS pixels. The two pictures draw only while they arrive, and the wordmark only while its sun moves.

## Server rendering and a strict policy

A server component can render any of them, and the server sends the text and the pictures. Nothing needs a `style` attribute in the HTML, so a Content Security Policy without `style-src-attr 'unsafe-inline'` changes nothing. Where a photo goes as the pointer moves is set from script, which such a policy allows.

## Classes

The two pictures share these, as well as their own class:

| Class | What it's on |
| --- | --- |
| `.nuv-image-effect` | GlassReveal and PixelReveal, as well as their own class. |
| `.nuv-image-effect__canvas` | The canvas, in the layer. |
| `.nuv-image-effect__fallback` | The copy of the picture shown on a page whose script doesn't run. |
| `.nuv-image-effect__image` | The picture. |
| `.nuv-image-effect__layer` | What's drawn over the picture while it arrives. |
