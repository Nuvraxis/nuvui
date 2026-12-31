# @nuvui/media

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

## 0.1.4

### Patch Changes

- Updated dependencies [[`6f68dfd`](https://github.com/Nuvraxis/nuvui/commit/6f68dfde7a7a712ec2038a6091385de34650411c)]:
  - @nuvui/react@0.11.0

## 0.1.3

### Patch Changes

- Updated dependencies [[`20f9c69`](https://github.com/Nuvraxis/nuvui/commit/20f9c696f944c91c1fd84fef58f5357f18bf46c0)]:
  - @nuvui/react@0.10.0

## 0.1.2

### Patch Changes

- Updated dependencies [[`cd1b218`](https://github.com/Nuvraxis/nuvui/commit/cd1b218dc5bc36f69e00b2deed7c6a7bb05abfe6)]:
  - @nuvui/react@0.9.0

## 0.1.1

### Patch Changes

- Updated dependencies [[`23249f5`](https://github.com/Nuvraxis/nuvui/commit/23249f5adb5edd7f2e83429ae7b6de50e4397944)]:
  - @nuvui/react@0.8.0

## 0.1.0

### Minor Changes

- [#85](https://github.com/Nuvraxis/nuvui/pull/85) [`4aaa839`](https://github.com/Nuvraxis/nuvui/commit/4aaa83960a25da8abca345f5f5be259cbc42cccf) Thanks [@sajanv88](https://github.com/sajanv88)! - A new package, for video and sound.
  
  - `VideoPlayer` plays a video with its own controls over the browser's own player: play, a seek bar, volume, speed with the pitch kept, picture in picture and fullscreen, from a pointer, a finger or the keyboard. The controls hide while it plays and nothing moves, and come back on a move, a tap or a key.
  - `src` takes a file, the same video in several formats, or several qualities, which fill a quality menu. A change of quality keeps the place.
  - Captions and subtitles from WebVTT tracks are drawn by the player, in the theme and in a size the viewer picks. Chapters, from a track or a list, are gaps along the seek bar, and a thumbnails track gives a frame over it where the pointer hovers.
  - HLS and DASH streams play through hls.js and dashjs, which the app hands over as `hls={() => import("hls.js")}` and `dash={() => import("dashjs")}`, so they're loaded only when a stream plays. A stream's levels fill the quality menu, with Auto first. Safari plays HLS by itself when no library is given. `attachSource` hands over the media element for DRM or a library of the app's own.
  - `facade` puts only the poster and a play button on the page until the first press, and `lazy` loads nothing until the player is near the screen.
  - `persist` keeps the viewer's volume, speed, captions and quality between visits. `exclusive` lets only one player in a group play at a time. `ambient` casts a glow around the frame in the video's own colors.
  - Keyboard shortcuts work while focus is in the player, with a sheet of them on `?`. On a phone, a double tap on either side skips. The lock screen shows the title and controls it.
  - With `controls={false}`, the parts (`MediaPlayButton`, `MediaSeek`, `MediaTime`, `MediaVolume`, `MediaSettings` and the rest) lay out controls of your own.
  - The server sends the video with the browser's own controls, so it plays before the script runs, and nothing the player draws needs a `style` attribute.
  - `AudioPlayer` plays sound with the same sources, streams, keys and settings: one row by default, a podcast's layout with its artwork, title, a larger play button and buttons back 15 seconds and ahead 30, or a voice message small enough for a chat bubble, in the colors of the text around it.
  - `peaks` draws a waveform to seek on in place of the seek bar, with what's played in the accent color. `computePeaks` works them out from a file or a recording in the browser, and `duration` shows a length before anything has loaded.
  - `MediaTranscript` puts a player's captions beside it as text: the line being said is marked and kept in view in its own scroll box, a press on a line plays from there, and the speaker shows where it changes. It reads the captions shown, or the first captions track while none is.
  - It has no dependencies of its own.
