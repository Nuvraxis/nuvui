# @nuvui/org-chart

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

## 0.1.1

### Patch Changes

- Updated dependencies [[`6f68dfd`](https://github.com/Nuvraxis/nuvui/commit/6f68dfde7a7a712ec2038a6091385de34650411c)]:
  - @nuvui/react@0.11.0

## 0.1.0

### Minor Changes

- [#132](https://github.com/Nuvraxis/nuvui/pull/132) [`8889578`](https://github.com/Nuvraxis/nuvui/commit/8889578261d988009c43c71ccbf59f69c72eb4a9) Thanks [@sajanv88](https://github.com/sajanv88)! - A new package, for org charts.
  
  - `OrgChart` lays people out under their managers from a flat list, each with an `id` and a `managerId`, in a frame that pans and zooms. Top to bottom, a manager whose reports manage no one has them in a column, so a large company stays narrow. `orientation="horizontal"` grows the chart to the side. Both are mirrored where the page reads right to left.
  - A card has the person's photo, or their initials while it loads and when there's none, with their name, title, department and a badge, such as "On leave". `vacant` makes a card for an open position. `renderCard` draws a card of your own, at `cardSize`.
  - Each manager's card has a button that opens and closes their team, and the card stays where it was while the chart moves around it. `expanded` and `defaultExpanded` say which teams are open, every one by default.
  - A box finds people by name, title or department, without minding case or accents. It opens the teams on the way to a match, moves the view to it and says what it found, and closes the teams it opened again when it goes to another match. `handleRef` has `reveal(id)`, which does the same from your code.
  - The chart is a tree for a screen reader. Each card is an item at its level, named for the person, and the arrow keys follow the lines: to the manager, into the team, and between colleagues. Space opens and closes a team, Enter chooses the person, and a letter goes to the next name that starts with it.
  - The server lays the chart out and sends every card in place. It has no dependencies of its own.
