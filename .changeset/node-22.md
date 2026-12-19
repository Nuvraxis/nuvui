---
"@nuvui/react": minor
"@nuvui/3d": minor
"@nuvui/backgrounds": minor
"@nuvui/barcodes": minor
"@nuvui/charts": minor
"@nuvui/chat": minor
"@nuvui/date-picker": minor
"@nuvui/editor": minor
"@nuvui/emoji": minor
"@nuvui/flow": minor
"@nuvui/icons": minor
"@nuvui/kanban": minor
"@nuvui/map": minor
"@nuvui/media": minor
"@nuvui/org-chart": minor
"@nuvui/scheduler": minor
"@nuvui/table": minor
---

Every package needs Node 22 or newer, in its `engines` field. It was 18, and 20 for `@nuvui/table`, and both of those are past their end of life. Node is only involved where an app renders on a server or builds. If yours runs on Node 18 or 20, move it to 22 or newer before you upgrade.
