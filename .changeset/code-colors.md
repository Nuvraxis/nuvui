---
"@nuvui/react": minor
"@nuvui/editor": minor
"@nuvui/chat": patch
---

Code is colored in more than keywords, strings, numbers and comments. Three theme colors are new in `tokens.css`: `--color-code-function`, `--color-code-type` and `--color-code-property`, blue, teal and violet by default. Each reaches 4.5:1 against the page and a surface, in light and dark, and every preset in `themes/` has them, at 7:1 in the high contrast one. `CodeEditor` colors function names with the first, types, classes, namespaces and tag names with the second, and property names, attribute names and the keys of JSON and YAML with the third. Their variables are `--nuv-code-editor-token-function`, `--nuv-code-editor-token-type` and `--nuv-code-editor-token-property`. `CodeBlock`'s Shiki highlighter colors function names, types and attribute names with `--color-code-function`, where they were in the text color before.
