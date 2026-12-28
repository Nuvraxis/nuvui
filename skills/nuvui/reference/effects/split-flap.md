<!-- Written by apps/docs/scripts/agent-skill.mjs from apps/docs/content/docs/effects/split-flap.mdx. Don't edit it here: run `pnpm skill`. -->

# SplitFlap

Text on a row of cells, like a departures board. When it changes, each cell flips through the characters between until it shows its new one.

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

## Import

```tsx
import { SplitFlap } from "@nuvui/effects/split-flap";
```

It's a client component. A server component can render it, and the server sends the text, on its cells.

## What it does

Each character of `value` is on a cell of its own, split across the middle. When `value` changes, each cell's upper flap falls and the lower one lands with the next character on it, again and again, through every character between the old one and the new, in the order of `characters`. So a cell that goes from A to D shows B and C on the way, and a cell that's already right doesn't move.

A character that isn't one of `characters` is shown at once. The default is the capital letters, the digits, a space and `.:-/`, so write in capitals, or give characters of your own.

The size follows the font size around it, as text does.

## A board

`length` gives each column a fixed number of cells, so they line up from one row to the next.

```tsx
"use client";

import { SplitFlap } from "@nuvui/effects/split-flap";
import { Button } from "@nuvui/react";
import { useState } from "react";

// Made-up services. Each column is padded to its own width, so the cells
// line up from one row to the next.
// A row keeps its place, so its cells flip to the new service.
const boards = [
  [
    ["08:15", "LISBON", "ON TIME"],
    ["08:40", "OSLO", "BOARDING"],
    ["09:05", "KRAKOW", "DELAYED"],
  ],
  [
    ["08:40", "OSLO", "CLOSED"],
    ["09:05", "KRAKOW", "BOARDING"],
    ["09:30", "VALENCIA", "ON TIME"],
  ],
];

export default function Example() {
  const [board, setBoard] = useState(0);
  const rows = boards[board] ?? [];

  return (
    <div className="grid justify-items-center gap-6">
      <table className="border-separate border-spacing-x-3 border-spacing-y-2 text-lg">
        <thead>
          <tr className="text-left text-sm">
            <th>Time</th>
            <th>To</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([time, place, status], row) => (
            <tr key={row}>
              <td>
                <SplitFlap value={time ?? ""} length={5} />
              </td>
              <td>
                <SplitFlap value={place ?? ""} length={8} />
              </td>
              <td>
                <SplitFlap value={status ?? ""} length={8} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button intent="secondary" onClick={() => setBoard(1 - board)}>
        Update the board
      </Button>
    </div>
  );
}
```

## Props

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `value` (required) | `string` |  | The text it shows. When it changes, each cell flips through the characters between its old one and its new one, the way a departures board does. |
| `length` | `number` |  | How many cells there are. Shorter text is filled out with spaces at the end, and longer text is cut. Without it, there's a cell for each character of `value`. |
| `characters` | `string` | `" ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:-/"` | The characters on each cell, in the order they come round. A character that isn't one of them is shown at once, without flipping. |

It also takes the attributes of a `span`, which is what it's drawn as.

## Accessibility

### What the component handles

- **A screen reader reads the text as it is,** at once, not the characters it flips through. The cells are hidden from it.
- **For anyone who asked for less motion,** the new text is shown at once.
- **Where the browser forces its colors,** the cells are drawn in the system's colors, with a border.

### What you need to handle

- **Saying that it changed,** if that matters. Pass `aria-live="polite"` for a screen reader to read the new text when it comes.

## CSS variables

| Variable | Default | What it sets |
| --- | --- | --- |
| `--nuv-split-flap-font` | `var(--font-mono)` | Font of the characters. |
| `--nuv-split-flap-font-weight` | `var(--font-weight-semibold)` | Weight of the characters. |
| `--nuv-split-flap-gap` | `0.12em` | Space between cells. |
| `--nuv-split-flap-cell-width` | `1.1em` | Width of a cell. |
| `--nuv-split-flap-cell-height` | `1.6em` | Height of a cell. |
| `--nuv-split-flap-line` | `color-mix(in oklab, var(--nuv-split-flap-bg, var(--color-foreground)), var(--color-background) 35%)` | Color of the line across the middle of each cell. |
| `--nuv-split-flap-bg` | `var(--color-foreground)` | Color of the cells. |
| `--nuv-split-flap-fg` | `var(--color-background)` | Color of the characters. |
| `--nuv-split-flap-radius` | `0.15em` | Corner radius of a cell. |
| `--nuv-split-flap-duration` | `90ms` | How long one flip takes, from one character to the next. |

## Classes

| Class | What it's on |
| --- | --- |
| `.nuv-split-flap` | SplitFlap |
| `.nuv-split-flap__cell` | One cell. |
| `.nuv-split-flap__cells` | The cells. |
| `.nuv-split-flap__flap` | A flap, while the cell flips. |
| `.nuv-split-flap__flap--bottom` | The lower flap, which lands. |
| `.nuv-split-flap__flap--top` | The upper flap, which falls. |
| `.nuv-split-flap__glyph` | The character on a half or a flap. |
| `.nuv-split-flap__half` | One half of a cell. |
| `.nuv-split-flap__half--bottom` | The lower half. |
| `.nuv-split-flap__half--top` | The upper half. |
| `.nuv-split-flap__text` | The text, for a screen reader. |
