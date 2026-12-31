# @nuvui/emoji

## 0.2.1

### Patch Changes

- [#154](https://github.com/Nuvraxis/nuvui/pull/154) [`8538fad`](https://github.com/Nuvraxis/nuvui/commit/8538fad965751efaa5fc7c99b62c71b94e49d767) Thanks [@sajanv88](https://github.com/sajanv88)! - A sixth preset, `blueprint`, and motion of the library's own.
  
  - `themes/blueprint.css` is a deep Prussian blue on cool grays. Its colors are set by hand and held to the same contrast rules as the other presets: a page a touch off white with white surfaces on it, a dark mode in a deep blue slate instead of near-black, and status colors toned to sit with the blue. The default theme doesn't change.
  - Four new curves, `--nuv-ease-enter`, `--nuv-ease-exit`, `--nuv-ease-move` and `--nuv-ease-spring`, and `--nuv-duration-spring`. The components in every package now use them in place of Tailwind's `--ease-out`, `--ease-in` and `--ease-in-out`, which keep their values for your own CSS. To keep the old feel, set `--nuv-ease-enter` to `var(--ease-out)`, `--nuv-ease-exit` to `var(--ease-in)` and `--nuv-ease-move` to `var(--ease-in-out)`.
  - Popovers, menus, selects, comboboxes, tooltips and hover cards come a few pixels out of the side they open on as they appear. Dialogs and alert dialogs rise a little as they open. Both take a little longer to come in, and leave as quickly as before.
  - A button shrinks a little while pressed and springs back on release. `--nuv-button-press-scale` sets how far, and `1` turns it off.
  - A switch's thumb settles on a spring, and stretches towards where it's going while pressed. A checkbox's tick is drawn in from its left end, a radio's dot springs in, and both give a little under a press.
  - As before, none of it happens for anyone who has asked for less motion.
- Updated dependencies [[`8538fad`](https://github.com/Nuvraxis/nuvui/commit/8538fad965751efaa5fc7c99b62c71b94e49d767)]:
  - @nuvui/react@0.13.0

## 0.2.0

### Minor Changes

- [#146](https://github.com/Nuvraxis/nuvui/pull/146) [`f3a8601`](https://github.com/Nuvraxis/nuvui/commit/f3a8601d7c3fd921b741b1ebbd32b758a4b62344) Thanks [@sajanv88](https://github.com/sajanv88)! - Every package needs Node 22 or newer, in its `engines` field. It was 18, and 20 for `@nuvui/table`, and both of those are past their end of life. Node is only involved where an app renders on a server or builds. If yours runs on Node 18 or 20, move it to 22 or newer before you upgrade.

### Patch Changes

- Updated dependencies [[`f3a8601`](https://github.com/Nuvraxis/nuvui/commit/f3a8601d7c3fd921b741b1ebbd32b758a4b62344)]:
  - @nuvui/react@0.12.0

## 0.1.6

### Patch Changes

- Updated dependencies [[`6f68dfd`](https://github.com/Nuvraxis/nuvui/commit/6f68dfde7a7a712ec2038a6091385de34650411c)]:
  - @nuvui/react@0.11.0

## 0.1.5

### Patch Changes

- Updated dependencies [[`20f9c69`](https://github.com/Nuvraxis/nuvui/commit/20f9c696f944c91c1fd84fef58f5357f18bf46c0)]:
  - @nuvui/react@0.10.0

## 0.1.4

### Patch Changes

- Updated dependencies [[`cd1b218`](https://github.com/Nuvraxis/nuvui/commit/cd1b218dc5bc36f69e00b2deed7c6a7bb05abfe6)]:
  - @nuvui/react@0.9.0

## 0.1.3

### Patch Changes

- Updated dependencies [[`23249f5`](https://github.com/Nuvraxis/nuvui/commit/23249f5adb5edd7f2e83429ae7b6de50e4397944)]:
  - @nuvui/react@0.8.0

## 0.1.2

### Patch Changes

- Updated dependencies [[`edff9a4`](https://github.com/Nuvraxis/nuvui/commit/edff9a4b8620d36176a4875fad6e00e6b53c121d)]:
  - @nuvui/react@0.7.0

## 0.1.1

### Patch Changes

- [#68](https://github.com/Nuvraxis/nuvui/pull/68) [`15bf3c3`](https://github.com/Nuvraxis/nuvui/commit/15bf3c38570b5b1952dcadc34f90c39ae9fdc592) Thanks [@sajanv88](https://github.com/sajanv88)! - `@nuvui/emoji` asks for `@nuvui/react` 0.5, the version the core is at. 0.1.0 asked for 0.4, so npm refused to install it beside the core, and pnpm warned that its peer wasn't met.
- Updated dependencies [[`15bf3c3`](https://github.com/Nuvraxis/nuvui/commit/15bf3c38570b5b1952dcadc34f90c39ae9fdc592)]:
  - @nuvui/react@0.6.0

## 0.1.0

### Minor Changes

- [#62](https://github.com/Nuvraxis/nuvui/pull/62) [`679eae4`](https://github.com/Nuvraxis/nuvui/commit/679eae458b8565660a5bfbc31a9c1f1bd8d64db8) Thanks [@sajanv88](https://github.com/sajanv88)! - A new package, for picking an emoji.
  
  - `EmojiPicker`, a panel with a search box, the emoji in their groups, a row of buttons that jump to a group, a choice of skin tone, and the ones picked before. `onEmojiSelect` is called with the emoji as text.
  - It draws the device's own emoji, as text. There's no artwork to load or to license. `emojiVersion` says how new an emoji may be to be listed, 15 by default, and flags are left out where the device doesn't draw them.
  - Only the rows in view are drawn. The list is a grid with one stop for the Tab key: the arrow keys, Home, End and the page keys move over it, Enter picks, and each emoji is read by its name.
  - A search looks in each emoji's name and the other words it's found by, and says how many it found. Enter in the search box picks the first.
  - The skin tone and the last sixteen emoji picked are remembered in the browser's local storage, under `storageKey`. `skinTone` and `recent`, with their change handlers, are for keeping them yourself.
  - `data` takes a list of your own, for another language or for fewer emoji, and `labels` the picker's own words.
  - The list it comes with is loaded when a picker is first drawn. It's written from emojibase-data, which is MIT, and nothing is installed with the package but the package.
  - `EmojiReaction`, a button with an emoji and how many reacted with it, for the row of reactions under a message. `pressed` says the reader is one of them, and `onPressedChange` is called when it's pressed. The count is yours. It's read by the emoji's name and the count, and it comes without the picker from `@nuvui/emoji/emoji-reaction`.
  - `@nuvui/react` is a peer dependency.
