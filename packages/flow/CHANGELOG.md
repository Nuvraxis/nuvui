# @nuvui/flow

## 0.2.1

### Patch Changes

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

- [#79](https://github.com/Nuvraxis/nuvui/pull/79) [`6eade34`](https://github.com/Nuvraxis/nuvui/commit/6eade340092a56957ed449f592baa40f64ba8eab) Thanks [@sajanv88](https://github.com/sajanv88)! - A new package, for flow diagrams.
  
  - `Flow` draws shapes joined by arrows, as one SVG, in a frame that pans and zooms. A node is a `box`, a `rounded` box, a `circle`, a `diamond` for a decision or a `pill` for a start or an end, in one of five colors, with words that wrap inside it. An edge is `straight`, `curved` or a `step` at right angles, with arrowheads, words on the line, a dashed line, or one that moves.
  - With `editable`, nodes are dragged, onto a grid if you like, joined by dragging from a handle, and removed, with a pointer or the keyboard. `onNodesChange` and `onEdgesChange` are called once per change, a drag when it ends. Kept by you, a change you don't take is undone. `canConnect` decides which links may be made.
  - The diagram is a listbox for a screen reader. The arrow keys go to the nearest node that way, and each node is named for its label, what its shape means and where it leads. A button shows the same diagram as a list of steps.
  - Only what's in view is drawn. From far out, or with too many nodes in view to draw one by one, the diagram is a few paths, one for each color. A pan or a zoom doesn't render React, and a moved node renders itself and its edges and nothing else.
  - Every position is an SVG attribute, so a server sends the diagram whole, and a Content Security Policy without `style-src-attr 'unsafe-inline'` changes nothing.
  - It has no dependencies of its own.
