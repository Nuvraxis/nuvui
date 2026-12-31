# @nuvui/effects

## 0.1.1

### Patch Changes

- Updated dependencies [[`8538fad`](https://github.com/Nuvraxis/nuvui/commit/8538fad965751efaa5fc7c99b62c71b94e49d767)]:
  - @nuvui/react@0.13.0

## 0.1.0

### Minor Changes

- [#151](https://github.com/Nuvraxis/nuvui/pull/151) [`649d743`](https://github.com/Nuvraxis/nuvui/commit/649d7439989a8dbd7ae6bdc77085d09623c83eda) Thanks [@sajanv88](https://github.com/sajanv88)! - A new package, for effects on a product's public pages.
  
  - `CurtainIntro` covers the page as it opens with a few words, one after another, then lifts away, its lower edge bending as it's pulled. A press or Escape lifts it at once. `cover="parent"` keeps it in a box of its own.
  - `StackIntro` drops photos onto a pile, and the last opens out to fill the box, with what's laid on it coming up over it. `--nuv-stack-intro-delay` holds it until a curtain has lifted.
  - Both play in CSS, from the HTML the server sends, so they start before the page's script and end even if it never comes.
  - `GlassReveal` brings a picture in through a wall of glass blocks that clears from the middle out, and `PixelReveal` from large blocks of its colors that split until it's sharp. They play the first time they're scrolled into view, or as soon as they're drawn with `trigger="mount"`. The picture is an `img` with its `alt`, and the effect is drawn on a canvas over it.
  - `ImageTrail` puts photos down along the pointer's path, and where a finger taps, under what's laid on the box.
  - `SplitFlap` shows text on cells that flip through the characters between, like a departures board, and a screen reader reads the text as it is.
  - `HorizonWordmark` sets a word on the horizon with a glowing sun as its full stop, sized to fill its box. The sun comes up when it's first seen, lighting the sky and the ground, and follows the pointer, and the letters' long shadows swing round with it.
  - For anyone who asked for less motion, each shows its end: no curtain, the photo open, the picture as it is, the new text at once and the sun at its full stop. Nothing is drawn on a canvas where the browser forces its colors. It has no dependencies of its own.
