<!-- Written by apps/docs/scripts/agent-skill.mjs from apps/docs/content/docs/chat/attachment.mdx. Don't edit it here: run `pnpm skill`. -->

# Attachment

A file shown in a message or waiting in the prompt box, with its name, its size, a picture where there is one, and a button that takes it out.

Use an attachment for each file that goes with a message: the ones a person sent, the ones an assistant made, and the ones waiting in the [prompt box](prompt-input.md) to be sent.

```tsx
import { Attachment, Attachments, Message, MessageContent } from "@nuvui/chat";

// A picture that needs no server: three bars of a chart.
const chart = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect width="36" height="36" fill="#e5e7eb"/><path d="M8 28V18h5v10zm8 0V10h5v18zm8 0V15h5v13z" fill="#374151"/></svg>',
)}`;

export default function Example() {
  return (
    <div style={{ inlineSize: "100%", maxInlineSize: 520 }}>
      <Message from="user">
        <MessageContent>
          Here are the two files. Is the total in the chart right?
        </MessageContent>
        <Attachments aria-label="Files with this message">
          <Attachment
            name="october-invoices.pdf"
            detail="PDF"
            size={248_000}
            href="#october-invoices"
          />
          <Attachment
            name="revenue-by-month.png"
            size={86_400}
            src={chart}
            href="#revenue-by-month"
          />
        </Attachments>
      </Message>
    </div>
  );
}
```

## Install

```sh
pnpm add @nuvui/chat @nuvui/react
```

## Import

```tsx
import { Attachment, Attachments } from "@nuvui/chat";
```

The styles come from `@nuvui/chat/styles.css`, which you load once for the whole app, after `@nuvui/react/styles.css`. [Chat](index.md) covers that.

```tsx
<Attachments aria-label="Files with this message">
  <Attachment name="october-invoices.pdf" detail="PDF" size={248000} />
</Attachments>
```

## Parts

| Part | What it is |
| --- | --- |
| `Attachments` | The list. The files sit side by side and wrap. |
| `Attachment` | One file. |

## What a file shows

`name` is the only thing a file needs. `size` is a number of bytes, written in the reader's own number format. `detail` is a word or two before it. A long name is cut short with an ellipsis, and the whole of it is the name's `title`.

`src` puts a small picture in place of the icon. For a file that's a picture, that's the picture itself. It's decoration: the name says what the file is, so the picture has no text of its own.

With `href` the name is a link that opens the file. `linkProps` takes the rest of a link's attributes, such as `download` or `target`.

## Waiting, uploading and failed

`onRemove` gives a file a button that takes it out. `uploading` shows a spinner where the icon was and "Uploading" where the size was. `error` takes what went wrong, in words, and shows it in place of the size.

```tsx
"use client";

import { Attachment, Attachments } from "@nuvui/chat";
import { Button } from "@nuvui/react";
import { useState } from "react";

const all = [
  { name: "contract-draft.docx", size: 48_200 },
  { name: "site-photos.zip", size: 18_400_000, uploading: true },
  {
    name: "scan-0042.tiff",
    size: 61_000_000,
    error: "Too large. The limit is 25 MB.",
  },
];

export default function Example() {
  const [files, setFiles] = useState(all);

  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <Attachments aria-label="Files to send">
        {files.map((file) => (
          <Attachment
            key={file.name}
            {...file}
            onRemove={() =>
              setFiles((now) => now.filter((other) => other !== file))
            }
          />
        ))}
      </Attachments>
      <p role="status" style={{ margin: 0 }}>
        {files.length} of 3 files left.
      </p>
      <Button intent="secondary" size="sm" onClick={() => setFiles(all)}>
        Put them back
      </Button>
    </div>
  );
}
```

The prompt box draws the files that wait in it with this component, and keeps the list for you. [PromptInput](prompt-input.md#files) covers that.

## Voice messages

`audio` is the address of a sound, such as a voice message. A button that plays it takes the icon's place, and under the name a line fills as it plays, beside how long it is. While it plays it's the button that pauses, and starting another pauses the one before, so only one is heard at a time.

```tsx
"use client";

import { Attachment, Attachments } from "@nuvui/chat";
import { useEffect, useState } from "react";

// Four seconds of two soft notes, made here so the example needs no file.
function voiceMessage() {
  const rate = 8000;
  const seconds = 4;
  const samples = rate * seconds;
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const text = (at: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) {
      view.setUint8(at + i, value.charCodeAt(i));
    }
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples * 2, true);
  for (let i = 0; i < samples; i += 1) {
    const time = i / rate;
    const pitch = time % 1 < 0.5 ? 330 : 440;
    const fade = Math.min(1, (time % 0.5) * 20, (0.5 - (time % 0.5)) * 20);
    const value = Math.sin(2 * Math.PI * pitch * time) * 0.15 * fade;
    view.setInt16(44 + i * 2, value * 0x7fff, true);
  }
  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

export default function Example() {
  const [audio, setAudio] = useState<string>();
  useEffect(() => {
    const made = voiceMessage();
    setAudio(made);
    return () => URL.revokeObjectURL(made);
  }, []);

  return (
    <Attachments aria-label="Files with this message">
      {audio ? (
        <Attachment name="Voice message.wav" audio={audio} duration={4} />
      ) : null}
      <Attachment name="delivery-note.pdf" detail="PDF" size={182_000} />
    </Attachments>
  );
}
```

```tsx
<Attachment name="Voice message.webm" audio={url} duration={12} />
```

`duration` is how long it is in seconds. Without it, it's read from the file once the file's details have loaded. Give it for a recording made by Chrome's recorder, which doesn't say how long it is until it has been played through: the player finds out by reading to the end, which fetches the whole file. The prompt box gives it for the recordings it makes.

A file that's uploading or has failed shows that, and not the player.

## Attachment props

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `name` (required) | `string` |  | The file's name. |
| `size` | `number` |  | Its size in bytes, written after the name. |
| `detail` | `ReactNode` |  | A word or two about it, before the size: "PDF", "3 pages". |
| `src` | `string` |  | The address of a small picture of it, shown in place of the icon. For a file that's a picture, the picture itself. |
| `audio` | `string` |  | The address of the file when it's a sound, such as a voice message. With it, a button in place of the icon plays it, and how long it is takes the place of the size. |
| `duration` | `number` |  | How long the sound is, in seconds. Left out, it's read from the file. Give it for a recording from Chrome, which doesn't say until it has been played through. |
| `playLabel` | `((name: string) => string)` | `(name) => 'Play ${name}'` | The name of the button that plays the sound, from the file's name. |
| `pauseLabel` | `((name: string) => string)` | `(name) => 'Pause ${name}'` | Its name while the sound plays, and it pauses it. |
| `formatTime` | `((seconds: number) => string)` | `Minutes and seconds, such as "1:05"` | Writes how long the sound is, and how far it has played, from a number of seconds. |
| `href` | `string` |  | Where the file opens. With it, the name is a link. |
| `linkProps` | `Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">` |  | More for that link: `target`, `download`, `rel`. |
| `icon` | `ReactNode` |  | In place of the icon, for a file with no picture. |
| `uploading` | `boolean` | `false` | The file is on its way to the server. A spinner takes the icon's place and `uploadingLabel` the size's. |
| `uploadingLabel` | `string` | `"Uploading"` |  |
| `error` | `ReactNode` |  | What went wrong with it, in words. Shown in place of the size, and the file is drawn as one that failed. |
| `onRemove` | `(() => void)` |  | With it, the file has a button that calls this. |
| `removeLabel` | `((name: string) => string)` | `(name) => 'Remove ${name}'` | The name of that button, from the file's name. |
| `formatSize` | `((bytes: number) => string)` | `The size in the reader's own number format, such as "1.2 MB"` | Writes the size, from a number of bytes. |

It also takes the attributes of an `li`. `Attachments` takes the attributes of a `ul`. Both pass `ref` to their element.

## Accessibility

### What the component handles

- The files are a list, so a screen reader says how many there are. It's still called a list in Safari, which stops saying so once the bullets are styled away.
- The button that takes a file out is named after its file: "Remove october-invoices.pdf".
- A file that's uploading has `aria-busy`, and says "Uploading" in text.
- A file that failed says why in text. The red edge is for the eye and isn't the only sign.
- The picture and the icon are hidden from screen readers.
- The button is 44 pixels on a touch screen and 28 with a mouse.
- The button that plays a sound is named after its file, "Play Voice message.webm", and "Pause Voice message.webm" while it plays. It's 44 pixels on a touch screen and 36 with a mouse.
- The line that shows how far a sound has played is hidden from screen readers. The time beside it is text.

### What you need to handle

- Name the list with `aria-label`: "Files with this message", "Files to send".
- Write `error` so that it says what to do: "Too large. The limit is 25 MB."
- A file that fails some time after it was added changes on a page the reader may not be looking at. Say so where it will be heard, with a [toast](../components/toast.md) or a `role="alert"` of your own.
- When a file is taken out, its button goes with it. Move focus somewhere that's still there. The prompt box does this for the files it keeps.
- Translate `removeLabel` and `uploadingLabel`, and `playLabel` and `pauseLabel` for sounds.
- A voice message has no captions. If what's said in it matters to the conversation, show the words as well, from your speech-to-text service.

## CSS variables

Set any of these on an `Attachments`, or on anything around it.

```css
.chat {
  --nuv-attachment-max-width: 20rem;
  --nuv-attachment-radius: var(--radius-md);
}
```

| Variable | Default | What it sets |
| --- | --- | --- |
| `--nuv-attachment-gap` | `calc(var(--spacing) * 2)` | Space between the files. |
| `--nuv-attachment-max-width` | `16rem` | The widest a file gets before its name is cut short. |
| `--nuv-attachment-border` | `var(--color-border)` | Color of its edge. |
| `--nuv-attachment-radius` | `var(--radius-lg)` | Corner radius of a file. |
| `--nuv-attachment-bg` | `var(--color-background)` | Background of a file. |
| `--nuv-attachment-fg` | `var(--color-foreground)` | Color of the name. |
| `--nuv-attachment-error-border` | `var(--color-danger)` | Color of the edge of a file that failed. |
| `--nuv-attachment-picture-size` | `calc(var(--spacing) * 9)` | Width and height of the picture. |
| `--nuv-attachment-picture-bg` | `var(--color-muted)` | Background behind the icon. |
| `--nuv-attachment-picture-fg` | `var(--color-muted-foreground)` | Color of the icon. Keep it at 3:1. |
| `--nuv-attachment-detail-fg` | `var(--color-muted-foreground)` | Color of the line under the name. Keep it at 4.5:1. |
| `--nuv-attachment-error-fg` | `var(--color-danger)` | Color of what went wrong. Keep it at 4.5:1. |
| `--nuv-attachment-play-bg` | `var(--color-primary)` | Background of the button that plays a sound. |
| `--nuv-attachment-play-fg` | `var(--color-primary-foreground)` | Color of its triangle. Keep it at 3:1 against the background. |
| `--nuv-attachment-play-hover-bg` | `color-mix(in oklab, var(--color-primary) 88%, var(--color-foreground))` | Its background under the pointer. |
| `--nuv-attachment-progress-bg` | `var(--color-muted)` | Color of the line a sound fills as it plays. |
| `--nuv-attachment-progress-fg` | `var(--color-muted-foreground)` | Color of the part that has played. |
| `--nuv-attachment-remove-fg` | `var(--color-muted-foreground)` | Color of the cross in the button. Keep it at 3:1. |
| `--nuv-attachment-remove-hover-bg` | `var(--color-muted)` | Background of the button under the pointer. |
| `--nuv-attachment-remove-hover-fg` | `var(--color-foreground)` | Color of its cross under the pointer. |

## Classes

| Class | What it's on |
| --- | --- |
| `.nuv-attachment` | Attachment |
| `.nuv-attachment__detail` | The detail and the size, or that it's uploading. |
| `.nuv-attachment__error` | What went wrong. |
| `.nuv-attachment__image` | The picture, from src. |
| `.nuv-attachment__name` | The name. A link when there's an href. |
| `.nuv-attachment__picture` | The box the icon, the picture or the spinner is in. |
| `.nuv-attachment__play` | The button that plays a sound, and pauses it. |
| `.nuv-attachment__progress` | The line a sound fills as it plays. |
| `.nuv-attachment__progress-bar` | The part of it that has played. |
| `.nuv-attachment__remove` | The button that takes it out. |
| `.nuv-attachment__text` | The name and the line under it. |
| `.nuv-attachment__time` | How long the sound is, and how far it has played. |
| `.nuv-attachments` | Attachments |

A file has `data-uploading` while it uploads, `data-error` when it has failed, and `data-audio` when it's a sound that plays. The button has `data-playing` while it plays.

## Server components

Neither part is a client component. A server component can render both, without the functions: `onRemove`, `removeLabel`, `formatSize`, `playLabel`, `pauseLabel` and `formatTime`. The player that `audio` brings is a client component of the package's own, and is sent to the browser only for a file that has `audio`.

## Do and don't

**Do**

- Give a file its real name. It's what the reader looks for.
- Show a file that failed where it was, with the reason, and leave the button that takes it out.

**Don't**

- Don't show a preview of a whole document here. This is a file's name tag. What's in it opens from the link.
- Don't rely on the picture to say what a file is.
