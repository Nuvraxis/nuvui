<!-- Written by apps/docs/scripts/agent-skill.mjs from apps/docs/content/docs/effects/horizon-wordmark.mdx. Don't edit it here: run `pnpm skill`. -->

# HorizonWordmark

A word set on the horizon, with the sun for its full stop. The sun comes up the first time it's seen, then follows the pointer, and the letters' long shadows swing round with it.

```tsx
import { HorizonWordmark } from "@nuvui/effects/horizon-wordmark";

export default function Example() {
  return <HorizonWordmark text="Larkspur" className="w-full rounded-lg" />;
}
```

## Install

```sh
pnpm add @nuvui/effects @nuvui/react
```

## Import

```tsx
import { HorizonWordmark } from "@nuvui/effects/horizon-wordmark";
```

It's a client component. A server component can render it, and the server sends the word.

## What it does

The word stands on a line across the box, with a glowing sun where its full stop would be. The first time it's scrolled into view, the sun comes up from under the line, and the sky over the horizon lights up around it. The sun lights the ground in front of the word too, except where each letter's long shadow falls toward you, longer the lower the sun, and leaning away from it.

The sun then follows the mouse over the box, never below the line, and the shadows swing round with it. It goes back to its full stop when the mouse leaves. On a touch screen, a tap moves it to the finger for a moment. It's made for the end of a page, such as above the footer.

The word is text in the page, in the element `as` says, read and copied as any other. Once the page's script has run, its size is set so that it and the sun fill the box from side to side. With `fit={false}`, the size is `--nuv-horizon-wordmark-font-size`, which follows the box's width.

## Colors

The sun, the shadows and the line take their colors from CSS variables.

```tsx
import { HorizonWordmark } from "@nuvui/effects/horizon-wordmark";
import type { CSSProperties } from "react";

// The sun, the shadows and the horizon take their colors from CSS
// variables: here a red sun, as at the end of the day, with shadows in the
// theme's main color.
export default function Example() {
  return (
    <HorizonWordmark
      text="See you"
      as="h2"
      className="w-full rounded-lg"
      style={
        {
          background: "var(--color-surface)",
          "--nuv-horizon-wordmark-sun": "var(--color-danger)",
          "--nuv-horizon-wordmark-shadow": "var(--color-primary)",
        } as CSSProperties
      }
    />
  );
}
```

## Props

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `text` (required) | `string` |  | The word or name it shows, on one line, with the sun as its full stop. It's text in the page, read and copied as any other. |
| `as` | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6" \| "p" \| "span"` | `"p"` | The element the text is, such as a heading. |
| `interactive` | `boolean` | `true` | Whether the sun follows the pointer, and goes to where a finger taps. |
| `fit` | `boolean` | `true` | Sets the word's size, once the page's script has run, so that it and the sun fill the box from side to side. Without it, the size is `--nuv-horizon-wordmark-font-size`. |

It also takes the attributes of a `div`, which is what it's drawn as.

## Accessibility

### What the component handles

- **The word is text,** read as any other. The sun, the sky and the shadows are hidden from screen readers.
- **For anyone who asked for less motion,** the sun is already up, and stays at its full stop.
- **Where the browser forces its colors,** only the word is shown.
- **It stops drawing** while it's out of view, and while the sun is still.

### What you need to handle

- **A heading, if it is one.** Pass `as="h2"` or the level that fits the page.

## CSS variables

| Variable | Default | What it sets |
| --- | --- | --- |
| `--nuv-horizon-wordmark-sun` | `var(--color-warning)` | Color of the sun, and of the light it casts on the sky and the ground. |
| `--nuv-horizon-wordmark-shadow` | `var(--color-foreground)` | Color of the letters' shadows. |
| `--nuv-horizon-wordmark-line` | `var(--color-border-strong)` | Color of the horizon. |
| `--nuv-horizon-wordmark-sky` | `0.6em` | Space above the word, for the sun to climb. |
| `--nuv-horizon-wordmark-ground` | `1.2em` | Space under the word, for the shadows. |
| `--nuv-horizon-wordmark-padding` | `0.15em` | Space at either end of the word. |
| `--nuv-horizon-wordmark-fg` | `var(--color-foreground)` | Color of the word. |
| `--nuv-horizon-wordmark-font-size` | `15cqi` | Size of the word, with `fit={false}`, and before the script has fitted it. It follows the box's width. |
| `--nuv-horizon-wordmark-font-weight` | `var(--font-weight-bold)` | Weight of the word. |
| `--nuv-horizon-wordmark-letter-spacing` | `-0.04em` | Space between the letters. |
| `--nuv-horizon-wordmark-sun-size` | `0.3em` | Size of the sun. |

## Classes

| Class | What it's on |
| --- | --- |
| `.nuv-horizon-wordmark` | HorizonWordmark |
| `.nuv-horizon-wordmark__canvas` | The canvas, in the layer. |
| `.nuv-horizon-wordmark__layer` | What's drawn, under the word. |
| `.nuv-horizon-wordmark__sun` | The sun's place at the end of the word, where it's drawn. |
| `.nuv-horizon-wordmark__text` | The word. |
