---
"@nuvui/react": minor
"@nuvui/chat": patch
"@nuvui/emoji": patch
"@nuvui/map": patch
"@nuvui/media": patch
"@nuvui/scheduler": patch
"@nuvui/table": patch
---

A sixth preset, `blueprint`, and motion of the library's own.

- `themes/blueprint.css` is a deep Prussian blue on cool grays. Its colors are set by hand and held to the same contrast rules as the other presets: a page a touch off white with white surfaces on it, a dark mode in a deep blue slate instead of near-black, and status colors toned to sit with the blue. The default theme doesn't change.
- Four new curves, `--nuv-ease-enter`, `--nuv-ease-exit`, `--nuv-ease-move` and `--nuv-ease-spring`, and `--nuv-duration-spring`. The components in every package now use them in place of Tailwind's `--ease-out`, `--ease-in` and `--ease-in-out`, which keep their values for your own CSS. To keep the old feel, set `--nuv-ease-enter` to `var(--ease-out)`, `--nuv-ease-exit` to `var(--ease-in)` and `--nuv-ease-move` to `var(--ease-in-out)`.
- Popovers, menus, selects, comboboxes, tooltips and hover cards come a few pixels out of the side they open on as they appear. Dialogs and alert dialogs rise a little as they open. Both take a little longer to come in, and leave as quickly as before.
- A button shrinks a little while pressed and springs back on release. `--nuv-button-press-scale` sets how far, and `1` turns it off.
- A switch's thumb settles on a spring, and stretches towards where it's going while pressed. A checkbox's tick is drawn in from its left end, a radio's dot springs in, and both give a little under a press.
- As before, none of it happens for anyone who has asked for less motion.
