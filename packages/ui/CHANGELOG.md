# @nuvui/react

## 0.13.0

### Minor Changes

- [#154](https://github.com/Nuvraxis/nuvui/pull/154) [`8538fad`](https://github.com/Nuvraxis/nuvui/commit/8538fad965751efaa5fc7c99b62c71b94e49d767) Thanks [@sajanv88](https://github.com/sajanv88)! - A sixth preset, `blueprint`, and motion of the library's own.
  
  - `themes/blueprint.css` is a deep Prussian blue on cool grays. Its colors are set by hand and held to the same contrast rules as the other presets: a page a touch off white with white surfaces on it, a dark mode in a deep blue slate instead of near-black, and status colors toned to sit with the blue. The default theme doesn't change.
  - Four new curves, `--nuv-ease-enter`, `--nuv-ease-exit`, `--nuv-ease-move` and `--nuv-ease-spring`, and `--nuv-duration-spring`. The components in every package now use them in place of Tailwind's `--ease-out`, `--ease-in` and `--ease-in-out`, which keep their values for your own CSS. To keep the old feel, set `--nuv-ease-enter` to `var(--ease-out)`, `--nuv-ease-exit` to `var(--ease-in)` and `--nuv-ease-move` to `var(--ease-in-out)`.
  - Popovers, menus, selects, comboboxes, tooltips and hover cards come a few pixels out of the side they open on as they appear. Dialogs and alert dialogs rise a little as they open. Both take a little longer to come in, and leave as quickly as before.
  - A button shrinks a little while pressed and springs back on release. `--nuv-button-press-scale` sets how far, and `1` turns it off.
  - A switch's thumb settles on a spring, and stretches towards where it's going while pressed. A checkbox's tick is drawn in from its left end, a radio's dot springs in, and both give a little under a press.
  - As before, none of it happens for anyone who has asked for less motion.

## 0.12.0

### Minor Changes

- [#146](https://github.com/Nuvraxis/nuvui/pull/146) [`f3a8601`](https://github.com/Nuvraxis/nuvui/commit/f3a8601d7c3fd921b741b1ebbd32b758a4b62344) Thanks [@sajanv88](https://github.com/sajanv88)! - Every package needs Node 22 or newer, in its `engines` field. It was 18, and 20 for `@nuvui/table`, and both of those are past their end of life. Node is only involved where an app renders on a server or builds. If yours runs on Node 18 or 20, move it to 22 or newer before you upgrade.

## 0.11.0

### Minor Changes

- [#142](https://github.com/Nuvraxis/nuvui/pull/142) [`6f68dfd`](https://github.com/Nuvraxis/nuvui/commit/6f68dfde7a7a712ec2038a6091385de34650411c) Thanks [@sajanv88](https://github.com/sajanv88)! - Code is colored in more than keywords, strings, numbers and comments. Three theme colors are new in `tokens.css`: `--color-code-function`, `--color-code-type` and `--color-code-property`, blue, teal and violet by default. Each reaches 4.5:1 against the page and a surface, in light and dark, and every preset in `themes/` has them, at 7:1 in the high contrast one. `CodeEditor` colors function names with the first, types, classes, namespaces and tag names with the second, and property names, attribute names and the keys of JSON and YAML with the third. Their variables are `--nuv-code-editor-token-function`, `--nuv-code-editor-token-type` and `--nuv-code-editor-token-property`. `CodeBlock`'s Shiki highlighter colors function names, types and attribute names with `--color-code-function`, where they were in the text color before.

## 0.10.0

### Minor Changes

- [#105](https://github.com/Nuvraxis/nuvui/pull/105) [`20f9c69`](https://github.com/Nuvraxis/nuvui/commit/20f9c696f944c91c1fd84fef58f5357f18bf46c0) Thanks [@sajanv88](https://github.com/sajanv88)! - A toast with an intent has its whole border in the intent's color, instead of a thicker edge on its starting side. `--nuv-toast-accent` still sets the color. `--nuv-toast-accent-width` is gone: remove it where you set it, since nothing reads it now.

## 0.9.0

### Minor Changes

- [#102](https://github.com/Nuvraxis/nuvui/pull/102) [`cd1b218`](https://github.com/Nuvraxis/nuvui/commit/cd1b218dc5bc36f69e00b2deed7c6a7bb05abfe6) Thanks [@sajanv88](https://github.com/sajanv88)! - `ImageZoom`: a picture that's drawn larger where it's pointed at, inside its own box.
  
  - A mouse zooms in while it rests on the picture, and what's in view follows it. A click zooms out, and in again. With `hover={false}`, only a click zooms, and the picture stays zoomed in until the next one.
  - A tap zooms in where the finger is, and a drag then moves around the picture. Until it's zoomed in, a finger on the picture scrolls the page.
  - A toggle button in the corner does the same from the keyboard: Enter or Space zooms in and out, the arrow keys move what's in view, and Escape zooms out. Its name, "Zoom", can be translated with `zoomLabel`.
  - `scale` says how much larger it's drawn, twice by default. `zoomed`, `defaultZoomed` and `onZoomedChange` control it from outside, and `disabled` turns it off.
  - For a visitor who asked for less motion, it zooms at once, without growing.

## 0.8.0

### Minor Changes

- [#89](https://github.com/Nuvraxis/nuvui/pull/89) [`23249f5`](https://github.com/Nuvraxis/nuvui/commit/23249f5adb5edd7f2e83429ae7b6de50e4397944) Thanks [@sajanv88](https://github.com/sajanv88)! - Two new components.
  
  - `ScrollProgress` is a bar that fills as the page, or a box given as `target`, is scrolled. It follows scrolling down the page or along the line, in a right-to-left box too, and stands up with `orientation="vertical"`. It's hidden from screen readers, moves with a transform so a scroll renders nothing in React, and follows the scroll exactly for less motion.
  - `PinnedList` is a list in two groups, pinned at the top and the rest under it. Each `PinnedListItem` has a pin, a toggle button, and pressing it slides the item to the other group while the others make room. Both groups keep the order of `items`. The focus stays on the pin as its item moves, a status region says what was pinned, and every piece of text is a prop. It keeps what's pinned itself, from `defaultPinned`, or you do, with `pinned` and `onPinnedChange`.

## 0.7.0

### Minor Changes

- [#72](https://github.com/Nuvraxis/nuvui/pull/72) [`edff9a4`](https://github.com/Nuvraxis/nuvui/commit/edff9a4b8620d36176a4875fad6e00e6b53c121d) Thanks [@sajanv88](https://github.com/sajanv88)! - `Compare`: two pictures of the same thing, before and after, in one box.
  
  - With `mode="slider"`, the default, a divider shows before on one side and after on the other. It moves only when it's dragged, by its handle or by its line, so a drag anywhere else on the picture scrolls the page. The divider is a slider for screen readers and the keyboard, `position` says how much of before shows, and `orientation="vertical"` puts before on top.
  - With `mode="toggle"`, one picture shows at a time, with a switch under it. The one it hides is hidden from screen readers and can't take focus.
  - The names on the picture, "Before" and "After", and what a screen reader says can be translated. On a right-to-left page, before is on the right.
  - The position is a `style` attribute in the page from the server. Under a Content Security Policy without `style-src-attr 'unsafe-inline'`, the divider is in the middle until the page's script runs.

## 0.6.0

### Minor Changes

- [#68](https://github.com/Nuvraxis/nuvui/pull/68) [`15bf3c3`](https://github.com/Nuvraxis/nuvui/commit/15bf3c38570b5b1952dcadc34f90c39ae9fdc592) Thanks [@sajanv88](https://github.com/sajanv88)! - Three motion effects: `AnimatedNumber`, `TextReveal` and `burstConfetti`. Each is still, or isn't run at all, for anyone who asked for less motion.
  
  - `AnimatedNumber` moves to its new value when the value changes. With `animation="roll"` each digit that changes turns through the digits between, like a counter. With `animation="pop"` the old digit rises out as the new one rises into focus. It takes `FormattedNumber`'s props, rolls through a language's own digits, and is read by a screen reader as one number. The page from the server has the number written out.
  - `TextReveal` takes `lines`, which rise into place one after another, when the page is drawn or, with `trigger="view"`, the first time they're scrolled into view. The text is in the page from the server, and only hidden by the rise itself or once the script knows it's out of view.
  - `burstConfetti(element, options)` throws confetti up from an element, on a canvas over the page that's hidden from screen readers and lets presses through. The pieces take the theme's chart colors, or `colors` of your own. It returns a promise that settles when the last piece is gone.
  - `TextReveal` sets which line is which in a `style` attribute. Under a Content Security Policy without `style-src-attr 'unsafe-inline'`, its lines rise together.

## 0.5.0

### Minor Changes

- [#55](https://github.com/Nuvraxis/nuvui/pull/55) [`0fc08bc`](https://github.com/Nuvraxis/nuvui/commit/0fc08bc21adea0d24f54ef688a3575243d4694a3) Thanks [@sajanv88](https://github.com/sajanv88)! - A new component, `HoloCard`: a 3D tilting card with a pointer-tracked holographic glare and texture overlay, built for membership cards, passes, and collectibles.
  
  - A mouse or a pen moves it. A finger doesn't, and neither does the keyboard. It lies flat for anyone who asked for less motion, and has no shine where the browser forces its own colors.
  - What's in it is ordinary content. The glare and the texture are hidden from screen readers and let presses through.
  - What's on the card rises off its face under the pointer and floats over it as the card tilts. The face's color is the card's, with `--nuv-holo-card-bg`, and the glare and the texture are on the face, under the content.
  - `shine={false}` leaves the glare out, `texture={false}` leaves the embossed texture out, `lift={false}` keeps the content on the face, and `disabled` keeps it flat.
  - The tilt, the corners, the depth, the speed and the shine's colors are CSS variables. The shine's band is made of the theme's own colors.

## 0.4.0

### Minor Changes

- [#47](https://github.com/Nuvraxis/nuvui/pull/47) [`a533ceb`](https://github.com/Nuvraxis/nuvui/commit/a533ceb07066fbf4324af1e59a47bbe1a3022605) Thanks [@sajanv88](https://github.com/sajanv88)! - A new component.
  
  - `Carousel` is slides to move through by dragging or with buttons: the photographs of a product, the steps of a tour, cards that don't fit in a row. Its parts are `CarouselContent` and `CarouselItem` for the slides, `CarouselPrevious` and `CarouselNext`, `CarouselDots`, `CarouselThumbnails` with `CarouselThumbnail`, and `CarouselPlayPause`. It moves sideways or up and down, can loop, can show several slides at once, and can be kept by you with `index` and `onIndexChange`.
  - A slide that's out of sight can't be reached with Tab or read by a screen reader. A screen reader is told which slide it's at when a button moves it. With `autoplay` it waits under the pointer, stops when the keyboard reaches it, and doesn't start for someone who has asked for less motion.
  - It's built on `embla-carousel-react`, which is now a dependency of `@nuvui/react`.

- [#47](https://github.com/Nuvraxis/nuvui/pull/47) [`54da14b`](https://github.com/Nuvraxis/nuvui/commit/54da14bad36f5cb70aabfed872e55bfbf6a9ea3e) Thanks [@sajanv88](https://github.com/sajanv88)! - A new component.
  
  - `ColorPicker` picks a color, as `#rrggbb`. It's built from parts: a trigger that opens a popover, an area and a hue slider to pick with, a field to type into, and presets. Use all of them, or only a row of presets, or put the panel in the page with no popover. `onValueChange` follows a drag and `onValueCommit` is called once it ends, which is the place to save from. With `name` the color goes into a form. `parseHex`, `hexToHsv` and `hsvToHex` are exported for working with a color yourself.

- [#47](https://github.com/Nuvraxis/nuvui/pull/47) [`c473abb`](https://github.com/Nuvraxis/nuvui/commit/c473abba2b75289298fde9f901f712dda2be3f53) Thanks [@sajanv88](https://github.com/sajanv88)! - A new component.
  
  - `ListView`, with `ListViewItem`, is a list whose rows can be selected and can each hold buttons and links: people to message, requests to approve. The arrow keys move between rows and Tab goes into the row it's at, so a long list with buttons in every row is one stop for Tab. One row or several can be selected, a letter goes to the next row that starts with it, and `onAction` is called when Enter is pressed on a row.

- [#47](https://github.com/Nuvraxis/nuvui/pull/47) [`baa088b`](https://github.com/Nuvraxis/nuvui/commit/baa088b5070cf8fbec4c1517652c4da94b6aeb53) Thanks [@sajanv88](https://github.com/sajanv88)! - A new component.
  
  - `Resizable`, with `ResizablePanel` and `ResizableHandle`, is panels with a handle between them to drag, side by side or one above another: a list beside what's chosen from it, an editor above its output. Panels have a least and a greatest size, can fold away, and can hold more panels lying the other way. A handle is moved with the arrow keys as well as a pointer, and what takes a finger is 44 pixels wide however thin the line. `useResizableLayout` keeps the sizes in the browser between visits, and works on a page drawn on a server.
  - It's built on `react-resizable-panels`, which is now a dependency of `@nuvui/react`. Three things are added to what that does: a panel folded to nothing is out of reach of Tab, a panel that scrolls plain text can be scrolled from the keyboard, and the handles of a disabled `Resizable` say they're disabled.

- [#47](https://github.com/Nuvraxis/nuvui/pull/47) [`4e67dd6`](https://github.com/Nuvraxis/nuvui/commit/4e67dd6368fb7914f4df6d75de10c3f67d631adc) Thanks [@sajanv88](https://github.com/sajanv88)! - Rows of a Tree can be moved.
  
  - Give `Tree` an `onMove` and its rows can be dragged with a mouse, picked up with a finger held down for a moment, or walked up and down with Alt and an arrow key. The tree tells you what moved and where to, as a `TreeMove`: the rows' `values`, the `target` row, and `"before"`, `"after"` or `"inside"` it. You change your data to match. Without `onMove` nothing about the tree changes.
  - `canDrop` says where rows may go, for a tree where only a folder holds things. A selected row takes every selected row with it. A drag held over a closed row opens it, a drag near the edge scrolls, and Escape puts the rows back.
  - After a move, focus stays on the row and a screen reader is told where it went. `getMoveText` puts that in another language.
  - With `onMove`, the tree draws a `status` element beside itself. If your styles count the tree's siblings, that's one more.

### Patch Changes

- [#47](https://github.com/Nuvraxis/nuvui/pull/47) [`11890f4`](https://github.com/Nuvraxis/nuvui/commit/11890f422f7d2844a4aebb3e60f6fd1311432a80) Thanks [@sajanv88](https://github.com/sajanv88)! - Mirroring for right-to-left pages now works in a Next.js build.
  
  - What has to be mirrored where a page reads right to left was written with `:dir(rtl)`: the arrows of Breadcrumb, Pagination, Tree, submenus and the data table, the side a Sheet and a Sidebar slide in from, the bars of Progress and HoldToConfirm, the sweep of TextShimmer and the ends of a range in Calendar. A build that supports browsers without `:dir()`, which is Next.js by default, rewrites that to a list of `:lang()` selectors, so none of it was mirrored on a page that set `dir="rtl"` without one of those languages. These rules now go by the `dir` attribute, on the element or around it. That also works in Chrome before 120, which has no `:dir()`.
  - A new `rtl` mixin in `@nuvui/react/scss/mixins` writes the same selector for your own styles.

## 0.3.0

### Minor Changes

- [#36](https://github.com/Nuvraxis/nuvui/pull/36) [`1d694d4`](https://github.com/Nuvraxis/nuvui/commit/1d694d4ea838cd27ee5d728a786365adabadcc8e) Thanks [@sajanv88](https://github.com/sajanv88)! - A new component, and additions to two.
  
  - `Navbar`, with `NavbarBrand`, `NavbarNav`, `NavbarLink`, `NavbarActions` and `NavbarMenu`, is the bar across the top of a site or an app. Its links are in the bar on a wide screen and in a panel behind a button on a narrow one, at a breakpoint you choose. It can stay at the top, and can slide out of the way while the page scrolls down.
  - `Sheet` can be swiped away. `swipe` on `SheetContent` lets a finger drag it towards its edge, and `stops` gives it sizes to rest at on the way, with `stop`, `defaultStop` and `onStopChange` to control which. `SheetHandle` is a new part: the bar a sheet is dragged by, which goes to the next stop when pressed.
  - `SelectTrigger` has a `variant`. `"inline"` is a select with no box that sits in a sentence, at the size of the text around it.

- [#36](https://github.com/Nuvraxis/nuvui/pull/36) [`ed5ade6`](https://github.com/Nuvraxis/nuvui/commit/ed5ade6f5f81978aab12cc6babaa6cb916cf6b1b) Thanks [@sajanv88](https://github.com/sajanv88)! - Four new components.
  
  - `ActionBar`, with `ActionBarSelection`, is a bar that appears while something is selected, with your buttons for what can be done to it. It can be fixed to the bottom of the window, stuck to the bottom of what scrolls, or left in place, and it tells a screen reader how much is selected.
  - `HoldToConfirm` is a button that acts only after it's been held down, with the wait drawn along its edge. Holding Space or Enter works too, and a screen reader or a switch confirms with a second press.
  - `TableOfContents` is the headings of a page as a list of links, with the one being read marked as the page scrolls.
  - `TextShimmer` is text with a highlight that moves across it, for a short wait. It's still for anyone who asked for less motion.
  
  `Rating` now takes the up and down arrow keys as well as left and right, as its page said it did. `NumberField` submits the number that was just typed when Enter is pressed in Firefox, where it had sent the one before.

- [#36](https://github.com/Nuvraxis/nuvui/pull/36) [`078bb29`](https://github.com/Nuvraxis/nuvui/commit/078bb29c3fa15fc7a65c7d6a1075e46b87ee0744) Thanks [@sajanv88](https://github.com/sajanv88)! - A new component.
  
  - `Tree`, with `TreeItem`, is rows that open to show more rows: files in folders, the teams of a company. The arrow keys move through it, a letter goes to the next row that starts with it, and one row or several can be selected. Which rows are open and which are selected can each be left to the tree or kept by you.

## 0.2.0

### Minor Changes

- [#29](https://github.com/Nuvraxis/nuvui/pull/29) [`adfcd97`](https://github.com/Nuvraxis/nuvui/commit/adfcd978c029bfa747be1d3ca2952d4b8df5d409) Thanks [@sajanv88](https://github.com/sajanv88)! - Five new components, for dashboards and lists.
  
  - `FormattedNumber` writes a number for a language and region: grouped digits, a currency, a percentage or a short form. `formatNumber` gives the same text as a string.
  - `Trend` says which way a number moved and by how much, with an arrow, a color and the direction in words for a screen reader. `good="down"` is for numbers where less is better.
  - `Stat`, with `StatLabel`, `StatValue`, `StatDescription` and `StatChart`, is one figure on a dashboard, and `StatGroup` sets several side by side.
  - `Timeline`, with `TimelineItem`, `TimelineMarker`, `TimelineContent`, `TimelineTitle`, `TimelineDescription` and `TimelineTime`, is a list of events on a line.
  - `Item`, with `ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription` and `ItemActions`, is a row with something at each end, and `ItemGroup` is a list of them.

- [#30](https://github.com/Nuvraxis/nuvui/pull/30) [`5489f1e`](https://github.com/Nuvraxis/nuvui/commit/5489f1e191c9ad8325e26c0c03fdf9b81c56f74a) Thanks [@sajanv88](https://github.com/sajanv88)! - Four new components, for forms and for progress through one.
  
  - `NumberField` is a field for a number that can be typed or stepped, with a button at each end, limits, a step size, and the number written for a language and region. It reads what's typed by the same rules, and submits the plain number.
  - `Rating` is stars to choose from, as a radio group, or with `readOnly` a picture of a rating that can fill part of a star.
  - `Stepper`, with `StepperItem`, `StepperIndicator`, `StepperContent`, `StepperTitle` and `StepperDescription`, shows which steps are done, which is current and which are still to come, across or down.
  - `CheckboxCard` and `RadioCard`, with `ChoiceCardTitle` and `ChoiceCardDescription`, are a checkbox and a radio button drawn as a card that can be pressed anywhere.

## 0.1.1

### Patch Changes

- [#26](https://github.com/Nuvraxis/nuvui/pull/26) [`3e9922d`](https://github.com/Nuvraxis/nuvui/commit/3e9922d8100e8fba75ae5cc354d8d79fb00bfdf1) Thanks [@sajanv88](https://github.com/sajanv88)! - Each package's README said the package hadn't been released and that the docs would live at nuvui.nuvraxis.com. It now gives the install command and links to the docs, which are there.

## 0.1.0

### Minor Changes

- [#18](https://github.com/Nuvraxis/nuvui/pull/18) [`96ea5b0`](https://github.com/Nuvraxis/nuvui/commit/96ea5b066337f2af55990c7c1ab5d2b6167c689d) Thanks [@sajanv88](https://github.com/sajanv88)! - A pass over the names before they're frozen.
  
  - `asChild` is no longer in the types of a part that puts something of its own beside its children, where it could never work: `DialogContent`, `SheetContent`, `PopoverContent`, `TooltipContent`, `SelectTrigger`, `SelectContent`, `SelectItem`, `Checkbox`, `Switch`, `RadioGroupItem`, `Slider`, `Progress`, `ScrollArea`, `OtpField`, `AccordionTrigger`, `AccordionContent`, `NavigationMenu`, `NavigationMenuTrigger`, the checkbox items, radio items and submenu triggers of the three menus, and the parts of `Combobox` and `Command` that hold a list or a status.
  - `Slider`'s `valueText` is now `getValueLabel`, the name `Progress` has for the same thing.
  - A menu item's plain `intent` is `"neutral"`, as on `Badge` and a toast. It was `"default"`. This is on `DropdownMenuItem`, `ContextMenuItem` and `MenubarItem`.
  - A toast takes the intents `"info"` and `"warning"`, as `Alert` does. A warning toast interrupts a screen reader, as a danger toast and a warning alert do.

- [#8](https://github.com/Nuvraxis/nuvui/pull/8) [`f1888c3`](https://github.com/Nuvraxis/nuvui/commit/f1888c3dd1ae3d577a019a5e90736cddbbbea98e) Thanks [@sajanv88](https://github.com/sajanv88)! - Three components built from the others: a combobox, a command list and a sidebar.
  
  - `Combobox`, with `ComboboxTrigger`, `ComboboxValue`, `ComboboxContent`, `ComboboxItem`, `ComboboxGroup`, `ComboboxSeparator`, `ComboboxEmpty` and `ComboboxLoading`: a select with a search field. It holds one value, or several with `multiple`, and sends them with a form when it has a `name`. An option stays while its text contains what was typed, whatever the case and the accents, and `filter` changes that. `comboboxFilter` is the default one.
  - `Command`, with `CommandInput`, `CommandList`, `CommandItem`, `CommandGroup`, `CommandSeparator`, `CommandShortcut`, `CommandEmpty` and `CommandLoading`: a search field over a list of commands. `CommandDialog` puts it in a dialog, and its `shortcut` opens and closes it with Ctrl or Command and a letter.
  - `Sidebar`, with `SidebarProvider`, `SidebarMain`, `SidebarTrigger`, `SidebarHeader`, `SidebarContent`, `SidebarFooter`, `SidebarGroup`, `SidebarGroupLabel`, `SidebarSeparator`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton`, `SidebarMenuBadge`, `SidebarMenuSub`, `SidebarMenuSubItem` and `SidebarMenuSubButton`, and the `useSidebar` hook. It collapses to a strip of icons or off the screen, is a panel over the page below the `md` breakpoint, and remembers its state in a cookie named `nuv-sidebar`. Ctrl+B or Command+B collapses and expands it.
  
  Combobox and Command use [cmdk](https://github.com/pacocoursey/cmdk) 1.1.1 for the list and its filtering, which is a new dependency. Three things differ from cmdk on its own:
  
  - The search field's `aria-activedescendant` always names the active option. cmdk leaves it empty until an arrow key is pressed, and after a letter is erased it names the wrong option.
  - The separator is decoration, hidden from screen readers. cmdk's has `role="separator"`, which a list of options isn't allowed to hold.
  - "No results" and "Loading" are put in a status region next to the list, so a screen reader says them.
  
  `@radix-ui/react-use-controllable-state` is a direct dependency now. It was already installed through the other Radix packages.

- [#7](https://github.com/Nuvraxis/nuvui/pull/7) [`593695e`](https://github.com/Nuvraxis/nuvui/commit/593695e160e11aa9dd63d6f47ce4cdb4093ac63e) Thanks [@sajanv88](https://github.com/sajanv88)! - Fifteen components for display and layout, and a provider for right-to-left apps.
  
  - `Card`, with `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent` and `CardFooter`.
  - `Badge`: a short label, with `intent` and a `variant` of `"solid"` or `"outline"`.
  - `Alert`, with `AlertTitle`, `AlertDescription` and `AlertActions`: a message in the page, with an icon for each `intent`. `warning` and `danger` have `role="alert"`, and `info` and `success` have `role="status"`.
  - `Avatar`, with `AvatarImage`, `AvatarFallback` and `AvatarGroup`.
  - `Empty`, with `EmptyMedia`, `EmptyTitle`, `EmptyDescription` and `EmptyActions`: what a screen shows when there's nothing to list.
  - `Skeleton`: a placeholder for content that's loading, as a block, a line of text or a circle.
  - `Spinner`: a status with a label for screen readers. With an empty label it's decoration.
  - `Progress`: a bar for a known amount, or a moving one when `value` is left out.
  - `Kbd`: a key on the keyboard.
  - `Separator`: a line, across or upright. It's decorative unless told otherwise, which is the opposite of the Radix primitive's default.
  - `AspectRatio`: a box that keeps its shape. The ratio is a prop, or a CSS variable that a media query can change.
  - `Collapsible`, with `CollapsibleTrigger` and `CollapsibleContent`.
  - `ScrollArea`: a box that scrolls, with a scrollbar drawn the same everywhere. It shows the scrollbar whenever there's something to scroll, and it's a tab stop with a name while nothing inside it can take focus.
  - `Toolbar`, with `ToolbarButton`, `ToolbarLink`, `ToolbarSeparator`, `ToolbarToggleGroup` and `ToolbarToggleItem`. A toggle group inside it is a group and not a second toolbar.
  - `VisuallyHidden`: text for screen readers. With `focusable` it shows while it has focus, for a skip link.
  - `DirectionProvider` and `useDirection`, also at `@nuvui/react/direction`. The styles follow the `dir` attribute by themselves. The provider is what makes the arrow keys, sliders and submenus follow it too.
  
  `AspectRatio` and `VisuallyHidden` are plain CSS and don't use the Radix primitives of the same name.
  
  The Radix packages are all moved to their current releases. The two that are pinned, behind `OtpField` and `PasswordInput`, are now 0.1.17 and 0.1.12.

- [`4fd9569`](https://github.com/Nuvraxis/nuvui/commit/4fd9569dd181fb77194aebdcca84ed76247d0884) Thanks [@sajanv88](https://github.com/sajanv88)! - First components, along with the design tokens and base styles they're built on: Accordion, Button, Checkbox, Dialog, DropdownMenu, Popover, Select, Switch, Tabs, Toast and Tooltip.
  
  Toast comes with a `toast()` function that can be called from any client component, and a `Toaster` that shows what it sends.

- [#4](https://github.com/Nuvraxis/nuvui/pull/4) [`28459a2`](https://github.com/Nuvraxis/nuvui/commit/28459a2bb5bbab719610be3a7cdd95078bae10c7) Thanks [@sajanv88](https://github.com/sajanv88)! - Fifteen components for forms.
  
  - `Label`, `Input`, `Textarea` and `NativeSelect`: the browser's own elements with the library's styles. `Textarea` has `autoResize`, which grows it with its text.
  - `Field`, with `FieldLabel`, `FieldControl`, `FieldDescription` and `FieldError`: ties a label, a hint and an error message to any control, with the ids and ARIA attributes filled in. It takes its error from you, so it works with any form library.
  - `Fieldset` and `FieldsetLegend`: a named group of fields.
  - `InputGroup`, with `InputGroupAddon` and `InputGroupButton`: text, icons and small buttons inside an input's box.
  - `PasswordInput`: a password field with a button that shows what was typed.
  - `OtpField`: a row of boxes for a one-time code.
  - `RadioGroup` and `RadioGroupItem`.
  - `Slider`, with one handle or several.
  - `Toggle`, and `ToggleGroup` with `ToggleGroupItem`.
  - `ButtonGroup`: joins buttons, inputs and select triggers into one strip.
  - `FileUpload`: a drop area around a file input, with a list of the chosen files and limits on type, size and count.
  
  `PasswordInput` and `OtpField` wrap Radix primitives that are still at version 0.1. The package pins those two to an exact version.
  
  Changed in existing components:
  
  - Button, Checkbox, Switch and the Select trigger now fade when the browser disables them, as it does inside a `<fieldset disabled>`. Before, only their own `disabled` prop did.
  - `SelectTrigger` no longer passes a `required` prop on to its button, which has no such attribute. Set `required` on `Select`.

- [#5](https://github.com/Nuvraxis/nuvui/pull/5) [`803ca37`](https://github.com/Nuvraxis/nuvui/commit/803ca371a159e47e0b883445e25a351bcb84ee7b) Thanks [@sajanv88](https://github.com/sajanv88)! - Eight components for overlays, menus and navigation.
  
  - `AlertDialog`, with `AlertDialogContent`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogAction` and `AlertDialogCancel`: a dialog that asks one question. A click outside doesn't close it, and focus starts on the button that changes nothing. Its two buttons are the library's `Button` and take its props.
  - `Sheet`, with `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetBody`, `SheetFooter` and `SheetClose`: a panel that slides in from an edge of the screen. `side` is `"start"`, `"end"`, `"top"` or `"bottom"`, and follows the reading direction.
  - `HoverCard`, with `HoverCardTrigger` and `HoverCardContent`: a preview of where a link leads, shown when the pointer rests on it.
  - `ContextMenu`, with the same parts as `DropdownMenu`: a menu that opens on a right click, or on a long press on a touch screen.
  - `Menubar`, with `MenubarMenu`, `MenubarTrigger`, `MenubarContent` and the same items as `DropdownMenu`: a row of menus for an application.
  - `NavigationMenu`, with `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger`, `NavigationMenuContent` and `NavigationMenuLink`: a row of links for a site's header, where some entries open a panel of more links.
  - `Breadcrumb`, with `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator` and `BreadcrumbEllipsis`.
  - `Pagination`, with `PaginationList`, `PaginationItem`, `PaginationLink`, `PaginationPrevious`, `PaginationNext` and `PaginationEllipsis`, and a function, `paginationRange`, that works out which page numbers to show.
  
  Each has variables of its own. An alert dialog doesn't read `--nuv-dialog-*`, and a context menu doesn't read `--nuv-dropdown-menu-*`.
  
  Three things differ from the Radix primitives underneath:
  
  - A click on a `NavigationMenuTrigger` whose panel the pointer has just opened leaves the panel open. Radix closes it there.
  - A menu in a `Menubar` has no exit animation. With one, moving to the next menu closed the whole bar.
  - A tap on a `HoverCardTrigger` no longer makes Chrome log "Unable to preventDefault inside passive event listener invocation".
  
  Added to an existing component:
  
  - `DropdownMenuShortcut`: the keys that do the same as an item, shown at the end of its row. `ContextMenu` and `Menubar` have the same part. It's hidden from screen readers, so set `aria-keyshortcuts` on the item as well.

- [`e4fef87`](https://github.com/Nuvraxis/nuvui/commit/e4fef8740a1021d9f55c3ddf049412b44cb4c557) Thanks [@sajanv88](https://github.com/sajanv88)! - Five presets ship as `@nuvui/react/themes/<name>.css`: `ink`, `ledger`, `meadow`, `ember` and `high-contrast`. Import one and put `data-preset="<name>"` on `<html>` or on any element. Each sets every semantic color for light and dark, the radius scale and a density. Presets and `data-theme` can be nested in any order.
  
  Density: `data-density="compact"`, `"default"` or `"comfortable"` sets how tall controls are with a mouse or trackpad. Touch screens keep their 44 pixel targets at every density.
  
  New tokens: `--nuv-border-width`, `--nuv-disabled-opacity`, `--nuv-touch-size`, `--nuv-control-height-sm`, `-md` and `-lg`, and eight chart colors, `--color-chart-1` to `--color-chart-8`. The components now read these where they had fixed values, so the defaults look the same and each can be changed in one place. `--nuv-light` and `--nuv-dark` are two switches for writing a value that holds both modes.
  
  New component variables: `--nuv-tabs-indicator-width` and `--nuv-toast-accent-width`.
  
  A primary or danger button now moves away from its text color on hover: darker under white text, lighter under dark text. In the default theme that looks as it did. With a primary color that takes dark text, such as orange, hovering used to make the text harder to read.

- [#3](https://github.com/Nuvraxis/nuvui/pull/3) [`e47ff84`](https://github.com/Nuvraxis/nuvui/commit/e47ff846062fb1a742ff56d4021a06a8a5eebbc5) Thanks [@sajanv88](https://github.com/sajanv88)! - Toast shows three toasts at a time and holds the rest back until one closes. `Toaster` has a `limit` prop to change the number.
  
  Dialog has two new parts, `DialogHeader` and `DialogBody`. With a body, the title and the buttons stay in view while the content scrolls.
  
  Popover can draw an arrow that points at its trigger, with `showArrow`. Its content now sits inside a `nuv-popover__body` element, which has the padding and does the scrolling.
  
  A dialog body or a popover that scrolls, and has nothing inside that takes focus, becomes a tab stop so it can be scrolled from the keyboard.

### Patch Changes

- [#11](https://github.com/Nuvraxis/nuvui/pull/11) [`c59eabf`](https://github.com/Nuvraxis/nuvui/commit/c59eabfef3028bd4d4a0417ca88dc88d978f706d) Thanks [@sajanv88](https://github.com/sajanv88)! - `Select` has a new variable, `--nuv-select-content-max-height`, for the most height its list takes before it scrolls. The list still never goes past the room on the screen.
