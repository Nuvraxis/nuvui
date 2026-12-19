"use client";

import {
  PromptInput,
  PromptInputAttach,
  PromptInputAttachments,
  PromptInputCamera,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@nuvui/chat";
import { useState } from "react";

export default function Example() {
  const [sent, setSent] = useState("Nothing sent yet.");

  return (
    <div
      style={{
        display: "grid",
        gap: "0.75rem",
        inlineSize: "100%",
        maxInlineSize: 520,
      }}
    >
      <PromptInput
        accept="image/*"
        maxFiles={4}
        onSubmit={(_, { files }) =>
          setSent(
            `Sent ${files.length === 1 ? "1 photo" : `${files.length} photos`}.`,
          )
        }
      >
        <PromptInputAttachments />
        <PromptInputTextarea
          aria-label="Message"
          placeholder="Describe the damage"
        />
        <PromptInputToolbar>
          <PromptInputTools>
            <PromptInputCamera />
            <PromptInputAttach label="Choose photos" />
          </PromptInputTools>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>
      <p role="status" style={{ margin: 0 }}>
        {sent}
      </p>
    </div>
  );
}
