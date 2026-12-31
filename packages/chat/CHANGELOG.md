# @nuvui/chat

## 0.4.1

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

## 0.4.0

### Minor Changes

- [#148](https://github.com/Nuvraxis/nuvui/pull/148) [`cba82b8`](https://github.com/Nuvraxis/nuvui/commit/cba82b84603ef7e9bde242babfd3abc87d4c367d) Thanks [@sajanv88](https://github.com/sajanv88)! - Voice, photos and feedback in a chat.
  
  - `PromptInputVoice` records from the microphone, in every browser. With `transcribe`, the recording is handed to your speech-to-text service and the words it returns go into the field, to be read over and sent. Without it, the recording waits in the box as a voice message and is sent as a file. While it records, the same button stops it, a second one throws it away, and how long it has been going is shown beside them. Nothing can be sent until it's over, and it stops by itself after `maxDuration` seconds. `onError` says when the microphone wasn't allowed, isn't there, or `transcribe` failed. It isn't drawn where the browser can't record.
  - `PromptInputCamera` opens a phone's camera, the one on the back or with `facing="user"` the one facing the person, and adds the photo to the box as a file.
  - `Attachment` plays a sound given as `audio`: a button in place of the icon, a line that fills as it plays, and how long it is in place of the size. Only one plays at a time. A voice message waiting in the prompt box plays the same way.
  - `MessageFeedback` is a thumb up and a thumb down for a reply, toggle buttons of which one at most is pressed. `MessageRetryAction` and `MessageEditAction` are the actions "Try again" and "Edit", with their icons.

## 0.3.0

### Minor Changes

- [#146](https://github.com/Nuvraxis/nuvui/pull/146) [`f3a8601`](https://github.com/Nuvraxis/nuvui/commit/f3a8601d7c3fd921b741b1ebbd32b758a4b62344) Thanks [@sajanv88](https://github.com/sajanv88)! - Every package needs Node 22 or newer, in its `engines` field. It was 18, and 20 for `@nuvui/table`, and both of those are past their end of life. Node is only involved where an app renders on a server or builds. If yours runs on Node 18 or 20, move it to 22 or newer before you upgrade.

### Patch Changes

- Updated dependencies [[`f3a8601`](https://github.com/Nuvraxis/nuvui/commit/f3a8601d7c3fd921b741b1ebbd32b758a4b62344)]:
  - @nuvui/react@0.12.0

## 0.2.3

### Patch Changes

- [#142](https://github.com/Nuvraxis/nuvui/pull/142) [`6f68dfd`](https://github.com/Nuvraxis/nuvui/commit/6f68dfde7a7a712ec2038a6091385de34650411c) Thanks [@sajanv88](https://github.com/sajanv88)! - Code is colored in more than keywords, strings, numbers and comments. Three theme colors are new in `tokens.css`: `--color-code-function`, `--color-code-type` and `--color-code-property`, blue, teal and violet by default. Each reaches 4.5:1 against the page and a surface, in light and dark, and every preset in `themes/` has them, at 7:1 in the high contrast one. `CodeEditor` colors function names with the first, types, classes, namespaces and tag names with the second, and property names, attribute names and the keys of JSON and YAML with the third. Their variables are `--nuv-code-editor-token-function`, `--nuv-code-editor-token-type` and `--nuv-code-editor-token-property`. `CodeBlock`'s Shiki highlighter colors function names, types and attribute names with `--color-code-function`, where they were in the text color before.
- Updated dependencies [[`6f68dfd`](https://github.com/Nuvraxis/nuvui/commit/6f68dfde7a7a712ec2038a6091385de34650411c)]:
  - @nuvui/react@0.11.0

## 0.2.2

### Patch Changes

- Updated dependencies [[`20f9c69`](https://github.com/Nuvraxis/nuvui/commit/20f9c696f944c91c1fd84fef58f5357f18bf46c0)]:
  - @nuvui/react@0.10.0

## 0.2.1

### Patch Changes

- Updated dependencies [[`cd1b218`](https://github.com/Nuvraxis/nuvui/commit/cd1b218dc5bc36f69e00b2deed7c6a7bb05abfe6)]:
  - @nuvui/react@0.9.0

## 0.2.0

### Minor Changes

- [#89](https://github.com/Nuvraxis/nuvui/pull/89) [`23249f5`](https://github.com/Nuvraxis/nuvui/commit/23249f5adb5edd7f2e83429ae7b6de50e4397944) Thanks [@sajanv88](https://github.com/sajanv88)! - `CodeBlock` can type its code out, with `typing`: a character at a time, with a cursor after the last one, over `typingDuration`, after `typingDelay`, and with `typingTrigger="view"` the first time it's scrolled into view. `onTyped` is called once all the code is there. The box has its full size from the start, and a screen reader and the copy button get the whole code. For less motion, and where the browser forces its own colors, the code is all there at once.

### Patch Changes

- Updated dependencies [[`23249f5`](https://github.com/Nuvraxis/nuvui/commit/23249f5adb5edd7f2e83429ae7b6de50e4397944)]:
  - @nuvui/react@0.8.0

## 0.1.3

### Patch Changes

- Updated dependencies [[`edff9a4`](https://github.com/Nuvraxis/nuvui/commit/edff9a4b8620d36176a4875fad6e00e6b53c121d)]:
  - @nuvui/react@0.7.0

## 0.1.2

### Patch Changes

- Updated dependencies [[`15bf3c3`](https://github.com/Nuvraxis/nuvui/commit/15bf3c38570b5b1952dcadc34f90c39ae9fdc592)]:
  - @nuvui/react@0.6.0

## 0.1.1

### Patch Changes

- [#62](https://github.com/Nuvraxis/nuvui/pull/62) [`679eae4`](https://github.com/Nuvraxis/nuvui/commit/679eae458b8565660a5bfbc31a9c1f1bd8d64db8) Thanks [@sajanv88](https://github.com/sajanv88)! - `createShikiHighlighter` colors the first code in a language to the end of each line on a slow machine. Shiki stops a line after half a second, and the first code in a language spends most of that building its patterns, so on a slow phone a line could be left part colored. The first time now gets five seconds.

## 0.1.0

### Minor Changes

- [#55](https://github.com/Nuvraxis/nuvui/pull/55) [`2297f73`](https://github.com/Nuvraxis/nuvui/commit/2297f73598bd6bbe14b076c29471a1caab310d6d) Thanks [@sajanv88](https://github.com/sajanv88)! - A new package, for a conversation with an assistant: the messages, the scrolling around them, the box a prompt is written in, and what a reply comes with.
  
  - `Conversation`, with `ConversationContent`, `ConversationScrollButton` and `ConversationEmpty`. The messages scroll in a box that starts at the latest one and keeps it in view while a reply arrives. When the reader scrolls up it stops following, and a button to go back appears. `useConversation` gives the same to a part of your own.
  - `Message`, with `MessageContent`, `MessageMeta`, `MessageActions`, `MessageAction` and `MessageCopyAction`. The person's own messages sit at the end of the row in a bubble and the assistant's at the start. Each is said to a screen reader with who it's from, and one that's `streaming` is read once it's whole.
  - `MessageLoader`, three dots for the wait before a reply starts.
  - `Markdown`, at `@nuvui/chat/markdown`. A reply's markdown drawn with the library's type: headings, lists, tables, links, quotes and code. HTML in the text is shown as text, unsafe addresses are dropped, and pictures aren't loaded unless `allowImages` says so. With `streaming`, what's open at the end of text that's still arriving is closed for the moment. `closeMarkdown` is the function behind that.
  - `CodeBlock`, code with its language over it and a button that copies it. A `highlighter` you pass in colors it, and `createShikiHighlighter` at `@nuvui/chat/shiki` is one for Shiki, loaded when code is first colored, with colors that are the theme's.
  - `PromptInput`, with `PromptInputTextarea`, `PromptInputToolbar`, `PromptInputTools` and `PromptInputSubmit`. The field grows with its text. Enter sends and Shift with Enter starts a line, the other way round on a touch screen. While it's `busy` nothing is sent, and with `onStop` the button stops the reply.
  - `PromptSuggestions` and `PromptSuggestion`, prompts to start from.
  - `PromptInputAttach` and `PromptInputAttachments`, with which the prompt box takes files: picked, pasted, or dropped on it. They wait in the box and are handed to `onSubmit` with the text, as `onSubmit(text, { files, event })`. `accept`, `maxFiles` and `maxFileSize` turn files away, and `onFilesReject` says which and why.
  - `Attachments` and `Attachment`, a file in a message or waiting to be sent: its name, its size, a picture where there is one, and states for uploading and failed.
  - `Sources`, with `SourcesTrigger`, `SourcesContent` and `Source`. What a reply was drawn from, as a numbered list of links that opens under it.
  - `ToolCall`, with `ToolCallTrigger`, `ToolCallContent`, `ToolCallInput`, `ToolCallOutput`, `ToolCallError` and `ToolCallApproval`. A card for something the assistant did with a tool, with where the call stands in words, what was asked and what came back, and a question with two buttons for a call that waits to be allowed.
  - `Reasoning`, with `ReasoningTrigger`, `ReasoningContent`, `ReasoningSteps` and `ReasoningStep`. The steps the assistant took, open while it works and closed once it has answered, unless the reader chose otherwise.
  - `ThreadList`, with `ThreadListGroup` and `ThreadListItem`. The list of past conversations for a sidebar, built on the core's `ListView`: one Tab stop, arrow keys between conversations, and room for buttons on each row.
  - It takes messages as props and fetches nothing, and uploads nothing. `@nuvui/react` is its peer dependency. `@nuvui/chat/markdown` brings react-markdown and remark-gfm, which only an app that imports that entry loads. `shiki` is an optional peer dependency, for `@nuvui/chat/shiki`.

### Patch Changes

- Updated dependencies [[`0fc08bc`](https://github.com/Nuvraxis/nuvui/commit/0fc08bc21adea0d24f54ef688a3575243d4694a3)]:
  - @nuvui/react@0.5.0
