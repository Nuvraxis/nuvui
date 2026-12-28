<!-- Written by apps/docs/scripts/agent-skill.mjs from apps/docs/content/docs/effects/curtain-intro.mdx. Don't edit it here: run `pnpm skill`. -->

# CurtainIntro

A curtain over the page as it opens. It shows a few words, one after another, then lifts away, its lower edge bending as it's pulled.

```tsx
"use client";

import { CurtainIntro } from "@nuvui/effects/curtain-intro";
import { Button } from "@nuvui/react";
import { useState } from "react";

// cover="parent" keeps it in the box, which has a position. On a page of
// your own, leave it out, and it covers the window.
export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full justify-items-center gap-4">
      <div className="relative grid min-h-80 w-full place-items-center overflow-hidden rounded-lg border p-8 text-center">
        <CurtainIntro
          key={run}
          cover="parent"
          words={["Hello", "Hej", "Hola", "Ciao", "Bonjour"]}
        />
        <div className="grid max-w-md gap-2">
          <h2 className="m-0 text-3xl font-semibold">Welcome to Larkspur</h2>
          <p className="m-0" style={{ color: "var(--color-muted-foreground)" }}>
            Press the curtain, or Escape, to lift it at once.
          </p>
        </div>
      </div>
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
import { CurtainIntro } from "@nuvui/effects/curtain-intro";
```

It's a client component. A server component can render it, and the curtain is in the HTML the server sends, so it covers the page from the first paint.

## What it does

The curtain covers the window and shows `words` one after another, each rising in and fading out, and the last staying. Then it lifts away. While it moves fastest, the middle of its lower edge is left behind a little, and the edge is straight again by the time it's gone. A press on the curtain, or Escape, lifts it at once.

It plays in CSS, from the HTML the server sends, so it starts before the page's script has come and ends even if it never does. Once it has lifted it's gone from the page, and `onFinish` is called.

```tsx title="app/page.tsx"
<CurtainIntro words={["Hello", "Hej", "Hola", "Ciao", "Bonjour"]} />
```

It shows the first 12 words. Each takes `--nuv-curtain-intro-word-duration`, and the curtain waits `--nuv-curtain-intro-hold` after the last before it lifts.

## In a box of its own

`cover="parent"` covers the nearest box around it that has a `position`, such as a hero, rather than the window. The example at the top of the page does this, so it stays in its box.

## Props

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `words` (required) | `string[]` |  | The words on the curtain, shown one after another before it lifts, such as a greeting in a few languages. The last stays until it lifts. It shows the first 12. |
| `cover` | `"parent" \| "viewport"` | `"viewport"` | What it covers. `"viewport"` is the whole window. `"parent"` is the nearest box around it with a `position`, such as a hero. |
| `onFinish` | `(() => void)` |  | Called once it has lifted, which is at once for anyone who asked for less motion, since it isn't shown to them. |

It also takes the attributes of a `div`, which is what it's drawn as.

## Accessibility

### What the component handles

- **It's hidden from screen readers.** The words are a greeting, and a screen reader reads the page under the curtain as it would anyway.
- **It's short, and it can be cut shorter.** With five words it's gone in about three seconds, and a press or Escape lifts it at once.
- **For anyone who asked for less motion,** it isn't shown at all, and `onFinish` is called at once.

### What you need to handle

- **Keep it short.** A long greeting holds people up every time they come to the page. Think about showing it only on someone's first visit.
- **Focus.** The page under it can be reached with the Tab key while it's there. Don't put a curtain over a page whose first control people need straight away.

## CSS variables

| Variable | Default | What it sets |
| --- | --- | --- |
| `--nuv-curtain-intro-bg` | `var(--color-foreground)` | Color of the curtain. |
| `--nuv-curtain-intro-fg` | `var(--color-background)` | Color of the words. |
| `--nuv-curtain-intro-duration` | `900ms` | How long it takes to lift. |
| `--nuv-curtain-intro-easing` | `var(--ease-in-out)` | How it speeds up and slows down as it lifts. |
| `--nuv-curtain-intro-word-duration` | `420ms` | How long each word is shown. |
| `--nuv-curtain-intro-hold` | `300ms` | How long it waits after the last word before it lifts. |
| `--nuv-curtain-intro-z-index` | `var(--nuv-z-overlay)`, `1` | Its z-index. Over the window, it's the core's overlay layer. |
| `--nuv-curtain-intro-font-size` | `clamp(2rem, 9cqi, 5.5rem)` | Size of the words. |
| `--nuv-curtain-intro-font-weight` | `var(--font-weight-semibold)` | Weight of the words. |
| `--nuv-curtain-intro-bend` | `18%` | How far the middle of the lower edge is left behind, as a share of its height. |

## Classes

| Class | What it's on |
| --- | --- |
| `.nuv-curtain-intro` | CurtainIntro |
| `.nuv-curtain-intro__word` | One word. |
| `.nuv-curtain-intro__words` | The words, one on top of another. |
