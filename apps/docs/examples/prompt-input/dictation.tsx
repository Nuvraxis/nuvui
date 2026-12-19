"use client";

import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputVoice,
} from "@nuvui/chat";
import { useState } from "react";

// Stands in for a speech-to-text service. Yours would send the audio to
// it, with the signal, and return the words it hears.
async function transcribe(audio: File, { signal }: { signal: AbortSignal }) {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  signal.throwIfAborted();
  return audio.size > 0
    ? "Which orders from the Harbor Street store are still waiting to ship?"
    : "";
}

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
      <PromptInput onSubmit={(text) => setSent(`Sent "${text}".`)}>
        <PromptInputTextarea aria-label="Message" placeholder="Ask anything" />
        <PromptInputToolbar>
          <PromptInputTools>
            <PromptInputVoice transcribe={transcribe} />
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
