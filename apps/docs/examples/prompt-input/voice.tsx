"use client";

import {
  PromptInput,
  PromptInputAttachments,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputVoice,
  type PromptInputVoiceError,
} from "@nuvui/chat";
import { useState } from "react";

const problems = {
  denied: "The microphone isn't allowed for this page.",
  unavailable: "No microphone was found, or another app is using it.",
  transcribe: "That couldn't be written out.",
};

export default function Example() {
  const [sent, setSent] = useState("Nothing sent yet.");
  const [problem, setProblem] = useState("");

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
        accept="audio/*,image/*"
        onSubmit={(text, { files }) =>
          setSent(
            `Sent ${text ? `"${text}"` : "no text"} with ${files.length === 1 ? "1 file" : `${files.length} files`}.`,
          )
        }
      >
        <PromptInputAttachments />
        <PromptInputTextarea
          aria-label="Message"
          placeholder="Write, or record a voice message"
        />
        <PromptInputToolbar>
          <PromptInputTools>
            <PromptInputVoice
              onError={({ reason }: PromptInputVoiceError) =>
                setProblem(problems[reason])
              }
            />
          </PromptInputTools>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>
      <p role="alert" style={{ margin: 0, minBlockSize: "1.5em" }}>
        {problem}
      </p>
      <p role="status" style={{ margin: 0 }}>
        {sent}
      </p>
    </div>
  );
}
