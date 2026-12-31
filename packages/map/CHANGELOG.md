# @nuvui/map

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

- [#89](https://github.com/Nuvraxis/nuvui/pull/89) [`23249f5`](https://github.com/Nuvraxis/nuvui/commit/23249f5adb5edd7f2e83429ae7b6de50e4397944) Thanks [@sajanv88](https://github.com/sajanv88)! - A map that was moved before React had drawn it with its `center` and `zoom` is no longer moved back to them. An app that keeps the view from `onMove` could see the map jump back to where it started, when it was moved as soon as it loaded.
- Updated dependencies [[`23249f5`](https://github.com/Nuvraxis/nuvui/commit/23249f5adb5edd7f2e83429ae7b6de50e4397944)]:
  - @nuvui/react@0.8.0

## 0.1.2

### Patch Changes

- Updated dependencies [[`edff9a4`](https://github.com/Nuvraxis/nuvui/commit/edff9a4b8620d36176a4875fad6e00e6b53c121d)]:
  - @nuvui/react@0.7.0

## 0.1.1

### Patch Changes

- Updated dependencies [[`15bf3c3`](https://github.com/Nuvraxis/nuvui/commit/15bf3c38570b5b1952dcadc34f90c39ae9fdc592)]:
  - @nuvui/react@0.6.0

## 0.1.0

### Minor Changes

- [#62](https://github.com/Nuvraxis/nuvui/pull/62) [`679eae4`](https://github.com/Nuvraxis/nuvui/commit/679eae458b8565660a5bfbc31a9c1f1bd8d64db8) Thanks [@sajanv88](https://github.com/sajanv88)! - A new package, for a map on MapLibre.
  
  - `MapView`, a map in a box of a set height. `mapStyle` takes the address of a MapLibre style, or the style itself: the tiles are a provider's, and which provider is yours to choose. `defaultCenter` and `defaultZoom` are where it begins, `bounds` is an area to show all of, and `center` and `zoom` move it when they change. `onMove` and `onMoveEnd` say where it is.
  - `MapMarker`, a place on the map, drawn as a pin or as its children. `label` is its name, read in place of the drawing. With `popup` it's a button that opens one, and with `draggable` it's moved by pointer or by the arrow keys, and `onPositionChange` says where it was put.
  - `MapPopup`, a box that points at a place, for one that no marker opens.
  - `MapControls`, the core's buttons over the map: zoom, and optionally a compass, the reader's location and full screen.
  - `MapRoute`, a line through a list of places, for a way that was driven or, with `dashed`, one that's planned. Its colors are the theme's, through `--nuv-map-route-color` and `--nuv-map-route-edge`, and `before` draws it under a layer of the style's.
  - `MapClusters`, many places gathered into one button with a number on it where they're near each other. A press zooms in to where they come apart. Its child is a function that draws a place standing alone, called only for those in view, and `clusterLabel` names a gathering.
  - `mapBoundsOf`, the area that holds a list of places, for `bounds`.
  - `useMap`, the MapLibre map itself, for layers, sources and events.
  - The map is one stop for the Tab key and takes the arrow keys, and each marker that does something is a button. The box says when the map is loading, and when the browser can't draw one.
  - `cooperativeGestures` leaves the wheel and one finger to a page that scrolls.
  - `setMapWorkerUrl` says where MapLibre's worker is, which an app built with a bundler has to do once.
  - MapLibre GL JS is a peer dependency, version 6.4.1 or newer, loaded when a map is first drawn. Its stylesheet isn't needed.
  - `@nuvui/react` is a peer dependency. The package is ESM only, as MapLibre is.
